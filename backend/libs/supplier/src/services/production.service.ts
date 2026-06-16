import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { StateMachineFactory, PaginationResultDto, IPaginationResult } from '@giftbox/common';
import { ProductionPlan } from '../entities/production-plan.entity';
import { Supplier } from '../entities/supplier.entity';
import { SupplierItem } from '../entities/supplier-item.entity';
import { ProductionPlanStatus, SupplierOrderStatus } from '../enums';
import {
  CreateProductionPlanDto,
  UpdateProductionPlanDto,
  UpdateDeliveryDto,
  ProductionPlanQueryDto,
  AcceptOrderDto,
  ShipOrderDto,
} from '../dto';
import {
  ISupplierOrderProgress,
  IProductionPlanStats,
} from '../interfaces';
import {
  supplierOrderStateMachineConfig,
  productionPlanStateMachineConfig,
} from '../interfaces/state-machine-config.interface';
import { supplierConfig } from '../config/supplier.config';

@Injectable()
export class ProductionService {
  private readonly logger = new Logger(ProductionService.name);

  constructor(
    @InjectRepository(ProductionPlan)
    private readonly planRepository: Repository<ProductionPlan>,
    @InjectRepository(Supplier)
    private readonly supplierRepository: Repository<Supplier>,
    @InjectRepository(SupplierItem)
    private readonly itemRepository: Repository<SupplierItem>,
  ) {}

  async createProductionPlan(dto: CreateProductionPlanDto): Promise<ProductionPlan> {
    const supplier = await this.supplierRepository.findOne({
      where: { id: dto.supplierId },
    });
    if (!supplier) {
      throw new NotFoundException('供应商不存在');
    }

    const totalAmount = dto.itemDetails.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0,
    );

    if (!supplier.canPlaceOrder(totalAmount)) {
      throw new BadRequestException('供应商信用额度不足');
    }

    const planNo = this.generatePlanNo();

    const itemDetails = dto.itemDetails.map((item) => ({
      ...item,
      subtotal: item.quantity * item.unitPrice,
      deliveredQuantity: 0,
    }));

    const plan = this.planRepository.create({
      ...dto,
      planNo,
      itemDetails,
      totalQuantity: itemDetails.reduce((sum, item) => sum + item.quantity, 0),
      totalAmount,
      planStartDate: dto.planStartDate ? new Date(dto.planStartDate) : undefined,
      planEndDate: dto.planEndDate ? new Date(dto.planEndDate) : undefined,
      expectedArrivalDate: dto.expectedArrivalDate ? new Date(dto.expectedArrivalDate) : undefined,
    });

    plan.calculateTotals();

    if (supplierConfig.autoApproveOrder) {
      plan.status = ProductionPlanStatus.PENDING;
    }

    const savedPlan = await this.planRepository.save(plan);

    supplier.usedCredit += totalAmount;
    await this.supplierRepository.save(supplier);

