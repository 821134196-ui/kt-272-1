import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { StateMachineFactory, PaginationResultDto, IPaginationResult } from '@giftbox/common';
import { Supplier } from '../entities/supplier.entity';
import { SupplierItem } from '../entities/supplier-item.entity';
import { SupplierStatus } from '../enums';
import { CreateSupplierDto, UpdateSupplierDto, CreateSupplierItemDto, UpdateSupplierItemDto, SupplierQueryDto, SupplierItemQueryDto } from '../dto';
import { ISupplierPerformance } from '../interfaces';
import { supplierStateMachineConfig } from '../interfaces/state-machine-config.interface';
import { supplierConfig } from '../config/supplier.config';

@Injectable()
export class SupplierService {
  constructor(
    @InjectRepository(Supplier)
    private readonly supplierRepository: Repository<Supplier>,
    @InjectRepository(SupplierItem)
    private readonly itemRepository: Repository<SupplierItem>,
  ) {}

  async createSupplier(dto: CreateSupplierDto): Promise<Supplier> {
    const existing = await this.supplierRepository.findOne({
      where: { supplierCode: dto.supplierCode },
    });
    if (existing) {
      throw new BadRequestException('供应商编码已存在');
    }

    const supplier = this.supplierRepository.create({
      ...dto,
      productionCycle: dto.productionCycle ?? supplierConfig.defaultProductionCycle,
      deliveryCycle: dto.deliveryCycle ?? supplierConfig.defaultDeliveryCycle,
      minOrderQuantity: dto.minOrderQuantity ?? supplierConfig.minOrderQuantity,
    });

    return this.supplierRepository.save(supplier);
  }

  async getSupplierById(id: string): Promise<Supplier> {
    const supplier = await this.supplierRepository.findOne({
      where: { id },
      relations: ['items'],
    });
    if (!supplier) {
      throw new NotFoundException('供应商不存在');
    }
    return supplier;
  }

  async getSupplierByCode(supplierCode: string): Promise<Supplier> {
    const supplier = await this.supplierRepository.findOne({
      where: { supplierCode },
      relations: ['items'],
    });
    if (!supplier) {
      throw new NotFoundException('供应商不存在');
    }
    return supplier;
  }

  async querySuppliers(query: SupplierQueryDto): Promise<IPaginationResult<Supplier>> {
    const where: any = {};

    if (query.supplierCode) {
      where.supplierCode = query.supplierCode;
    }
    if (query.supplierName) {
      where.supplierName = query.supplierName;
    }
    if (query.status) {
      where.status = query.status;
    }
    if (query.level) {
      where.level = query.level;
    }
    if (query.contactName) {
      where.contactName = query.contactName;
    }
    if (query.contactPhone) {
      where.contactPhone = query.contactPhone;
    }
    if (query.startDate && query.endDate) {
      where.createdAt = Between(new Date(query.startDate), new Date(query.endDate));
    }

    const [items, total] = await this.supplierRepository.findAndCount({
      where,
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      order: { createdAt: 'DESC' },
    });

    return new PaginationResultDto(items, total, query.page, query.pageSize);
  }

  async updateSupplier(id: string, dto: UpdateSupplierDto): Promise<Supplier> {
    const supplier = await this.getSupplierById(id);

    if (dto.status) {
      const stateMachine = StateMachineFactory.create({
        ...supplierStateMachineConfig,
        initialState: supplier.status,
      });
      if (!stateMachine.canTransition(dto.status)) {
        throw new BadRequestException(
          `无效的状态转换: ${supplier.status} -> ${dto.status}`,
        );
      }
    }

    Object.assign(supplier, dto);

    return this.supplierRepository.save(supplier);
  }

  async updateSupplierStatus(id: string, status: SupplierStatus): Promise<Supplier> {
    const supplier = await this.getSupplierById(id);

    const stateMachine = StateMachineFactory.create({
      ...supplierStateMachineConfig,
      initialState: supplier.status,
    });

    if (!stateMachine.canTransition(status)) {
      throw new BadRequestException(
        `无效的状态转换: ${supplier.status} -> ${status}`,
      );
    }

    supplier.status = stateMachine.transition(status);

    return this.supplierRepository.save(supplier);
  }

  async addSupplierItem(dto: CreateSupplierItemDto): Promise<SupplierItem> {
    const supplier = await this.getSupplierById(dto.supplierId);

    const existing = await this.itemRepository.findOne({
      where: {
        supplierId: dto.supplierId,
        itemId: dto.itemId,
      },
    });
    if (existing) {
      throw new BadRequestException('该商品已存在于供应商商品列表中');
    }

    const item = this.itemRepository.create(dto);

    return this.itemRepository.save(item);
  }

