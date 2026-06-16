import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  UseGuards,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { AuthGuard } from '@giftbox/common';
import { ApprovalService } from '../services/approval.service';
import { ApprovalStateMachineService } from '../services/approval-state-machine.service';
import { ApprovalFlow, FlowType } from '../entities/approval-flow.entity';
import { ApprovalRecord } from '../entities/approval-record.entity';
import { SubmitApprovalDto } from '../dto/submit-approval.dto';
import { ApproveDto, RejectDto, CancelApprovalDto } from '../dto/approve.dto';
import { ApprovalStatus } from '@giftbox/common';
import { ApprovalAction } from '../interfaces/approval-flow.interface';

@ApiTags('审批管理')
@Controller('approvals')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class ApprovalController {
  constructor(
    private readonly approvalService: ApprovalService,
    private readonly stateMachineService: ApprovalStateMachineService,
  ) {}

  @Post('submit')
  @ApiOperation({ summary: '提交审批' })
  @ApiResponse({ status: 201, description: '提交成功', type: ApprovalRecord })
  @ApiResponse({ status: 400, description: '参数错误或已有进行中的审批' })
  async submitApproval(
    @Body() submitApprovalDto: SubmitApprovalDto,
  ): Promise<ApprovalRecord> {
    return this.approvalService.submitApproval(submitApprovalDto);
  }

  @Post('approve')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '审批通过' })
  @ApiResponse({ status: 200, description: '审批成功', type: ApprovalRecord })
  @ApiResponse({ status: 400, description: '状态不允许' })
  async approve(@Body() approveDto: ApproveDto): Promise<ApprovalRecord> {
    return this.approvalService.approve(approveDto);
  }

  @Post('reject')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '驳回审批' })
  @ApiResponse({ status: 200, description: '驳回成功', type: ApprovalRecord })
  @ApiResponse({ status: 400, description: '状态不允许' })
  async reject(@Body() rejectDto: RejectDto): Promise<ApprovalRecord> {
    return this.approvalService.reject(
      rejectDto.recordId,
      rejectDto.approverId,
      rejectDto.approverName,
      rejectDto.reason,
    );
  }

  @Post('cancel')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '取消/撤回审批' })
  @ApiResponse({ status: 200, description: '取消成功', type: ApprovalRecord })
  @ApiResponse({ status: 400, description: '状态不允许或不允许撤回' })
  async cancelApproval(
    @Body() cancelApprovalDto: CancelApprovalDto,
  ): Promise<ApprovalRecord> {
    return this.approvalService.cancelApproval(
      cancelApprovalDto.recordId,
      cancelApprovalDto.operatorId,
      cancelApprovalDto.operatorName,
      cancelApprovalDto.reason,
    );
  }

  @Get('records/:id')
  @ApiOperation({ summary: '获取审批记录详情' })
  @ApiParam({ name: 'id', description: '审批记录ID' })
  @ApiResponse({ status: 200, description: '获取成功', type: ApprovalRecord })
  @ApiResponse({ status: 404, description: '记录不存在' })
  async getRecord(@Param('id') recordId: string): Promise<ApprovalRecord> {
    return this.approvalService.getRecordById(recordId);
  }

  @Get('business/:businessType/:businessId')
  @ApiOperation({ summary: '获取业务的审批记录列表' })
  @ApiParam({ name: 'businessType', description: '业务类型' })
  @ApiParam({ name: 'businessId', description: '业务ID' })
  @ApiResponse({ status: 200, description: '获取成功', type: [ApprovalRecord] })
  async getRecordsByBusiness(
    @Param('businessType') businessType: string,
    @Param('businessId') businessId: string,
  ): Promise<ApprovalRecord[]> {
    return this.approvalService.getRecordsByBusinessId(businessType, businessId);
  }

  @Get('pending')
  @ApiOperation({ summary: '获取待我审批的列表' })
  @ApiQuery({ name: 'approverId', description: '审批人ID', required: false })
  @ApiQuery({ name: 'approverRole', description: '审批人角色', required: false })
  @ApiResponse({ status: 200, description: '获取成功', type: [ApprovalRecord] })
  async getPendingApprovals(
    @Query('approverId') approverId?: string,
    @Query('approverRole') approverRole?: string,
  ): Promise<ApprovalRecord[]> {
    return this.approvalService.getPendingApprovals(approverId, approverRole);
  }

  @Get('my-approvals/:applicantId')
  @ApiOperation({ summary: '获取我发起的审批列表' })
  @ApiParam({ name: 'applicantId', description: '申请人ID' })
  @ApiResponse({ status: 200, description: '获取成功', type: [ApprovalRecord] })
  async getMyApprovals(
    @Param('applicantId') applicantId: string,
  ): Promise<ApprovalRecord[]> {
    return this.approvalService.getMyApprovalsByApplicant(applicantId);
  }

  @Get('flows')
  @ApiOperation({ summary: '获取审批流程列表' })
  @ApiQuery({ name: 'flowType', description: '流程类型', required: false, enum: FlowType })
  @ApiQuery({ name: 'enterpriseId', description: '企业ID', required: false })
  @ApiResponse({ status: 200, description: '获取成功', type: [ApprovalFlow] })
  async getApprovalFlows(
    @Query('flowType') flowType?: FlowType,
    @Query('enterpriseId') enterpriseId?: string,
  ): Promise<ApprovalFlow[]> {
    return this.approvalService.getApprovalFlows(flowType, enterpriseId);
  }

  @Get('flows/:id')
  @ApiOperation({ summary: '获取审批流程详情' })
  @ApiParam({ name: 'id', description: '流程ID' })
  @ApiResponse({ status: 200, description: '获取成功', type: ApprovalFlow })
  @ApiResponse({ status: 404, description: '流程不存在' })
  async getApprovalFlow(@Param('id') flowId: string): Promise<ApprovalFlow> {
    return this.approvalService.getApprovalFlow(flowId);
  }

  @Get('status/:status/transitions')
  @ApiOperation({ summary: '获取状态可转换的目标状态' })
  @ApiParam({ name: 'status', description: '当前状态', enum: ApprovalStatus })
  @ApiResponse({ status: 200, description: '获取成功', type: [String] })
  async getAvailableTransitions(
    @Param('status') status: ApprovalStatus,
  ): Promise<ApprovalStatus[]> {
    return this.stateMachineService.getAvailableTransitions(status);
  }

  @Get('status/:status/actions')
  @ApiOperation({ summary: '获取状态可执行的操作' })
  @ApiParam({ name: 'status', description: '当前状态', enum: ApprovalStatus })
  @ApiResponse({ status: 200, description: '获取成功', type: [String] })
  async getAvailableActions(
    @Param('status') status: ApprovalStatus,
  ): Promise<ApprovalAction[]> {
    return this.approvalService.getAvailableActions(status);
  }

  @Post('validate-transition')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: '验证状态转换是否合法' })
  @ApiResponse({ status: 200, description: '验证结果' })
  async validateTransition(
    @Body() body: { currentStatus: ApprovalStatus; targetStatus: ApprovalStatus },
  ): Promise<{ valid: boolean; message?: string }> {
    const valid = this.stateMachineService.canTransition(
      body.currentStatus,
      body.targetStatus,
    );
    return {
      valid,
      message: valid ? '状态转换合法' : '状态转换不合法',
    };
  }
}
