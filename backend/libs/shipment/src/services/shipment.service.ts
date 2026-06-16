import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, Between } from 'typeorm';
import { StateMachineFactory, PaginationResultDto, IPaginationParams, IPaginationResult } from '@giftbox/common';
import { Shipment } from '../entities/shipment.entity';
import { ShipmentBatch } from '../entities/shipment-batch.entity';
import { ShipmentStatus, ShipmentBatchStatus } from '../enums';
import { CreateShipmentDto, UpdateShipmentDto, CreateBatchDto, UpdateBatchStatusDto, ShipmentQueryDto } from '../dto';
import { IShipmentProgress, IBatchProgress, IProgressAggregationResult } from '../interfaces';
import { shipmentStateMachineConfig, shipmentBatchStateMachineConfig } from '../interfaces/state-machine-config.interface';

@Injectable()
export class ShipmentService {
  constructor(
    @InjectRepository(Shipment)
    private readonly shipmentRepository: Repository<Shipment>,
    @InjectRepository(ShipmentBatch)
    private readonly batchRepository: Repository<ShipmentBatch>,
  ) {}

  async createShipment(dto: CreateShipmentDto): Promise<Shipment> {
    const existing = await this.shipmentRepository.findOne({
      where: { orderId: dto.orderId },
    });
    if (existing) {
      throw new BadRequestException('该订单已存在发货单');
    }

    const shipment = this.shipmentRepository.create(dto);

    if (dto.batches && dto.batches.length > 0) {
      shipment.batches = dto.batches.map((batchDto) =>
        this.batchRepository.create({
          ...batchDto,
          status: ShipmentBatchStatus.PENDING,
        }),
      );
      shipment.batchCount = dto.batches.length;
    } else {
      shipment.batches = [
        this.batchRepository.create({
          batchNumber: 1,
          quantity: dto.totalQuantity,
          status: ShipmentBatchStatus.PENDING,
        }),
      ];
      shipment.batchCount = 1;
    }

    shipment.calculateProgress();

    return this.shipmentRepository.save(shipment);
  }

  async getShipmentById(id: string): Promise<Shipment> {
    const shipment = await this.shipmentRepository.findOne({
      where: { id },
      relations: ['batches', 'batches.shippingLabel', 'replacements'],
    });
    if (!shipment) {
      throw new NotFoundException('发货单不存在');
    }
    return shipment;
  }

  async getShipmentByOrderId(orderId: string): Promise<Shipment> {
    const shipment = await this.shipmentRepository.findOne({
      where: { orderId },
      relations: ['batches', 'batches.shippingLabel', 'replacements'],
    });
    if (!shipment) {
      throw new NotFoundException('发货单不存在');
    }
    return shipment;
  }

  async queryShipments(query: ShipmentQueryDto): Promise<IPaginationResult<Shipment>> {
    const where: any = {};

    if (query.orderId) {
      where.orderId = query.orderId;
    }
    if (query.orderNo) {
      where.orderNo = query.orderNo;
    }
    if (query.status) {
      where.status = query.status;
    }
    if (query.recipientName) {
      where.recipientName = query.recipientName;
    }
    if (query.recipientPhone) {
      where.recipientPhone = query.recipientPhone;
    }
    if (query.startDate && query.endDate) {
      where.createdAt = Between(new Date(query.startDate), new Date(query.endDate));
    }

    const [items, total] = await this.shipmentRepository.findAndCount({
      where,
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      order: { createdAt: 'DESC' },
      relations: ['batches'],
    });

    return new PaginationResultDto(items, total, query.page, query.pageSize);
  }

  async updateShipment(id: string, dto: UpdateShipmentDto): Promise<Shipment> {
    const shipment = await this.getShipmentById(id);

    if (dto.status) {
      const stateMachine = StateMachineFactory.create({
        ...shipmentStateMachineConfig,
        initialState: shipment.status,
      });
      if (!stateMachine.canTransition(dto.status)) {
        throw new BadRequestException(
          `无效的状态转换: ${shipment.status} -> ${dto.status}`,
        );
      }
    }

    Object.assign(shipment, dto);
    shipment.calculateProgress();

    return this.shipmentRepository.save(shipment);
  }

