import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { StateMachineFactory, IStateMachineConfig } from '@giftbox/common';
import { OrderStatus, ShipmentStatus } from '@giftbox/common';
import { EnterpriseOrder } from '../entities/enterprise-order.entity';
import { OrderItem } from '../entities/order-item.entity';
import { OrderBatch } from '../entities/order-batch.entity';
import { BudgetValidatorService } from './budget-validator.service';
import { ContractService } from './contract.service';
import { CreateOrderDto } from '../dto/create-order.dto';
import { CreateBatchDto } from '../dto/create-batch.dto';
import { IOrderSummary } from '../interfaces/order-summary.interface';

@Injectable()
export class EnterpriseOrderService {
  private readonly logger = new Logger(EnterpriseOrderService.name);
  private readonly orderStateMachineConfig: IStateMachineConfig<OrderStatus>;

  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(EnterpriseOrder)
    private readonly orderRepository: Repository<EnterpriseOrder>,
    @InjectRepository(OrderItem)
    private readonly orderItemRepository: Repository<OrderItem>,
    @InjectRepository(OrderBatch)
    private readonly orderBatchRepository: Repository<OrderBatch>,
    private readonly budgetValidatorService: BudgetValidatorService,
    private readonly contractService: ContractService,
  ) {
    this.orderStateMachineConfig = {
      name: 'EnterpriseOrderStateMachine',
      initialState: OrderStatus.DRAFT,
      transitions: [
        { from: OrderStatus.DRAFT, to: OrderStatus.PENDING_APPROVAL },
        { from: OrderStatus.PENDING_APPROVAL, to: OrderStatus.APPROVED },
        { from: OrderStatus.PENDING_APPROVAL, to: OrderStatus.REJECTED },
        { from: OrderStatus.APPROVED, to: OrderStatus.PROCESSING },
        { from: OrderStatus.PROCESSING, to: OrderStatus.SHIPPED },
        { from: OrderStatus.SHIPPED, to: OrderStatus.DELIVERED },
        { from: OrderStatus.DELIVERED, to: OrderStatus.COMPLETED },
        { from: [OrderStatus.DRAFT, OrderStatus.REJECTED], to: OrderStatus.CANCELLED },
      ],
    };
  }

  async createOrder(createOrderDto: CreateOrderDto): Promise<EnterpriseOrder> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const { enterpriseId, items, ...orderData } = createOrderDto;

      const totalAmount = items.reduce((sum, item) => sum + item.subtotal, 0);

      const budgetValidation = await this.budgetValidatorService.validateBudget(
        enterpriseId,
        totalAmount,
      );

      if (!budgetValidation.isValid) {
        throw new BadRequestException(budgetValidation.message);
      }

      const orderNo = this.generateOrderNo();

      const order = queryRunner.manager.create(EnterpriseOrder, {
        ...orderData,
        orderNo,
        enterpriseId,
        totalAmount,
        usedBudget: totalAmount,
        itemCount: items.length,
        status: OrderStatus.DRAFT,
      });

      const savedOrder = await queryRunner.manager.save(order);

      const orderItems = items.map((item) =>
        queryRunner.manager.create(OrderItem, {
          ...item,
          orderId: savedOrder.id,
          enterpriseId,
        }),
      );

      await queryRunner.manager.save(orderItems);

      await this.contractService.generateContract({
        orderId: savedOrder.id,
      });

      await queryRunner.commitTransaction();

      await this.budgetValidatorService.updateUsedBudget(enterpriseId, savedOrder.id);

      return this.getOrderById(savedOrder.id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.logger.error('创建订单失败', error);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async submitForApproval(orderId: string): Promise<EnterpriseOrder> {
    const order = await this.getOrderById(orderId);

    const stateMachine = StateMachineFactory.create<OrderStatus>({
      ...this.orderStateMachineConfig,
      initialState: order.status,
    });

    if (!stateMachine.canTransition(OrderStatus.PENDING_APPROVAL)) {
      throw new BadRequestException(
        `当前订单状态 [${order.status}] 无法提交审批`,
      );
    }

    if (order.items.length === 0) {
      throw new BadRequestException('订单没有明细，无法提交审批');
    }

    const budgetValidation = await this.budgetValidatorService.validateBudget(
      order.enterpriseId,
      order.totalAmount,
      orderId,
    );

    if (!budgetValidation.isValid) {
      throw new BadRequestException(budgetValidation.message);
    }

    order.status = stateMachine.transition(OrderStatus.PENDING_APPROVAL);

    await this.sendNotification(
      order,
      '订单待审批',
      `订单 ${order.orderNo} 已提交审批，请及时处理。`,
    );

    return this.orderRepository.save(order);
  }

  async approveOrder(orderId: string): Promise<EnterpriseOrder> {
    const order = await this.getOrderById(orderId);

    const stateMachine = StateMachineFactory.create<OrderStatus>({
      ...this.orderStateMachineConfig,
      initialState: order.status,
    });

    if (!stateMachine.canTransition(OrderStatus.APPROVED)) {
      throw new BadRequestException(
        `当前订单状态 [${order.status}] 无法审批通过`,
      );
    }

    order.status = stateMachine.transition(OrderStatus.APPROVED);

    await this.sendNotification(
      order,
      '订单审批通过',
      `订单 ${order.orderNo} 已审批通过。`,
    );

    return this.orderRepository.save(order);
  }

  async rejectOrder(orderId: string, reason: string): Promise<EnterpriseOrder> {
    const order = await this.getOrderById(orderId);

    const stateMachine = StateMachineFactory.create<OrderStatus>({
      ...this.orderStateMachineConfig,
      initialState: order.status,
    });

    if (!stateMachine.canTransition(OrderStatus.REJECTED)) {
      throw new BadRequestException(
        `当前订单状态 [${order.status}] 无法驳回`,
      );
    }

    order.status = stateMachine.transition(OrderStatus.REJECTED);
    order.remark = reason ? `驳回原因: ${reason}` : order.remark;

    await this.budgetValidatorService.releaseBudget(order.enterpriseId, orderId);

    await this.sendNotification(
      order,
      '订单被驳回',
      `订单 ${order.orderNo} 被驳回。原因: ${reason}`,
    );

    return this.orderRepository.save(order);
  }

  async startProcessing(orderId: string): Promise<EnterpriseOrder> {
    const order = await this.getOrderById(orderId);

    const stateMachine = StateMachineFactory.create<OrderStatus>({
      ...this.orderStateMachineConfig,
      initialState: order.status,
    });

    if (!stateMachine.canTransition(OrderStatus.PROCESSING)) {
      throw new BadRequestException(
        `当前订单状态 [${order.status}] 无法开始处理`,
      );
    }

    order.status = stateMachine.transition(OrderStatus.PROCESSING);

    return this.orderRepository.save(order);
  }

  async createBatch(orderId: string, createBatchDto: CreateBatchDto): Promise<OrderBatch> {
    const order = await this.getOrderById(orderId);

    if (order.status !== OrderStatus.APPROVED && order.status !== OrderStatus.PROCESSING) {
      throw new BadRequestException(
        `当前订单状态 [${order.status}] 无法创建批次`,
      );
    }

    const { itemIds, ...batchData } = createBatchDto;

    const items = await this.orderItemRepository.findByIds(itemIds);
    if (items.length !== itemIds.length) {
      throw new BadRequestException('部分订单项不存在');
    }

    const unassignedItems = items.filter((item) => !item.batchId);
    if (unassignedItems.length !== items.length) {
      throw new BadRequestException('部分订单项已分配到其他批次');
    }

    const batchNo = this.generateBatchNo(order.orderNo);
    const batchAmount = items.reduce((sum, item) => sum + item.subtotal, 0);

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const batch = queryRunner.manager.create(OrderBatch, {
        ...batchData,
        orderId,
        batchNo,
        itemCount: items.length,
        amount: batchAmount,
        enterpriseId: order.enterpriseId,
      });

      const savedBatch = await queryRunner.manager.save(batch);

      await queryRunner.manager.update(
        OrderItem,
        { id: { in: itemIds } },
        { batchId: savedBatch.id },
      );

      order.totalBatchCount = (order.totalBatchCount || 0) + 1;
      await queryRunner.manager.save(order);

      await queryRunner.commitTransaction();

      return this.getBatchById(savedBatch.id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async shipBatch(batchId: string, logisticsInfo: { trackingNo: string; logisticsCompany: string }): Promise<OrderBatch> {
    const batch = await this.getBatchById(batchId);

    if (batch.status !== ShipmentStatus.PENDING && batch.status !== ShipmentStatus.PACKING) {
      throw new BadRequestException(
        `当前批次状态 [${batch.status}] 无法发货`,
      );
    }

    batch.status = ShipmentStatus.SHIPPED;
    batch.actualShipDate = new Date();
    batch.trackingNo = logisticsInfo.trackingNo;
    batch.logisticsCompany = logisticsInfo.logisticsCompany;

    await this.orderItemRepository.update(
      { batchId },
      {
        isShipped: true,
        shippedAt: new Date(),
        trackingNo: logisticsInfo.trackingNo,
        logisticsCompany: logisticsInfo.logisticsCompany,
      },
    );

    const order = await this.getOrderById(batch.orderId);
    order.shippedBatchCount = (order.shippedBatchCount || 0) + 1;

    if (order.shippedBatchCount === order.totalBatchCount) {
      order.shipmentStatus = ShipmentStatus.SHIPPED;

      const stateMachine = StateMachineFactory.create<OrderStatus>({
        ...this.orderStateMachineConfig,
        initialState: order.status,
      });

      if (stateMachine.canTransition(OrderStatus.SHIPPED)) {
        order.status = stateMachine.transition(OrderStatus.SHIPPED);
      }
    }

    await this.orderRepository.save(order);

    return this.orderBatchRepository.save(batch);
  }

  async deliverBatch(batchId: string): Promise<OrderBatch> {
    const batch = await this.getBatchById(batchId);

    if (batch.status !== ShipmentStatus.SHIPPED && batch.status !== ShipmentStatus.IN_TRANSIT) {
      throw new BadRequestException(
        `当前批次状态 [${batch.status}] 无法确认送达`,
      );
    }

    batch.status = ShipmentStatus.DELIVERED;
    batch.actualDeliveryDate = new Date();

    const order = await this.getOrderById(batch.orderId);
    const allBatches = await this.orderBatchRepository.find({
      where: { orderId: batch.orderId },
    });

    const allDelivered = allBatches.every((b) => b.status === ShipmentStatus.DELIVERED);
    if (allDelivered) {
      order.shipmentStatus = ShipmentStatus.DELIVERED;
      order.actualDeliveryDate = new Date();

      const stateMachine = StateMachineFactory.create<OrderStatus>({
        ...this.orderStateMachineConfig,
        initialState: order.status,
      });

      if (stateMachine.canTransition(OrderStatus.DELIVERED)) {
        order.status = stateMachine.transition(OrderStatus.DELIVERED);
      }
    }

    await this.orderRepository.save(order);

    return this.orderBatchRepository.save(batch);
  }

  async completeOrder(orderId: string): Promise<EnterpriseOrder> {
    const order = await this.getOrderById(orderId);

    const stateMachine = StateMachineFactory.create<OrderStatus>({
      ...this.orderStateMachineConfig,
      initialState: order.status,
    });

    if (!stateMachine.canTransition(OrderStatus.COMPLETED)) {
      throw new BadRequestException(
        `当前订单状态 [${order.status}] 无法完成`,
      );
    }

    const batches = await this.orderBatchRepository.find({
      where: { orderId },
    });

    const allDelivered = batches.every((b) => b.status === ShipmentStatus.DELIVERED);
    if (!allDelivered) {
      throw new BadRequestException('存在未送达的批次，无法完成订单');
    }

    order.status = stateMachine.transition(OrderStatus.COMPLETED);

    await this.sendNotification(
      order,
      '订单已完成',
      `订单 ${order.orderNo} 已全部完成。`,
    );

    return this.orderRepository.save(order);
  }

  async cancelOrder(orderId: string, reason: string): Promise<EnterpriseOrder> {
    const order = await this.getOrderById(orderId);

    const stateMachine = StateMachineFactory.create<OrderStatus>({
      ...this.orderStateMachineConfig,
      initialState: order.status,
    });

    if (!stateMachine.canTransition(OrderStatus.CANCELLED)) {
      throw new BadRequestException(
        `当前订单状态 [${order.status}] 无法取消`,
      );
    }

    order.status = stateMachine.transition(OrderStatus.CANCELLED);
    order.remark = reason ? `取消原因: ${reason}` : order.remark;

    await this.budgetValidatorService.releaseBudget(order.enterpriseId, orderId);

    return this.orderRepository.save(order);
  }

  async getOrderById(orderId: string): Promise<EnterpriseOrder> {
    const order = await this.orderRepository.findOne({
      where: { id: orderId },
      relations: ['items', 'batches', 'contracts'],
    });

    if (!order) {
      throw new NotFoundException('订单不存在');
    }

    return order;
  }

  async getBatchById(batchId: string): Promise<OrderBatch> {
    const batch = await this.orderBatchRepository.findOne({
      where: { id: batchId },
      relations: ['items', 'order'],
    });

    if (!batch) {
      throw new NotFoundException('批次不存在');
    }

    return batch;
  }

  async getOrderSummary(orderId: string): Promise<IOrderSummary> {
    const order = await this.getOrderById(orderId);

    const budget = await this.budgetValidatorService.getEnterpriseBudget(order.enterpriseId);

    const itemsByStatus = {
      pending: order.items.filter((item) => !item.isShipped).length,
      shipped: order.items.filter((item) => item.isShipped).length,
      delivered: order.items.filter((item) => item.isShipped && item.batch?.status === ShipmentStatus.DELIVERED).length,
    };

    return {
      orderId: order.id,
      orderNo: order.orderNo,
      orderName: order.orderName,
      status: order.status,
      totalAmount: order.totalAmount,
      itemCount: order.itemCount,
      totalBatchCount: order.totalBatchCount,
      shippedBatchCount: order.shippedBatchCount,
      shipmentStatus: order.shipmentStatus,
      budgetInfo: {
        totalBudget: budget.totalBudget,
        usedBudget: budget.usedBudget,
        remainingBudget: budget.remainingBudget,
      },
      itemsByStatus,
      createdAt: order.createdAt,
      expectedDeliveryDate: order.expectedDeliveryDate,
      actualDeliveryDate: order.actualDeliveryDate,
    };
  }

  private generateOrderNo(): string {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `EO-${year}${month}${day}-${random}`;
  }

  private generateBatchNo(orderNo: string): string {
    const timestamp = Date.now().toString(36).toUpperCase();
    return `${orderNo}-B-${timestamp}`;
  }

  private async sendNotification(
    order: EnterpriseOrder,
    subject: string,
    content: string,
  ): Promise<void> {
    this.logger.log(
      `[通知占位] 发送通知 - 订单ID: ${order.id}, 主题: ${subject}, 内容: ${content}`,
    );
    this.logger.log(
      `[邮件占位] 发送邮件给企业联系人 - 企业ID: ${order.enterpriseId}, 主题: ${subject}`,
    );
    this.logger.log(
      `[站内信占位] 发送站内信给相关用户 - 企业ID: ${order.enterpriseId}, 内容: ${content}`,
    );
  }

  getAvailableTransitions(currentStatus: OrderStatus): OrderStatus[] {
    const stateMachine = StateMachineFactory.create<OrderStatus>({
      ...this.orderStateMachineConfig,
      initialState: currentStatus,
    });
    return stateMachine.getAvailableTransitions();
  }
}
