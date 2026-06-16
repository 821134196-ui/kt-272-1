import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AfterSalesRequest } from '../entities/after-sales-request.entity';
import { AfterSalesService } from './after-sales.service';
import { AfterSalesStatus, AfterSalesType, ReturnStatus } from '../enums';
import {
  CreateReturnShipmentDto,
  ReceiveReturnDto,
  ReissueShipmentDto,
} from '../dto';
import { IReturnShipment, IReturnReceive } from '../interfaces';

@Injectable()
export class ReturnExchangeService {
  constructor(
    @InjectRepository(AfterSalesRequest)
    private readonly afterSalesRepository: Repository<AfterSalesRequest>,
    private readonly afterSalesService: AfterSalesService,
  ) {}

  async createReturnShipment(dto: CreateReturnShipmentDto): Promise<AfterSalesRequest> {
    const request = await this.afterSalesService.getRequestById(dto.requestId);

    if (request.type !== AfterSalesType.RETURN_REFUND && request.type !== AfterSalesType.EXCHANGE) {
      throw new BadRequestException('该售后类型不需要退货');
    }

    if (
      request.status !== AfterSalesStatus.APPROVED &&
      request.status !== AfterSalesStatus.EXCHANGING &&
      request.status !== AfterSalesStatus.REFUNDING
    ) {
      throw new BadRequestException('当前状态不允许创建退货物流');
    }

    request.returnTrackingNumber = dto.returnTrackingNumber;
    request.returnStatus = ReturnStatus.PENDING_PICKUP;

    return this.appendStatusHistory(
      request,
      dto.operatorId,
      dto.operatorName,
      `创建退货物流，运单号: ${dto.returnTrackingNumber}`,
    );
  }

  async updateReturnStatus(
    requestId: string,
    returnStatus: ReturnStatus,
    operatorId: string,
    operatorName: string,
    remark?: string,
  ): Promise<AfterSalesRequest> {
    const request = await this.afterSalesService.getRequestById(requestId);

    if (request.returnStatus === returnStatus) {
      return request;
    }

    const validTransitions = this.getValidReturnStatusTransitions(request.returnStatus);
    if (!validTransitions.includes(returnStatus)) {
      throw new BadRequestException(
        `退货状态无法从 ${request.returnStatus} 转换为 ${returnStatus}`,
      );
    }

    request.returnStatus = returnStatus;

    const statusRemark = remark || this.getReturnStatusRemark(returnStatus);
    return this.appendStatusHistory(
      request,
      operatorId,
      operatorName,
      `退货状态更新: ${statusRemark}`,
    );
  }

  private getValidReturnStatusTransitions(current: ReturnStatus): ReturnStatus[] {
    const transitions: Record<ReturnStatus, ReturnStatus[]> = {
      [ReturnStatus.NOT_STARTED]: [ReturnStatus.PENDING_PICKUP],
      [ReturnStatus.PENDING_PICKUP]: [ReturnStatus.IN_TRANSIT],
      [ReturnStatus.IN_TRANSIT]: [ReturnStatus.RECEIVED],
      [ReturnStatus.RECEIVED]: [ReturnStatus.INSPECTED],
      [ReturnStatus.INSPECTED]: [],
    };
    return transitions[current] || [];
  }

  private getReturnStatusRemark(status: ReturnStatus): string {
    const remarks: Record<ReturnStatus, string> = {
      [ReturnStatus.NOT_STARTED]: '未开始',
      [ReturnStatus.PENDING_PICKUP]: '待上门取件',
      [ReturnStatus.IN_TRANSIT]: '运输中',
      [ReturnStatus.RECEIVED]: '已签收',
      [ReturnStatus.INSPECTED]: '已验货',
    };
    return remarks[status] || status;
  }

  async receiveReturn(dto: ReceiveReturnDto): Promise<AfterSalesRequest> {
    const request = await this.afterSalesService.getRequestById(dto.requestId);

    if (request.returnStatus !== ReturnStatus.IN_TRANSIT) {
      throw new BadRequestException('当前退货状态不允许签收');
    }

    request.returnStatus = ReturnStatus.RECEIVED;
    request.returnReceivedTime = new Date();
    request.inspectionRemark = dto.inspectionRemark;

    return this.appendStatusHistory(
      request,
      dto.operatorId,
      dto.operatorName,
      `退货已签收${dto.inspectionRemark ? `，验货备注: ${dto.inspectionRemark}` : ''}`,
    );
  }