  async updateShipmentStatus(id: string, status: ShipmentStatus): Promise<Shipment> {
    const shipment = await this.getShipmentById(id);

    const stateMachine = StateMachineFactory.create({
      ...shipmentStateMachineConfig,
      initialState: shipment.status,
    });

    if (!stateMachine.canTransition(status)) {
      throw new BadRequestException(
        `无效的状态转换: ${shipment.status} -> ${status}`,
      );
    }

    shipment.status = stateMachine.transition(status);

    if (status === ShipmentStatus.SHIPPED && !shipment.actualShipDate) {
      shipment.actualShipDate = new Date();
    }
    if (status === ShipmentStatus.DELIVERED && !shipment.actualDeliveryDate) {
      shipment.actualDeliveryDate = new Date();
    }

    shipment.calculateProgress();

    return this.shipmentRepository.save(shipment);
  }

  async addBatch(dto: CreateBatchDto): Promise<ShipmentBatch> {
    const shipment = await this.getShipmentById(dto.shipmentId);

    const existingBatch = await this.batchRepository.findOne({
      where: {
        shipmentId: dto.shipmentId,
        batchNumber: dto.batchNumber,
      },
    });
    if (existingBatch) {
      throw new BadRequestException('该批次号已存在');
    }

    const batch = this.batchRepository.create({
      ...dto,
      status: ShipmentBatchStatus.PENDING,
    });

    shipment.batchCount += 1;
    shipment.calculateProgress();

    await this.shipmentRepository.save(shipment);

    return this.batchRepository.save(batch);
  }

  async updateBatchStatus(batchId: string, dto: UpdateBatchStatusDto): Promise<ShipmentBatch> {
    const batch = await this.batchRepository.findOne({
      where: { id: batchId },
      relations: ['shipment'],
    });
    if (!batch) {
      throw new NotFoundException('批次不存在');
    }

    const stateMachine = StateMachineFactory.create({
      ...shipmentBatchStateMachineConfig,
      initialState: batch.status,
    });

    if (!stateMachine.canTransition(dto.status)) {
      throw new BadRequestException(
        `无效的状态转换: ${batch.status} -> ${dto.status}`,
      );
    }

    batch.status = stateMachine.transition(dto.status);

    if (dto.carrierCode) {
      batch.carrierCode = dto.carrierCode;
    }
    if (dto.trackingNumber) {
      batch.trackingNumber = dto.trackingNumber;
    }
    if (dto.failureReason) {
      batch.failureReason = dto.failureReason;
    }
    if (dto.remark) {
      batch.remark = dto.remark;
    }

    if (dto.status === ShipmentBatchStatus.PACKING && !batch.packingTime) {
      batch.packingTime = new Date();
    }
    if (dto.status === ShipmentBatchStatus.SHIPPED && !batch.shipTime) {
      batch.shipTime = new Date();
    }
    if (dto.status === ShipmentBatchStatus.DELIVERED && !batch.deliveryTime) {
      batch.deliveryTime = new Date();
    }

    const savedBatch = await this.batchRepository.save(batch);

    if (batch.shipment) {
      await this.recalculateShipmentProgress(batch.shipmentId);
    }

    return savedBatch;
  }