    return savedPlan;
  }

  async getProductionPlanById(id: string): Promise<ProductionPlan> {
    const plan = await this.planRepository.findOne({
      where: { id },
      relations: ['supplier'],
    });
    if (!plan) {
      throw new NotFoundException('生产计划不存在');
    }
    return plan;
  }

  async getProductionPlanByPlanNo(planNo: string): Promise<ProductionPlan> {
    const plan = await this.planRepository.findOne({
      where: { planNo },
      relations: ['supplier'],
    });
    if (!plan) {
      throw new NotFoundException('生产计划不存在');
    }
    return plan;
  }

  async queryProductionPlans(query: ProductionPlanQueryDto): Promise<IPaginationResult<ProductionPlan>> {
    const where: any = {};

    if (query.supplierId) {
      where.supplierId = query.supplierId;
    }
    if (query.orderId) {
      where.orderId = query.orderId;
    }
    if (query.planNo) {
      where.planNo = query.planNo;
    }
    if (query.orderStatus) {
      where.orderStatus = query.orderStatus;
    }
    if (query.startDate && query.endDate) {
      where.createdAt = Between(new Date(query.startDate), new Date(query.endDate));
    }

    const [items, total] = await this.planRepository.findAndCount({
      where,
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      order: { createdAt: 'DESC' },
      relations: ['supplier'],
    });

    return new PaginationResultDto(items, total, query.page, query.pageSize);
  }

  async updateProductionPlan(id: string, dto: UpdateProductionPlanDto): Promise<ProductionPlan> {
    const plan = await this.getProductionPlanById(id);

    if (dto.status) {
      const stateMachine = StateMachineFactory.create({
        ...productionPlanStateMachineConfig,
        initialState: plan.status,
      });
      if (!stateMachine.canTransition(dto.status)) {
        throw new BadRequestException(
          `无效的计划状态转换: ${plan.status} -> ${dto.status}`,
        );
      }
    }

    if (dto.orderStatus) {
      const stateMachine = StateMachineFactory.create({
        ...supplierOrderStateMachineConfig,
        initialState: plan.orderStatus,
      });
      if (!stateMachine.canTransition(dto.orderStatus)) {
        throw new BadRequestException(
          `无效的订单状态转换: ${plan.orderStatus} -> ${dto.orderStatus}`,
        );
      }
    }

    if (dto.itemDetails) {
      plan.itemDetails = dto.itemDetails.map((item) => ({
        ...item,
        subtotal: (item.quantity || 0) * (item.unitPrice || 0),
      }));
      plan.calculateTotals();
    }

    Object.assign(plan, {
      ...dto,
      planStartDate: dto.planStartDate ? new Date(dto.planStartDate) : plan.planStartDate,
      planEndDate: dto.planEndDate ? new Date(dto.planEndDate) : plan.planEndDate,
      actualStartDate: dto.actualStartDate ? new Date(dto.actualStartDate) : plan.actualStartDate,
      actualEndDate: dto.actualEndDate ? new Date(dto.actualEndDate) : plan.actualEndDate,
      expectedArrivalDate: dto.expectedArrivalDate ? new Date(dto.expectedArrivalDate) : plan.expectedArrivalDate,
      actualArrivalDate: dto.actualArrivalDate ? new Date(dto.actualArrivalDate) : plan.actualArrivalDate,
    });

    return this.planRepository.save(plan);
  }

  async acceptOrder(dto: AcceptOrderDto): Promise<ProductionPlan> {
    const plan = await this.getProductionPlanById(dto.planId);

    const stateMachine = StateMachineFactory.create({
      ...supplierOrderStateMachineConfig,
      initialState: plan.orderStatus,
    });

    if (!stateMachine.canTransition(SupplierOrderStatus.ACCEPTED)) {
      throw new BadRequestException(
        `无效的状态转换: ${plan.orderStatus} -> ${SupplierOrderStatus.ACCEPTED}`,
      );
    }

    plan.orderStatus = stateMachine.transition(SupplierOrderStatus.ACCEPTED);
    plan.acceptedAt = new Date();
    plan.status = ProductionPlanStatus.IN_PRODUCTION;

    if (dto.actualStartDate) {
      plan.actualStartDate = new Date(dto.actualStartDate);
    } else if (!plan.actualStartDate) {
      plan.actualStartDate = new Date();
    }

    if (dto.planEndDate) {
      plan.planEndDate = new Date(dto.planEndDate);
    }
    if (dto.expectedArrivalDate) {
      plan.expectedArrivalDate = new Date(dto.expectedArrivalDate);
    }
    if (dto.remark) {
      plan.remark = dto.remark;
    }

    this.logger.log(`供应商接单: ${plan.planNo}`);

    return this.planRepository.save(plan);
  }

  async rejectOrder(planId: string, reason: string): Promise<ProductionPlan> {
    const plan = await this.getProductionPlanById(planId);

    const stateMachine = StateMachineFactory.create({
      ...supplierOrderStateMachineConfig,
      initialState: plan.orderStatus,
    });

    if (!stateMachine.canTransition(SupplierOrderStatus.REJECTED)) {
      throw new BadRequestException(
        `无效的状态转换: ${plan.orderStatus} -> ${SupplierOrderStatus.REJECTED}`,
      );
    }

    plan.orderStatus = stateMachine.transition(SupplierOrderStatus.REJECTED);
    plan.status = ProductionPlanStatus.CANCELLED;
    plan.rejectReason = reason;

    const supplier = await this.supplierRepository.findOne({
      where: { id: plan.supplierId },
    });
    if (supplier) {
      supplier.usedCredit -= plan.totalAmount;
      await this.supplierRepository.save(supplier);
    }

    this.logger.log(`供应商拒单: ${plan.planNo}, 原因: ${reason}`);

    return this.planRepository.save(plan);
  }

  async startStocking(planId: string): Promise<ProductionPlan> {
    const plan = await this.getProductionPlanById(planId);

    const stateMachine = StateMachineFactory.create({
      ...supplierOrderStateMachineConfig,
      initialState: plan.orderStatus,
    });

    if (!stateMachine.canTransition(SupplierOrderStatus.STOCKING)) {
      throw new BadRequestException(
        `无效的状态转换: ${plan.orderStatus} -> ${SupplierOrderStatus.STOCKING}`,
      );
    }

    plan.orderStatus = stateMachine.transition(SupplierOrderStatus.STOCKING);

    this.logger.log(`供应商开始备货: ${plan.planNo}`);

    return this.planRepository.save(plan);
  }

  async shipOrder(dto: ShipOrderDto): Promise<ProductionPlan> {
    const plan = await this.getProductionPlanById(dto.planId);

    const stateMachine = StateMachineFactory.create({
      ...supplierOrderStateMachineConfig,
      initialState: plan.orderStatus,
    });

    if (!stateMachine.canTransition(SupplierOrderStatus.SHIPPED)) {
      throw new BadRequestException(
        `无效的状态转换: ${plan.orderStatus} -> ${SupplierOrderStatus.SHIPPED}`,
      );
    }

    plan.orderStatus = stateMachine.transition(SupplierOrderStatus.SHIPPED);
    plan.shippedAt = dto.shippedAt ? new Date(dto.shippedAt) : new Date();

    if (dto.trackingNumber) {
      plan.trackingNumber = dto.trackingNumber;
    }
    if (dto.logisticsCompany) {
      plan.logisticsCompany = dto.logisticsCompany;
    }
    if (dto.expectedArrivalDate) {
      plan.expectedArrivalDate = new Date(dto.expectedArrivalDate);
    }
    if (dto.remark) {
      plan.remark = dto.remark;
    }

    this.logger.log(`供应商发货: ${plan.planNo}, 物流单号: ${plan.trackingNumber}`);

    return this.planRepository.save(plan);
  }

  async completeOrder(planId: string): Promise<ProductionPlan> {
    const plan = await this.getProductionPlanById(planId);

    const stateMachine = StateMachineFactory.create({
      ...supplierOrderStateMachineConfig,
      initialState: plan.orderStatus,
    });

    if (!stateMachine.canTransition(SupplierOrderStatus.COMPLETED)) {
      throw new BadRequestException(
        `无效的状态转换: ${plan.orderStatus} -> ${SupplierOrderStatus.COMPLETED}`,
      );
    }

    plan.orderStatus = stateMachine.transition(SupplierOrderStatus.COMPLETED);
    plan.status = ProductionPlanStatus.COMPLETED;
    plan.actualEndDate = new Date();
    plan.actualArrivalDate = new Date();

    plan.itemDetails = plan.itemDetails.map((item) => ({
      ...item,
      deliveredQuantity: item.quantity,
    }));
    plan.deliveredQuantity = plan.totalQuantity;
    plan.deliveryProgress = 100;

    const supplier = await this.supplierRepository.findOne({
      where: { id: plan.supplierId },
    });
    if (supplier) {
      supplier.completedOrders += 1;
      supplier.usedCredit -= plan.totalAmount;

      if (plan.expectedArrivalDate && plan.actualArrivalDate) {
        const onTime = plan.actualArrivalDate <= plan.expectedArrivalDate;
        const totalOrders = supplier.completedOrders;
        supplier.onTimeRate = Math.round(
          ((supplier.onTimeRate * (totalOrders - 1) + (onTime ? 100 : 0)) / totalOrders) * 100,
        ) / 100;
      }

      await this.supplierRepository.save(supplier);
    }

    this.logger.log(`订单完成: ${plan.planNo}`);

    return this.planRepository.save(plan);
  }

  async updateDelivery(dto: UpdateDeliveryDto): Promise<ProductionPlan> {
    const plan = await this.getProductionPlanById(dto.planId);

    for (const deliveryItem of dto.items) {
      const item = plan.itemDetails.find((i) => i.itemId === deliveryItem.itemId);
      if (item) {
        item.deliveredQuantity = (item.deliveredQuantity || 0) + deliveryItem.deliveredQuantity;
      }
    }

    plan.calculateTotals();

    if (dto.trackingNumber) {
      plan.trackingNumber = dto.trackingNumber;
    }
    if (dto.logisticsCompany) {
      plan.logisticsCompany = dto.logisticsCompany;
    }
    if (dto.actualArrivalDate) {
      plan.actualArrivalDate = dto.actualArrivalDate;
    }
    if (dto.remark) {
      plan.remark = dto.remark;
    }

    if (plan.deliveryProgress >= 100 && plan.orderStatus === SupplierOrderStatus.SHIPPED) {
      return this.completeOrder(plan.id);
    }

    return this.planRepository.save(plan);
  }

  async getOrderProgress(planId: string): Promise<ISupplierOrderProgress> {
    const plan = await this.getProductionPlanById(planId);

    plan.calculateDeliveryProgress();

    return {
      planId: plan.id,
      planNo: plan.planNo,
      orderId: plan.orderId,
      orderNo: plan.orderNo,
      supplierId: plan.supplierId,
      supplierName: plan.supplier?.supplierName || '',
      orderStatus: plan.orderStatus,
      totalQuantity: plan.totalQuantity,
      deliveredQuantity: plan.deliveredQuantity,
      deliveryProgress: plan.deliveryProgress,
      totalAmount: plan.totalAmount,
      acceptedAt: plan.acceptedAt,
      shippedAt: plan.shippedAt,
      expectedArrivalDate: plan.expectedArrivalDate,
      actualArrivalDate: plan.actualArrivalDate,
      itemDetails: plan.itemDetails,
    };
  }

  async getProductionPlanStats(
    supplierId?: string,
    startDate?: string,
    endDate?: string,
  ): Promise<IProductionPlanStats> {
    const where: any = {};
    if (supplierId) {
      where.supplierId = supplierId;
    }
    if (startDate && endDate) {
      where.createdAt = Between(new Date(startDate), new Date(endDate));
    }

    const plans = await this.planRepository.find({ where });

    const stats: IProductionPlanStats = {
      totalPlans: plans.length,
      draftCount: 0,
      pendingCount: 0,
      inProductionCount: 0,
      completedCount: 0,
      cancelledCount: 0,
      totalQuantity: 0,
      deliveredQuantity: 0,
      totalAmount: 0,
    };

    plans.forEach((plan) => {
      stats.totalQuantity += plan.totalQuantity;
      stats.deliveredQuantity += plan.deliveredQuantity;
      stats.totalAmount += plan.totalAmount;

      switch (plan.status) {
        case ProductionPlanStatus.DRAFT:
          stats.draftCount++;
          break;
        case ProductionPlanStatus.PENDING:
          stats.pendingCount++;
          break;
        case ProductionPlanStatus.IN_PRODUCTION:
          stats.inProductionCount++;
          break;
        case ProductionPlanStatus.COMPLETED:
          stats.completedCount++;
          break;
        case ProductionPlanStatus.CANCELLED:
          stats.cancelledCount++;
          break;
      }
    });

    return stats;
  }

  async getPlansBySupplier(supplierId: string): Promise<ProductionPlan[]> {
    return this.planRepository.find({
      where: { supplierId },
      order: { createdAt: 'DESC' },
    });
  }

  async getPlansByOrder(orderId: string): Promise<ProductionPlan[]> {
    return this.planRepository.find({
      where: { orderId },
      order: { createdAt: 'DESC' },
      relations: ['supplier'],
    });
  }

  private generatePlanNo(): string {
    const date = new Date();
    const dateStr = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `PP${dateStr}${random}`;
  }
}
