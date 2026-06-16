import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EnterpriseOrder } from '../entities/enterprise-order.entity';

export interface BudgetValidationResult {
  isValid: boolean;
  totalAmount: number;
  remainingBudget: number;
  usedBudget: number;
  message?: string;
}

export interface EnterpriseBudget {
  enterpriseId: string;
  totalBudget: number;
  usedBudget: number;
  remainingBudget: number;
  period: string;
}

@Injectable()
export class BudgetValidatorService {
  private readonly enterpriseBudgets: Map<string, EnterpriseBudget> = new Map();

  constructor(
    @InjectRepository(EnterpriseOrder)
    private readonly orderRepository: Repository<EnterpriseOrder>,
  ) {
    this.initializeMockBudgets();
  }

  private initializeMockBudgets(): void {
    const mockBudgets: EnterpriseBudget[] = [
      {
        enterpriseId: 'default-enterprise-id',
        totalBudget: 1000000,
        usedBudget: 0,
        remainingBudget: 1000000,
        period: '2024',
      },
    ];
    mockBudgets.forEach((budget) => {
      this.enterpriseBudgets.set(budget.enterpriseId, budget);
    });
  }

  async validateBudget(
    enterpriseId: string,
    orderAmount: number,
    excludeOrderId?: string,
  ): Promise<BudgetValidationResult> {
    if (orderAmount <= 0) {
      throw new BadRequestException('订单金额必须大于0');
    }

    const budget = await this.getEnterpriseBudget(enterpriseId);
    const existingUsedAmount = await this.calculateUsedBudget(enterpriseId, excludeOrderId);

    const totalUsed = existingUsedAmount + orderAmount;
    const remaining = budget.totalBudget - totalUsed;

    if (totalUsed > budget.totalBudget) {
      return {
        isValid: false,
        totalAmount: orderAmount,
        remainingBudget: budget.remainingBudget,
        usedBudget: existingUsedAmount,
        message: `预算不足。订单金额: ¥${orderAmount.toFixed(2)}, 剩余预算: ¥${budget.remainingBudget.toFixed(2)}, 差额: ¥${(totalUsed - budget.totalBudget).toFixed(2)}`,
      };
    }

    return {
      isValid: true,
      totalAmount: orderAmount,
      remainingBudget: remaining,
      usedBudget: totalUsed,
      message: `预算校验通过。剩余预算: ¥${remaining.toFixed(2)}`,
    };
  }

  async getEnterpriseBudget(enterpriseId: string): Promise<EnterpriseBudget> {
    let budget = this.enterpriseBudgets.get(enterpriseId);

    if (!budget) {
      budget = {
        enterpriseId,
        totalBudget: 500000,
        usedBudget: 0,
        remainingBudget: 500000,
        period: '2024',
      };
      this.enterpriseBudgets.set(enterpriseId, budget);
    }

    const usedAmount = await this.calculateUsedBudget(enterpriseId);
    budget.usedBudget = usedAmount;
    budget.remainingBudget = budget.totalBudget - usedAmount;

    return budget;
  }

  private async calculateUsedBudget(
    enterpriseId: string,
    excludeOrderId?: string,
  ): Promise<number> {
    const queryBuilder = this.orderRepository
      .createQueryBuilder('order')
      .select('COALESCE(SUM(order.total_amount), 0)', 'total')
      .where('order.enterprise_id = :enterpriseId', { enterpriseId })
      .andWhere('order.status NOT IN (:...excludedStatuses)', {
        excludedStatuses: ['DRAFT', 'REJECTED', 'CANCELLED'],
      });

    if (excludeOrderId) {
      queryBuilder.andWhere('order.id != :excludeOrderId', { excludeOrderId });
    }

    const result = await queryBuilder.getRawOne();
    return parseFloat(result.total) || 0;
  }

  async updateUsedBudget(enterpriseId: string, orderId: string): Promise<void> {
    const order = await this.orderRepository.findOne({
      where: { id: orderId, enterpriseId },
    });

    if (!order) {
      throw new BadRequestException('订单不存在');
    }

    const budget = await this.getEnterpriseBudget(enterpriseId);
    budget.usedBudget = await this.calculateUsedBudget(enterpriseId);
    budget.remainingBudget = budget.totalBudget - budget.usedBudget;
  }

  async releaseBudget(enterpriseId: string, orderId: string): Promise<void> {
    const budget = await this.getEnterpriseBudget(enterpriseId);
    budget.usedBudget = await this.calculateUsedBudget(enterpriseId, orderId);
    budget.remainingBudget = budget.totalBudget - budget.usedBudget;
  }

  canCreateOrder(budget: EnterpriseBudget, orderAmount: number): boolean {
    return budget.remainingBudget >= orderAmount;
  }
}
