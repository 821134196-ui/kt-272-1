import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { AfterSalesRequest } from '../entities/after-sales-request.entity';
import { AfterSalesItem } from '../entities/after-sales-item.entity';
import { SignOffService } from './sign-off.service';
import { AfterSalesStateMachineService } from './after-sales-state-machine.service';
import {
  AfterSalesStatus,
  AfterSalesType,
  ReturnStatus,
  afterSalesStatusNames,
} from '../enums';
import {
  CreateAfterSalesDto,
  ApproveAfterSalesDto,
  RejectAfterSalesDto,
  CloseAfterSalesDto,
  ProcessRefundDto,
  CompleteRefundDto,
  ReissueShipmentDto,
  AfterSalesQueryDto,
} from '../dto';
import {
  IAfterSalesStatistics,
  IAfterSalesCreate,
  IAfterSalesApprove,
  IAfterSalesReject,
  IRefundProcess,
  IRefundComplete,
  IReissueShipment,
  IAfterSalesClose,
} from '../interfaces';
import { ResponseDto, PaginationDto } from '@giftbox/common';

@Injectable()
export class AfterSalesService {
  constructor(
    @InjectRepository(AfterSalesRequest)
    private readonly afterSalesRepository: Repository<AfterSalesRequest>,
    @InjectRepository(AfterSalesItem)
    private readonly afterSalesItemRepository: Repository<AfterSalesItem>,
    private readonly signOffService: SignOffService,
    private readonly stateMachineService: AfterSalesStateMachineService,
    private readonly dataSource: DataSource,
  ) {}

  async createAfterSales(dto: CreateAfterSalesDto): Promise<AfterSalesRequest> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      if (dto.type !== AfterSalesType.RETURN_REFUND && (!dto.evidencePhotos || dto.evidencePhotos.length === 0)) {
        throw new BadRequestException('补发/换货必须上传凭证照片');
      }

      const requestNo = this.generateRequestNo();

      const items = dto.items.map((item) => ({
        ...item,
        subtotal: item.quantity * item.unitPrice,
      }));

      const request = this.afterSalesRepository.create({
        orderId: dto.orderId,
        orderNo: dto.orderNo,
        shipmentId: dto.shipmentId,
        employeeId: dto.employeeId,
        employeeName: dto.employeeName,
        type: dto.type,
        problemDescription: dto.problemDescription,
        evidencePhotos: dto.evidencePhotos,
        requestNo,
        applyTime: new Date(),
        status: AfterSalesStatus.PENDING,
        returnStatus: ReturnStatus.NOT_STARTED,
        items: items.map((item) => this.afterSalesItemRepository.create(item)),
        statusHistory: [
          {
            from: null as any,
            to: AfterSalesStatus.PENDING,
            operator: dto.employeeId,
            operatorName: dto.employeeName,
            timestamp: new Date(),
            remark: '创建售后申请',
          },
        ],
      });

      const savedRequest = await queryRunner.manager.save(request);

      if (dto.signOffId) {
        await this.signOffService.linkAfterSalesRequest(
          dto.signOffId,
          savedRequest.id,
        );
      }

      await queryRunner.commitTransaction();
      return savedRequest;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  private generateRequestNo(): string {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `AS${year}${month}${day}${random}`;
  }

  async getRequestById(id: string): Promise<AfterSalesRequest> {
    const request = await this.afterSalesRepository.findOne({
      where: { id },
      relations: ['items', 'signOff'],
    });

    if (!request) {
      throw new NotFoundException('售后申请不存在');
    }

    return request;
  }

  async getRequestList(
    query: AfterSalesQueryDto,
  ): Promise<ResponseDto<{ list: AfterSalesRequest[]; total: number; page: number; pageSize: number }>> {
    const {
      page = 1,
      pageSize = 10,
      enterpriseId,
      employeeId,
      type,
      status,
      startDate,
      endDate,
      keyword,
    } = query;

    const queryBuilder = this.afterSalesRepository
      .createQueryBuilder('request')
      .leftJoinAndSelect('request.items', 'items')
      .leftJoinAndSelect('request.signOff', 'signOff');

    if (enterpriseId) {
      queryBuilder.andWhere('request.enterpriseId = :enterpriseId', { enterpriseId });
    }

    if (employeeId) {
      queryBuilder.andWhere('request.employeeId = :employeeId', { employeeId });
    }

    if (type) {
      queryBuilder.andWhere('request.type = :type', { type });
    }

    if (status) {
      queryBuilder.andWhere('request.status = :status', { status });
    }

    if (startDate) {
      queryBuilder.andWhere('request.applyTime >= :startDate', {
        startDate: new Date(startDate),
      });
    }

    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      queryBuilder.andWhere('request.applyTime <= :endDate', { endDate: end });
    }

    if (keyword) {
      queryBuilder.andWhere(
        '(request.requestNo LIKE :keyword OR request.orderNo LIKE :keyword OR request.employeeName LIKE :keyword)',
        { keyword: `%${keyword}%` },
      );
    }

