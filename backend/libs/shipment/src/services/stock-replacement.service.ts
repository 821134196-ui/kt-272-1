import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { StateMachineFactory, PaginationResultDto, IPaginationParams, IPaginationResult } from '@giftbox/common';
import { StockReplacement } from '../entities/stock-replacement.entity';
import { Shipment } from '../entities/shipment.entity';
import { StockReplacementStatus } from '../enums';
import { CreateReplacementDto, ApproveReplacementDto, ShipmentQueryDto } from '../dto';
import { IReplacementRecommendationResult, IReplacementSuggestion, IReplacementApprovalData } from '../interfaces';
import { stockReplacementStateMachineConfig } from '../interfaces/state-machine-config.interface';
import { shipmentConfig } from '../config/shipment.config';

@Injectable()
export class StockReplacementService {
  constructor(
    @InjectRepository(StockReplacement)
    private readonly replacementRepository: Repository<StockReplacement>,
    @InjectRepository(Shipment)
    private readonly shipmentRepository: Repository<Shipment>,
  ) {}

  async createReplacement(dto: CreateReplacementDto): Promise<StockReplacement> {
    const shipment = await this.shipmentRepository.findOne({
      where: { id: dto.shipmentId },
    });
    if (!shipment) {
      throw new NotFoundException('发货单不存在');
    }

    let suggestedReplacements = dto.suggestedReplacements;
    if (!suggestedReplacements || suggestedReplacements.length === 0) {
      const recommendation = await this.getReplacementRecommendations(
        dto.originalItemId,
        dto.originalSku,
      );
      suggestedReplacements = recommendation.suggestions.map((s) => ({
        itemId: s.itemId,
        itemName: s.itemName,
        sku: s.sku,
        price: s.price,
        matchScore: s.matchScore,
        inStock: s.inStock,
      }));
    }

    const approvalRequired = dto.approvalRequired !== undefined
      ? dto.approvalRequired
      : shipmentConfig.replacementApprovalRequired;

    const replacement = this.replacementRepository.create({
      ...dto,
      suggestedReplacements,
      approvalRequired,
      status: approvalRequired ? StockReplacementStatus.PENDING : StockReplacementStatus.APPROVED,
    });

    const saved = await this.replacementRepository.save(replacement);

    if (!approvalRequired) {
      await this.completeReplacement(saved.id);
    }

    return saved;
  }

  async getReplacementById(id: string): Promise<StockReplacement> {
    const replacement = await this.replacementRepository.findOne({
      where: { id },
      relations: ['shipment'],
    });
    if (!replacement) {
      throw new NotFoundException('缺货替换记录不存在');
    }
    return replacement;
  }

  async getReplacementsByShipmentId(shipmentId: string): Promise<StockReplacement[]> {
    return this.replacementRepository.find({
      where: { shipmentId },
      order: { createdAt: 'DESC' },
    });
  }

  async getReplacementsByOrderId(orderId: string): Promise<StockReplacement[]> {
    return this.replacementRepository.find({
      where: { orderId },
      order: { createdAt: 'DESC' },
    });
  }

  async queryReplacements(query: ShipmentQueryDto): Promise<IPaginationResult<StockReplacement>> {
    const where: any = {};

    if (query.orderId) {
      where.orderId = query.orderId;
    }

    const [items, total] = await this.replacementRepository.findAndCount({
      where,
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      order: { createdAt: 'DESC' },
    });

    return new PaginationResultDto(items, total, query.page, query.pageSize);
  }

  async getReplacementRecommendations(
    itemId: string,
    sku: string,
  ): Promise<IReplacementRecommendationResult> {
    const mockSuggestions: IReplacementSuggestion[] = [
      {
        itemId: 'replacement-1',
        itemName: '精选进口坚果礼盒',
        sku: 'SKU-REP-001',
        price: 128,
        matchScore: 95,
        inStock: true,
        stockQuantity: 100,
        category: '食品礼盒',
      },
      {
        itemId: 'replacement-2',
        itemName: '高级茶品礼盒',
        sku: 'SKU-REP-002',
        price: 158,
        matchScore: 85,
        inStock: true,
        stockQuantity: 50,
        category: '茶品礼盒',
      },
      {
        itemId: 'replacement-3',
        itemName: '精品糖果礼盒',
        sku: 'SKU-REP-003',
        price: 98,
        matchScore: 75,
        inStock: false,
        stockQuantity: 0,
        category: '食品礼盒',
      },
    ];

    const availableSuggestions = mockSuggestions.filter((s) => s.inStock);
    const bestMatch = availableSuggestions.length > 0
      ? availableSuggestions.reduce((best, current) =>
          current.matchScore > best.matchScore ? current : best,
        )
      : undefined;

    return {
      originalItemId: itemId,
      originalItemName: '原商品名称',
      originalSku: sku,
      suggestions: availableSuggestions,
      bestMatch,
    };
  }

