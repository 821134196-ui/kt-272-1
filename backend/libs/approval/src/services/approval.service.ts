import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { ApprovalStatus } from '@giftbox/common';
import { ApprovalFlow, FlowType, FlowStatus } from '../entities/approval-flow.entity';
import { ApprovalRecord } from '../entities/approval-record.entity';
import { ApprovalStateMachineService } from './approval-state-machine.service';
import { SubmitApprovalDto } from '../dto/submit-approval.dto';
import { ApproveDto } from '../dto/approve.dto';
import {
  IApprovalContext,
  IApprovalResult,
  IApprovalStep,
  INotificationParams,
  ApprovalAction,
} from '../interfaces/approval-flow.interface';
@Injectable()
export class ApprovalService {
  private readonly logger = new Logger(ApprovalService.name);

  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(ApprovalFlow)
    private readonly approvalFlowRepository: Repository<ApprovalFlow>,
    @InjectRepository(ApprovalRecord)
    private readonly approvalRecordRepository: Repository<ApprovalRecord>,
    private readonly stateMachineService: ApprovalStateMachineService,
  ) {
    this.initializeDefaultFlows();
  }

  private async initializeDefaultFlows(): Promise<void> {
    const existingFlow = await this.approvalFlowRepository.findOne({
      where: { flowType: FlowType.ORDER_APPROVAL, status: FlowStatus.ACTIVE },
    });

    if (!existingFlow) {
      const defaultFlow = this.approvalFlowRepository.create({
        flowName: '订单审批流程',
        flowCode: 'ORDER_APPROVAL_DEFAULT',
        flowType: FlowType.ORDER_APPROVAL,
        version: 1,
        status: FlowStatus.ACTIVE,
        description: '默认订单审批流程：部门经理→财务→总经理',
        approvalSteps: [
          {
            stepId: 'step-1',
            stepName: '部门经理审批',
            stepOrder: 1,
            approverRole: 'DEPARTMENT_MANAGER',
          },
          {
            stepId: 'step-2',
            stepName: '财务审批',
            stepOrder: 2,
            approverRole: 'FINANCE',
          },
          {
            stepId: 'step-3',
            stepName: '总经理审批',
            stepOrder: 3,
            approverRole: 'GENERAL_MANAGER',
          },
        ],
        triggerConditions: {
          minAmount: 0,
        },
        needNotification: true,
        notificationTypes: ['EMAIL', 'IN_APP'],
        timeoutHours: 72,
        allowRollback: true,
        allowDelegate: false,
      });

      await this.approvalFlowRepository.save(defaultFlow);
      this.logger.log('已创建默认订单审批流程');
    }
  }

  async submitApproval(submitApprovalDto: SubmitApprovalDto): Promise<ApprovalRecord> {
    const { flowType, businessId, ...contextData } = submitApprovalDto;

    const existingRecord = await this.approvalRecordRepository.findOne({
      where: {
        businessType: flowType,
        businessId,
        status: ApprovalStatus.IN_PROGRESS,
      },
    });

    if (existingRecord) {
      throw new BadRequestException('该业务已有进行中的审批流程');
    }

    const flow = await this.findApprovalFlow(flowType, contextData);

    if (!flow) {
      throw new NotFoundException(`未找到适用于该业务的审批流程: ${flowType}`);
    }

    const sortedSteps = [...flow.approvalSteps].sort((a, b) => a.stepOrder - b.stepOrder);

    const firstStep = sortedSteps[0];

    const record = this.approvalRecordRepository.create({
      flowId: flow.id,
      businessType: flowType,
      businessId,
      title: contextData.title || `${flowType}审批`,
      description: contextData.description,
      amount: contextData.amount,
      applicantId: contextData.applicantId,
      applicantName: contextData.applicantName,
      applicantDepartment: contextData.applicantDepartment,
      enterpriseId: contextData.enterpriseId,
      status: ApprovalStatus.IN_PROGRESS,
      currentStep: 1,
      currentApproverRole: firstStep.approverRole,
      completedSteps: [],
      pendingSteps: sortedSteps.slice(1),
      submittedAt: new Date(),
      extraData: contextData.extraData,
    });

    const savedRecord = await this.approvalRecordRepository.save(record);

    await this.sendNotification({
      recipientId: firstStep.approverId || 'system',
      recipientName: firstStep.approverName || firstStep.approverRole,
      subject: `待审批: ${savedRecord.title}`,
      content: `您有一条新的审批申请: ${savedRecord.title}`,
      type: 'IN_APP',
      businessId: savedRecord.id,
      businessType: flowType,
    });

    return savedRecord;
  }

  async approve(approveDto: ApproveDto): Promise<ApprovalRecord> {
    const { recordId, approverId, approverName, comment } = approveDto;

    const record = await this.getRecordById(recordId);

    if (record.status !== ApprovalStatus.IN_PROGRESS) {
      throw new BadRequestException(
        `当前审批状态 [${record.status}] 无法审批`,
      );
    }

    const currentStep = record.pendingSteps.length > 0
      ? record.approvalSteps[record.currentStep - 1]
      : null;

    if (!currentStep) {
      throw new BadRequestException('未找到当前审批步骤');
    }

    const newStatus = this.stateMachineService.executeAction(
      ApprovalAction.APPROVE,
      record.status,
    );

    record.status = newStatus;
    record.approvalComment = comment;

    const completedStep = {
      ...currentStep,
      approvalTime: new Date(),
      approverId,
      approverName,
      comment,
    };

    record.completedSteps = [...record.completedSteps, completedStep];

    if (record.pendingSteps.length === 0) {
      record.status = ApprovalStatus.APPROVED;
      record.currentApproverId = undefined;
      record.currentApproverName = undefined;
      record.currentApproverRole = undefined;
      record.completedAt = new Date();

      await this.sendNotification({
        recipientId: record.applicantId,
        recipientName: record.applicantName,
        subject: `审批通过: ${record.title}`,
        content: `您的审批申请 ${record.title} 已通过`,
        type: 'IN_APP',
        businessId: record.id,
        businessType: record.businessType,
      });
    } else {
      const nextStep = record.pendingSteps[0];
      record.currentStep += 1;
      record.currentApproverRole = nextStep.approverRole;
      record.pendingSteps = record.pendingSteps.slice(1);

      await this.sendNotification({
        recipientId: nextStep.approverId || 'system',
        recipientName: nextStep.approverName || nextStep.approverRole,
        subject: `待审批: ${record.title}`,
        content: `您有一条新的审批申请: ${record.title}`,
        type: 'IN_APP',
        businessId: record.id,
        businessType: record.businessType,
      });
    }

    return this.approvalRecordRepository.save(record);
  }

  async reject(
    recordId: string,
    approverId: string,
    approverName: string,
    reason: string,
  ): Promise<ApprovalRecord> {
    const record = await this.getRecordById(recordId);

    if (record.status !== ApprovalStatus.IN_PROGRESS) {
      throw new BadRequestException(
        `当前审批状态 [${record.status}] 无法驳回`,
      );
    }

    const newStatus = this.stateMachineService.executeAction(
      ApprovalAction.REJECT,
      record.status,
    );

    record.status = newStatus;
    record.rejectReason = reason;
    record.completedAt = new Date();

    const currentStep = record.approvalSteps[record.currentStep - 1];
    const rejectedStep = {
      ...currentStep,
      approvalTime: new Date(),
      approverId,
      approverName,
      comment: reason,
    };

    record.completedSteps = [...record.completedSteps, rejectedStep];

    await this.sendNotification({
      recipientId: record.applicantId,
      recipientName: record.applicantName,
      subject: `审批被驳回: ${record.title}`,
      content: `您的审批申请 ${record.title} 被驳回，原因: ${reason}`,
      type: 'IN_APP',
      businessId: record.id,
      businessType: record.businessType,
    });

    return this.approvalRecordRepository.save(record);
  }

  async cancelApproval(
    recordId: string,
    operatorId: string,
    operatorName: string,
    reason: string,
  ): Promise<ApprovalRecord> {
    const record = await this.getRecordById(recordId);

    if (![ApprovalStatus.PENDING, ApprovalStatus.IN_PROGRESS].includes(record.status)) {
      throw new BadRequestException(
        `当前审批状态 [${record.status}] 无法取消`,
      );
    }

    const flow = await this.approvalFlowRepository.findOne({
      where: { id: record.flowId },
    });

    if (flow && !flow.allowRollback) {
      throw new BadRequestException('该审批流程不允许撤回');
    }

    const newStatus = this.stateMachineService.executeAction(
      ApprovalAction.CANCEL,
      record.status,
    );

    record.status = newStatus;
    record.rejectReason = reason;
    record.completedAt = new Date();

    await this.sendNotification({
      recipientId: record.applicantId,
      recipientName: record.applicantName,
      subject: `审批已取消: ${record.title}`,
      content: `审批申请 ${record.title} 已被 ${operatorName} 取消，原因: ${reason}`,
      type: 'IN_APP',
      businessId: record.id,
      businessType: record.businessType,
    });

    return this.approvalRecordRepository.save(record);
  }

  async getRecordById(recordId: string): Promise<ApprovalRecord> {
    const record = await this.approvalRecordRepository.findOne({
      where: { id: recordId },
      relations: ['flow'],
    });

    if (!record) {
      throw new NotFoundException('审批记录不存在');
    }

    return record;
  }

  async getRecordsByBusinessId(
    businessType: string,
    businessId: string,
  ): Promise<ApprovalRecord[]> {
    return this.approvalRecordRepository.find({
      where: { businessType, businessId },
      order: { createdAt: 'DESC' },
      relations: ['flow'],
    });
  }

  async getApprovalFlow(flowId: string): Promise<ApprovalFlow> {
    const flow = await this.approvalFlowRepository.findOne({
      where: { id: flowId },
    });

    if (!flow) {
      throw new NotFoundException('审批流程不存在');
    }

    return flow;
  }

  async getApprovalFlows(
    flowType?: FlowType,
    enterpriseId?: string,
  ): Promise<ApprovalFlow[]> {
    const where: any = { status: FlowStatus.ACTIVE };

    if (flowType) {
      where.flowType = flowType;
    }

    if (enterpriseId) {
      where.enterpriseId = enterpriseId;
    }

    return this.approvalFlowRepository.find({
      where,
      order: { version: 'DESC' },
    });
  }

  async getPendingApprovals(approverId?: string, approverRole?: string): Promise<ApprovalRecord[]> {
    const where: any = { status: ApprovalStatus.IN_PROGRESS };

    if (approverId) {
      where.currentApproverId = approverId;
    }

    if (approverRole) {
      where.currentApproverRole = approverRole;
    }

    return this.approvalRecordRepository.find({
      where,
      order: { createdAt: 'DESC' },
      relations: ['flow'],
    });
  }

  async getMyApprovalsByApplicant(applicantId: string): Promise<ApprovalRecord[]> {
    return this.approvalRecordRepository.find({
      where: { applicantId },
      order: { createdAt: 'DESC' },
      relations: ['flow'],
    });
  }

  private async findApprovalFlow(
    flowType: string,
    context: Partial<IApprovalContext>,
  ): Promise<ApprovalFlow | null> {
    const flows = await this.getApprovalFlows(flowType as FlowType, context.enterpriseId);

    for (const flow of flows) {
      if (this.matchTriggerConditions(flow, context)) {
        return flow;
      }
    }

    return flows.length > 0 ? flows[0] : null;
  }

  private matchTriggerConditions(
    flow: ApprovalFlow,
    context: Partial<IApprovalContext>,
  ): boolean {
    const conditions = flow.triggerConditions;

    if (!conditions) {
      return true;
    }

    if (conditions.minAmount !== undefined && context.amount !== undefined) {
      if (context.amount < conditions.minAmount) {
        return false;
      }
    }

    if (conditions.maxAmount !== undefined && context.amount !== undefined) {
      if (context.amount > conditions.maxAmount) {
        return false;
      }
    }

    if (conditions.departments && context.applicantDepartment) {
      if (!conditions.departments.includes(context.applicantDepartment)) {
        return false;
      }
    }

    if (conditions.roles && context.extraData?.role) {
      if (!conditions.roles.includes(context.extraData.role)) {
        return false;
      }
    }

    return true;
  }

  private async sendNotification(params: INotificationParams): Promise<void> {
    this.logger.log(
      `[通知占位] 发送${params.type}通知 - 收件人: ${params.recipientName}, 主题: ${params.subject}`,
    );

    if (params.type === 'EMAIL') {
      this.logger.log(
        `[邮件占位] 发送邮件至 ${params.recipientEmail || params.recipientName}`,
      );
    }

    if (params.type === 'IN_APP') {
      this.logger.log(
        `[站内信占位] 发送站内信给 ${params.recipientId}`,
      );
    }

    if (params.type === 'SMS') {
      this.logger.log(
        `[短信占位] 发送短信给 ${params.recipientName}`,
      );
    }
  }

  getAvailableActions(status: ApprovalStatus): ApprovalAction[] {
    const actions: ApprovalAction[] = [];
    const transitions = this.stateMachineService.getApprovalTransitions();

    transitions.forEach((t) => {
      const fromStates = Array.isArray(t.from) ? t.from : [t.from];
      if (fromStates.includes(status)) {
        actions.push(t.action);
      }
    });

    return actions;
  }
}