    const [list, total] = await queryBuilder
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .orderBy('request.applyTime', 'DESC')
      .getManyAndCount();

    return ResponseDto.success({
      list,
      total,
      page,
      pageSize,
    });
  }

  async getEmployeeRequests(
    employeeId: string,
    page: number = 1,
    pageSize: number = 10,
    status?: AfterSalesStatus,
  ): Promise<ResponseDto<{ list: AfterSalesRequest[]; total: number; page: number; pageSize: number }>> {
    const where: any = { employeeId };
    if (status) {
      where.status = status;
    }

    const [list, total] = await this.afterSalesRepository.findAndCount({
      where,
      relations: ['items', 'signOff'],
      skip: (page - 1) * pageSize,
      take: pageSize,
      order: { applyTime: 'DESC' },
    });

    return ResponseDto.success({
      list,
      total,
      page,
      pageSize,
    });
  }

  async processRequest(requestId: string, operatorId: string, operatorName: string): Promise<AfterSalesRequest> {
    const request = await this.getRequestById(requestId);
    
    const validation = this.stateMachineService.validateWorkflow(
      request.status,
      'PROCESS',
      request.type,
    );

    if (!validation.valid || !validation.targetStatus) {
      throw new BadRequestException(validation.message);
    }

    return this.updateStatus(
      request,
      validation.targetStatus,
      operatorId,
      operatorName,
      '开始处理售后申请',
    );
  }

  async approveRequest(dto: ApproveAfterSalesDto): Promise<AfterSalesRequest> {
    const request = await this.getRequestById(dto.requestId);

    const validation = this.stateMachineService.validateWorkflow(
      request.status,
      'APPROVE',
      request.type,
    );

    if (!validation.valid || !validation.targetStatus) {
      throw new BadRequestException(validation.message);
    }

    request.approverId = dto.approverId;
    request.approverName = dto.approverName;
    request.approveTime = new Date();
    request.approvalComment = dto.approvalComment;

    return this.updateStatus(
      request,
      validation.targetStatus,
      dto.approverId,
      dto.approverName,
      dto.approvalComment || '审批通过',
    );
  }

  async rejectRequest(dto: RejectAfterSalesDto): Promise<AfterSalesRequest> {
    const request = await this.getRequestById(dto.requestId);

    const validation = this.stateMachineService.validateWorkflow(
      request.status,
      'REJECT',
      request.type,
    );

    if (!validation.valid || !validation.targetStatus) {
      throw new BadRequestException(validation.message);
    }

    request.approverId = dto.approverId;
    request.approverName = dto.approverName;
    request.approveTime = new Date();
    request.rejectReason = dto.rejectReason;

    return this.updateStatus(
      request,
      validation.targetStatus,
      dto.approverId,
      dto.approverName,
      `驳回申请: ${dto.rejectReason}`,
    );
  }

  async processRefund(dto: ProcessRefundDto): Promise<AfterSalesRequest> {
    const request = await this.getRequestById(dto.requestId);

    if (
      request.type !== AfterSalesType.RETURN_REFUND &&
      request.type !== AfterSalesType.REISSUE_DAMAGED &&
      request.type !== AfterSalesType.REISSUE_WRONG
    ) {
      throw new BadRequestException('该售后类型不支持退款');
    }

    const validation = this.stateMachineService.validateWorkflow(
      request.status,
      'START_REFUND',
      request.type,
    );

    if (!validation.valid || !validation.targetStatus) {
      throw new BadRequestException(validation.message);
    }

    request.refundAmount = dto.refundAmount;

    return this.updateStatus(
      request,
      validation.targetStatus,
      dto.operatorId,
      dto.operatorName,
      `开始退款，金额: ${dto.refundAmount}元`,
    );
  }

  async completeRefund(dto: CompleteRefundDto): Promise<AfterSalesRequest> {
    const request = await this.getRequestById(dto.requestId);

    const validation = this.stateMachineService.validateWorkflow(
      request.status,
      'COMPLETE_REFUND',
      request.type,
    );

    if (!validation.valid || !validation.targetStatus) {
      throw new BadRequestException(validation.message);
    }

    request.refundTransactionNo = dto.refundTransactionNo;
    request.refundTime = new Date().toISOString();

    return this.updateStatus(
      request,
      validation.targetStatus,
      dto.operatorId,
      dto.operatorName,
      `退款完成，凭证号: ${dto.refundTransactionNo}`,
    );
  }

  async processExchange(
    requestId: string,
    operatorId: string,
    operatorName: string,
  ): Promise<AfterSalesRequest> {
    const request = await this.getRequestById(requestId);

    const validation = this.stateMachineService.validateWorkflow(
      request.status,
      'START_EXCHANGE',
      request.type,
    );

    if (!validation.valid || !validation.targetStatus) {
      throw new BadRequestException(validation.message);
    }

    return this.updateStatus(
      request,
      validation.targetStatus,
      operatorId,
      operatorName,
      '开始换货流程',
    );
  }

  async completeExchange(
    requestId: string,
    operatorId: string,
    operatorName: string,
  ): Promise<AfterSalesRequest> {
    const request = await this.getRequestById(requestId);

    const validation = this.stateMachineService.validateWorkflow(
      request.status,
      'COMPLETE_EXCHANGE',
      request.type,
    );

    if (!validation.valid || !validation.targetStatus) {
      throw new BadRequestException(validation.message);
    }

    return this.updateStatus(
      request,
      validation.targetStatus,
      operatorId,
      operatorName,
      '换货完成',
    );
  }

  async reissueShipment(dto: ReissueShipmentDto): Promise<AfterSalesRequest> {
    const request = await this.getRequestById(dto.requestId);

    if (
      request.type !== AfterSalesType.REISSUE_DAMAGED &&
      request.type !== AfterSalesType.REISSUE_WRONG &&
      request.type !== AfterSalesType.EXCHANGE
    ) {
      throw new BadRequestException('该售后类型不支持发货');
    }

    request.newShipmentId = dto.newShipmentId;
    request.newTrackingNumber = dto.newTrackingNumber;

    return this.updateStatus(
      request,
      request.status,
      dto.operatorId,
      dto.operatorName,
      `创建新发货单，运单号: ${dto.newTrackingNumber}`,
    );
  }

  async closeRequest(dto: CloseAfterSalesDto): Promise<AfterSalesRequest> {
    const request = await this.getRequestById(dto.requestId);

    const validation = this.stateMachineService.validateWorkflow(
      request.status,
      'CLOSE',
      request.type,
    );

    if (!validation.valid || !validation.targetStatus) {
      throw new BadRequestException(validation.message);
    }

    request.closeReason = dto.closeReason;
    request.completedTime = new Date();

    return this.updateStatus(
      request,
      validation.targetStatus,
      dto.operatorId,
      dto.operatorName,
      `关闭售后: ${dto.closeReason}`,
    );
  }

  private async updateStatus(
    request: AfterSalesRequest,
    newStatus: AfterSalesStatus,
    operatorId: string,
    operatorName: string,
    remark?: string,
  ): Promise<AfterSalesRequest> {
    const oldStatus = request.status;

    if (oldStatus !== newStatus) {
      this.stateMachineService.transition(oldStatus, newStatus, request.type);

      request.status = newStatus;
      request.statusHistory = [
        ...(request.statusHistory || []),
        {
          from: oldStatus,
          to: newStatus,
          operator: operatorId,
          operatorName,
          timestamp: new Date(),
          remark,
        },
      ];
    }

    return this.afterSalesRepository.save(request);
  }

  async getStatistics(
    enterpriseId?: string,
    startDate?: string,
    endDate?: string,
  ): Promise<IAfterSalesStatistics> {
    const queryBuilder = this.afterSalesRepository.createQueryBuilder('request');

    if (enterpriseId) {
      queryBuilder.andWhere('request.enterpriseId = :enterpriseId', { enterpriseId });
    }

    if (startDate) {
      queryBuilder.andWhere('request.applyTime >= :startDate', {
        startDate: new Date(startDate),
      });
    }

    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      queryBuilder.andWhere('request.applyTime <= :endDate', { endDate: end });
    }

    const total = await queryBuilder.getCount();
    const pending = await this.countByStatus(queryBuilder, AfterSalesStatus.PENDING);
    const processing = await this.countByStatus(queryBuilder, AfterSalesStatus.PROCESSING);
    const approved = await this.countByStatus(queryBuilder, AfterSalesStatus.APPROVED);
    const rejected = await this.countByStatus(queryBuilder, AfterSalesStatus.REJECTED);
    const refunded = await this.countByStatus(queryBuilder, AfterSalesStatus.REFUNDED);
    const exchanged = await this.countByStatus(queryBuilder, AfterSalesStatus.EXCHANGED);
    const closed = await this.countByStatus(queryBuilder, AfterSalesStatus.CLOSED);

    const totalRefundAmount = await queryBuilder
      .select('COALESCE(SUM(request.refundAmount), 0)', 'total')
      .where('request.status IN (:...statuses)', {
        statuses: [AfterSalesStatus.REFUNDED, AfterSalesStatus.REFUNDING],
      })
      .getRawOne()
      .then((result) => parseFloat(result.total) || 0);

    return {
      total,
      pending,
      processing,
      approved,
      rejected,
      completed: refunded + exchanged,
      closed,
      totalRefundAmount,
    };
  }

  private async countByStatus(
    baseQuery: any,
    status: AfterSalesStatus,
  ): Promise<number> {
    return baseQuery
      .andWhere('request.status = :status', { status })
      .getCount();
  }

  async getAvailableActions(requestId: string): Promise<any[]> {
    const request = await this.getRequestById(requestId);
    return this.stateMachineService.getAvailableActions(request.status);
  }

  async getAvailableTransitions(status: AfterSalesStatus): Promise<AfterSalesStatus[]> {
    return this.stateMachineService.getAvailableTransitions(status);
  }
}