  async getShipmentProgress(shipmentId: string): Promise<IShipmentProgress> {
    const shipment = await this.getShipmentById(shipmentId);

    const batches: IBatchProgress[] = shipment.batches.map((batch) => ({
      batchId: batch.id,
      batchNumber: batch.batchNumber,
      status: batch.status,
      quantity: batch.quantity,
      progressPercent: this.calculateBatchProgress(batch),
      carrierCode: batch.carrierCode,
      trackingNumber: batch.trackingNumber,
      actualShipDate: batch.shipTime,
      actualDeliveryDate: batch.deliveryTime,
    }));

    shipment.calculateProgress();

    return {
      shipmentId: shipment.id,
      orderId: shipment.orderId,
      orderNo: shipment.orderNo,
      totalQuantity: shipment.totalQuantity,
      shippedQuantity: shipment.shippedQuantity,
      batchCount: shipment.batchCount,
      completedBatchCount: shipment.completedBatchCount,
      progressPercent: shipment.progressPercent,
      estimatedDeliveryDate: shipment.estimatedDeliveryDate,
      actualShipDate: shipment.actualShipDate,
      actualDeliveryDate: shipment.actualDeliveryDate,
      batches,
    };
  }

  async recalculateShipmentProgress(shipmentId: string): Promise<Shipment> {
    const shipment = await this.getShipmentById(shipmentId);

    const batches = await this.batchRepository.find({
      where: { shipmentId },
    });

    shipment.batches = batches;
    shipment.completedBatchCount = batches.filter(
      (b) => b.status === ShipmentBatchStatus.DELIVERED,
    ).length;
    shipment.calculateProgress();

    const allDelivered = batches.length > 0 && batches.every(
      (b) => b.status === ShipmentBatchStatus.DELIVERED,
    );
    if (allDelivered && shipment.status !== ShipmentStatus.DELIVERED) {
      shipment.status = ShipmentStatus.DELIVERED;
      shipment.actualDeliveryDate = new Date();
    }

    const anyInTransit = batches.some(
      (b) => b.status === ShipmentBatchStatus.IN_TRANSIT,
    );
    if (anyInTransit && shipment.status === ShipmentStatus.SHIPPED) {
      shipment.status = ShipmentStatus.IN_TRANSIT;
    }

    return this.shipmentRepository.save(shipment);
  }

  async getProgressAggregation(
    startDate?: string,
    endDate?: string,
  ): Promise<IProgressAggregationResult> {
    const where: any = {};
    if (startDate && endDate) {
      where.createdAt = Between(new Date(startDate), new Date(endDate));
    }

    const shipments = await this.shipmentRepository.find({
      where,
      relations: ['batches'],
    });

    const result: IProgressAggregationResult = {
      totalShipments: shipments.length,
      pendingCount: 0,
      packingCount: 0,
      shippedCount: 0,
      inTransitCount: 0,
      deliveredCount: 0,
      failedCount: 0,
      returnedCount: 0,
      averageProgress: 0,
    };

    let totalProgress = 0;

    shipments.forEach((shipment) => {
      shipment.calculateProgress();
      totalProgress += shipment.progressPercent;

      switch (shipment.status) {
        case ShipmentStatus.PENDING:
          result.pendingCount++;
          break;
        case ShipmentStatus.PACKING:
          result.packingCount++;
          break;
        case ShipmentStatus.SHIPPED:
          result.shippedCount++;
          break;
        case ShipmentStatus.IN_TRANSIT:
          result.inTransitCount++;
          break;
        case ShipmentStatus.DELIVERED:
          result.deliveredCount++;
          break;
        case ShipmentStatus.FAILED:
          result.failedCount++;
          break;
        case ShipmentStatus.RETURNED:
          result.returnedCount++;
          break;
      }
    });

    result.averageProgress = shipments.length > 0
      ? Math.round((totalProgress / shipments.length) * 100) / 100
      : 0;

    return result;
  }

  private calculateBatchProgress(batch: ShipmentBatch): number {
    switch (batch.status) {
      case ShipmentBatchStatus.PENDING:
        return 0;
      case ShipmentBatchStatus.PACKING:
        return 25;
      case ShipmentBatchStatus.SHIPPED:
        return 50;
      case ShipmentBatchStatus.IN_TRANSIT:
        return 75;
      case ShipmentBatchStatus.DELIVERED:
        return 100;
      case ShipmentBatchStatus.FAILED:
        return 0;
      default:
        return 0;
    }
  }
}