  async updateSupplierItem(id: string, dto: UpdateSupplierItemDto): Promise<SupplierItem> {
    const item = await this.itemRepository.findOne({
      where: { id },
    });
    if (!item) {
      throw new NotFoundException('供应商商品不存在');
    }

    Object.assign(item, dto);

    return this.itemRepository.save(item);
  }

  async getSupplierItems(query: SupplierItemQueryDto): Promise<IPaginationResult<SupplierItem>> {
    const where: any = {};

    if (query.supplierId) {
      where.supplierId = query.supplierId;
    }
    if (query.itemId) {
      where.itemId = query.itemId;
    }
    if (query.itemName) {
      where.itemName = query.itemName;
    }
    if (query.sku) {
      where.sku = query.sku;
    }
    if (query.category) {
      where.category = query.category;
    }
    if (query.isActive !== undefined) {
      where.isActive = query.isActive;
    }

    const [items, total] = await this.itemRepository.findAndCount({
      where,
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      order: { priority: 'DESC', createdAt: 'DESC' },
      relations: ['supplier'],
    });

    return new PaginationResultDto(items, total, query.page, query.pageSize);
  }

  async getItemById(id: string): Promise<SupplierItem> {
    const item = await this.itemRepository.findOne({
      where: { id },
      relations: ['supplier'],
    });
    if (!item) {
      throw new NotFoundException('供应商商品不存在');
    }
    return item;
  }

  async updateItemStock(id: string, quantity: number): Promise<SupplierItem> {
    const item = await this.getItemById(id);
    item.stockQuantity = quantity;
    return this.itemRepository.save(item);
  }

  async getSupplierPerformance(id: string): Promise<ISupplierPerformance> {
    const supplier = await this.getSupplierById(id);

    const allPlans = await this.itemRepository.query(
      `SELECT 
        COUNT(*) as totalOrders,
        SUM(CASE WHEN pp.order_status = 'COMPLETED' THEN 1 ELSE 0 END) as completedOrders,
        SUM(CASE WHEN pp.order_status = 'CANCELLED' THEN 1 ELSE 0 END) as cancelledOrders,
        SUM(CASE WHEN pp.order_status = 'REJECTED' THEN 1 ELSE 0 END) as rejectedOrders,
        SUM(pp.total_amount) as totalAmount
      FROM production_plans pp 
      WHERE pp.supplier_id = $1 
      AND pp.deleted_at IS NULL`,
      [id],
    );

    const stats = allPlans[0] || {};

    return {
      supplierId: supplier.id,
      supplierName: supplier.supplierName,
      supplierCode: supplier.supplierCode,
      level: supplier.level,
      totalOrders: parseInt(stats.totalorders || 0, 10),
      completedOrders: parseInt(stats.completedorders || 0, 10),
      cancelledOrders: parseInt(stats.cancelledorders || 0, 10),
      rejectedOrders: parseInt(stats.rejectedorders || 0, 10),
      onTimeRate: supplier.onTimeRate,
      averageDeliveryDays: supplier.deliveryCycle,
      rating: supplier.rating,
      totalAmount: parseFloat(stats.totalamount || 0),
    };
  }

  async getLowStockItems(supplierId?: string): Promise<SupplierItem[]> {
    const where: any = { isActive: true };
    if (supplierId) {
      where.supplierId = supplierId;
    }

    const items = await this.itemRepository.find({
      where,
      relations: ['supplier'],
    });

    return items.filter((item) => item.isLowStock());
  }

  async findSuppliersForItem(itemId: string, quantity: number): Promise<SupplierItem[]> {
    const items = await this.itemRepository.find({
      where: {
        itemId,
        isActive: true,
      },
      relations: ['supplier'],
    });

    return items
      .filter((item) => item.canFulfill(quantity) && item.supplier.status === SupplierStatus.ACTIVE)
      .sort((a, b) => {
        if (a.supplier.level !== b.supplier.level) {
          const levelOrder = { PLATINUM: 4, GOLD: 3, SILVER: 2, NORMAL: 1 };
          return levelOrder[b.supplier.level] - levelOrder[a.supplier.level];
        }
        if (a.priority !== b.priority) {
          return b.priority - a.priority;
        }
        return a.supplierPrice - b.supplierPrice;
      });
  }
}