  async approveReplacement(id: string, dto: ApproveReplacementDto): Promise<StockReplacement> {
    const replacement = await this.getReplacementById(id);

    if (replacement.status !== StockReplacementStatus.PENDING) {
      throw new BadRequestException('该替换申请已处理，无法重复审批');
    }

    const stateMachine = StateMachineFactory.create({
      ...stockReplacementStateMachineConfig,
      initialState: replacement.status,
    });

    if (!stateMachine.canTransition(dto.status)) {
      throw new BadRequestException(
        `无效的状态转换: ${replacement.status} -> ${dto.status}`,
      );
    }

    if (dto.status === StockReplacementStatus.APPROVED) {
      if (!dto.selectedReplacementId) {
        throw new BadRequestException('审批通过时必须选择替换商品');
      }

      const suggestion = replacement.suggestedReplacements?.find(
        (s) => s.itemId === dto.selectedReplacementId,
      );
      if (!suggestion) {
        throw new BadRequestException('选择的替换商品不在推荐列表中');
      }

      replacement.selectedReplacementId = dto.selectedReplacementId;
      replacement.selectedReplacementName = dto.selectedReplacementName || suggestion.itemName;
      replacement.selectedSku = dto.selectedSku || suggestion.sku;
      replacement.replacementQuantity = dto.replacementQuantity || replacement.originalQuantity;
      replacement.approvalRemark = dto.approvalRemark;
    } else {
      if (!dto.rejectReason) {
        throw new BadRequestException('拒绝时必须填写拒绝原因');
      }
      replacement.rejectReason = dto.rejectReason;
    }

    replacement.status = stateMachine.transition(dto.status);
    replacement.approvedBy = dto.approvedBy;
    replacement.approvedAt = new Date();

    const saved = await this.replacementRepository.save(replacement);

    if (dto.status === StockReplacementStatus.APPROVED) {
      await this.completeReplacement(saved.id);
    }

    return saved;
  }

  async completeReplacement(id: string): Promise<StockReplacement> {
    const replacement = await this.getReplacementById(id);

    if (replacement.status !== StockReplacementStatus.APPROVED) {
      throw new BadRequestException('只有审批通过的替换申请才能标记为完成');
    }

    const stateMachine = StateMachineFactory.create({
      ...stockReplacementStateMachineConfig,
      initialState: replacement.status,
    });

    replacement.status = stateMachine.transition(StockReplacementStatus.COMPLETED);
    replacement.completedAt = new Date();

    return this.replacementRepository.save(replacement);
  }

  async cancelReplacement(id: string): Promise<StockReplacement> {
    const replacement = await this.getReplacementById(id);

    if (
      replacement.status !== StockReplacementStatus.PENDING &&
      replacement.status !== StockReplacementStatus.APPROVED
    ) {
      throw new BadRequestException('该替换申请已处理，无法取消');
    }

    const stateMachine = StateMachineFactory.create({
      ...stockReplacementStateMachineConfig,
      initialState: replacement.status,
    });

    if (!stateMachine.canTransition(StockReplacementStatus.CANCELLED)) {
      throw new BadRequestException(
        `无效的状态转换: ${replacement.status} -> ${StockReplacementStatus.CANCELLED}`,
      );
    }

    replacement.status = stateMachine.transition(StockReplacementStatus.CANCELLED);

    return this.replacementRepository.save(replacement);
  }

  async getApprovalData(id: string): Promise<IReplacementApprovalData> {
    const replacement = await this.getReplacementById(id);

    return {
      replacementId: replacement.id,
      shipmentId: replacement.shipmentId,
      orderId: replacement.orderId,
      originalItem: {
        id: replacement.originalItemId,
        name: replacement.originalItemName,
        sku: replacement.originalSku,
        quantity: replacement.originalQuantity,
      },
      suggestedReplacements: replacement.suggestedReplacements?.map((s) => ({
        itemId: s.itemId,
        itemName: s.itemName,
        sku: s.sku,
        price: s.price,
        matchScore: s.matchScore,
        inStock: s.inStock,
        stockQuantity: 0,
      })) || [],
      selectedReplacement: replacement.selectedReplacementId
        ? {
            id: replacement.selectedReplacementId,
            name: replacement.selectedReplacementName || '',
            sku: replacement.selectedSku || '',
            quantity: replacement.replacementQuantity,
          }
        : undefined,
      approvalRequired: replacement.approvalRequired,
      status: replacement.status,
      createdAt: replacement.createdAt,
    };
  }

  async getPendingApprovals(): Promise<StockReplacement[]> {
    return this.replacementRepository.find({
      where: { status: StockReplacementStatus.PENDING, approvalRequired: true },
      order: { createdAt: 'ASC' },
      relations: ['shipment'],
    });
  }
}