  async inspectReturn(
    requestId: string,
    inspectionPassed: boolean,
    inspectionRemark: string,
    operatorId: string,
    operatorName: string,
  ): Promise<AfterSalesRequest> {
    const request = await this.afterSalesService.getRequestById(requestId);

    if (request.returnStatus !== ReturnStatus.RECEIVED) {
      throw new BadRequestException('当前退货状态不允许验货');
    }

    request.returnStatus = ReturnStatus.INSPECTED;
    request.inspectionRemark = inspectionRemark;

    if (!inspectionPassed) {
      throw new BadRequestException(
        `验货未通过: ${inspectionRemark}，请与客户沟通处理`,
      );
    }

    return this.appendStatusHistory(
      request,
      operatorId,
      operatorName,
      `验货完成${inspectionRemark ? `，备注: ${inspectionRemark}` : ''}`,
    );
  }

  async reissueShipment(dto: ReissueShipmentDto): Promise<AfterSalesRequest> {
    const request = await this.afterSalesService.getRequestById(dto.requestId);

    if (
      request.type !== AfterSalesType.REISSUE_DAMAGED &&
      request.type !== AfterSalesType.REISSUE_WRONG &&
      request.type !== AfterSalesType.EXCHANGE
    ) {
      throw new BadRequestException('该售后类型不支持发货');
    }

    if (
      request.status !== AfterSalesStatus.APPROVED &&
      request.status !== AfterSalesStatus.EXCHANGING
    ) {
      throw new BadRequestException('当前状态不允许创建发货单');
    }

    request.newShipmentId = dto.newShipmentId;
    request.newTrackingNumber = dto.newTrackingNumber;

    return this.appendStatusHistory(
      request,
      dto.operatorId,
      dto.operatorName,
      `创建新发货单，运单号: ${dto.newTrackingNumber}`,
    );
  }

  async confirmExchangeReceived(
    requestId: string,
    operatorId: string,
    operatorName: string,
  ): Promise<AfterSalesRequest> {
    const request = await this.afterSalesService.getRequestById(requestId);

    if (request.type !== AfterSalesType.EXCHANGE) {
      throw new BadRequestException('该售后类型不是换货');
    }

    if (request.status !== AfterSalesStatus.EXCHANGING) {
      throw new BadRequestException('当前状态不允许确认收货');
    }

    if (!request.newTrackingNumber) {
      throw new BadRequestException('换货商品尚未发货');
    }

    return this.afterSalesService.completeExchange(
      requestId,
      operatorId,
      operatorName,
    );
  }

  async getReturnTracking(requestId: string): Promise<{
    returnStatus: ReturnStatus;
    returnTrackingNumber?: string;
    returnReceivedTime?: Date;
    inspectionRemark?: string;
    statusHistory: any[];
  }> {
    const request = await this.afterSalesService.getRequestById(requestId);

    return {
      returnStatus: request.returnStatus,
      returnTrackingNumber: request.returnTrackingNumber,
      returnReceivedTime: request.returnReceivedTime,
      inspectionRemark: request.inspectionRemark,
      statusHistory: request.statusHistory?.filter(
        (h) => h.remark?.includes('退货') || h.remark?.includes('验货'),
      ) || [],
    };
  }

  async getExchangeShipment(requestId: string): Promise<{
    newShipmentId?: string;
    newTrackingNumber?: string;
    status: AfterSalesStatus;
  }> {
    const request = await this.afterSalesService.getRequestById(requestId);

    if (
      request.type !== AfterSalesType.REISSUE_DAMAGED &&
      request.type !== AfterSalesType.REISSUE_WRONG &&
      request.type !== AfterSalesType.EXCHANGE
    ) {
      throw new BadRequestException('该售后类型没有发货信息');
    }

    return {
      newShipmentId: request.newShipmentId,
      newTrackingNumber: request.newTrackingNumber,
      status: request.status,
    };
  }

  private async appendStatusHistory(
    request: AfterSalesRequest,
    operatorId: string,
    operatorName: string,
    remark: string,
  ): Promise<AfterSalesRequest> {
    request.statusHistory = [
      ...(request.statusHistory || []),
      {
        from: request.status,
        to: request.status,
        operator: operatorId,
        operatorName,
        timestamp: new Date(),
        remark,
      },
    ];

    return this.afterSalesRepository.save(request);
  }
}
