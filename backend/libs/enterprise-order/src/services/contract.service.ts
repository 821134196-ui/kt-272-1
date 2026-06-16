import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Contract, ContractStatus } from '../entities/contract.entity';
import { EnterpriseOrder } from '../entities/enterprise-order.entity';
import { OrderItem } from '../entities/order-item.entity';

export interface GenerateQuotationParams {
  orderId: string;
  contractType?: string;
  discountRate?: number;
  paymentMethod?: string;
  validDays?: number;
}

export interface QuotationItem {
  itemId: string;
  itemName: string;
  description?: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
  discount?: number;
}

@Injectable()
export class ContractService {
  constructor(
    @InjectRepository(Contract)
    private readonly contractRepository: Repository<Contract>,
    @InjectRepository(EnterpriseOrder)
    private readonly orderRepository: Repository<EnterpriseOrder>,
    @InjectRepository(OrderItem)
    private readonly orderItemRepository: Repository<OrderItem>,
  ) {}

  async generateContract(params: GenerateQuotationParams): Promise<Contract> {
    const { orderId, contractType, discountRate = 0, paymentMethod, validDays = 30 } = params;

    const order = await this.orderRepository.findOne({
      where: { id: orderId },
      relations: ['items'],
    });

    if (!order) {
      throw new NotFoundException('订单不存在');
    }

    const existingContract = await this.contractRepository.findOne({
      where: { orderId, status: ContractStatus.DRAFT },
    });

    if (existingContract) {
      return existingContract;
    }

    const quotationItems = await this.generateQuotationItems(orderId);
    const quotedAmount = quotationItems.reduce((sum, item) => sum + item.subtotal, 0);
    const discountAmount = quotedAmount * (discountRate / 100);
    const finalAmount = quotedAmount - discountAmount;

    const contractNo = this.generateContractNo();
    const validUntil = new Date();
    validUntil.setDate(validUntil.getDate() + validDays);

    const contract = this.contractRepository.create({
      orderId,
      contractNo,
      contractName: `${order.orderName}-合同报价单`,
      status: ContractStatus.DRAFT,
      contractType: contractType || 'STANDARD',
      quotedAmount,
      discountAmount,
      finalAmount,
      paymentMethod: paymentMethod || 'BANK_TRANSFER',
      paymentTerms: '合同签署后支付30%预付款，发货前支付剩余70%',
      validUntil,
      quotationItems,
      enterpriseId: order.enterpriseId,
      tenantId: order.tenantId,
    });

    return this.contractRepository.save(contract);
  }

  private async generateQuotationItems(orderId: string): Promise<QuotationItem[]> {
    const items = await this.orderItemRepository.find({
      where: { orderId },
    });

    const itemMap = new Map<string, QuotationItem>();

    items.forEach((item) => {
      const templateId = item.templateId || 'default';
      const existing = itemMap.get(templateId);

      if (existing) {
        existing.quantity += item.quantity;
        existing.subtotal += item.subtotal;
      } else {
        itemMap.set(templateId, {
          itemId: templateId,
          itemName: item.templateName || '定制礼盒',
          description: `包含 ${item.itemIds?.length || 0} 件商品`,
          unitPrice: item.unitPrice,
          quantity: item.quantity,
          subtotal: item.subtotal,
        });
      }
    });

    return Array.from(itemMap.values());
  }

  async getContractById(contractId: string): Promise<Contract> {
    const contract = await this.contractRepository.findOne({
      where: { id: contractId },
      relations: ['order'],
    });

    if (!contract) {
      throw new NotFoundException('合同不存在');
    }

    return contract;
  }

  async getContractsByOrderId(orderId: string): Promise<Contract[]> {
    return this.contractRepository.find({
      where: { orderId },
      order: { createdAt: 'DESC' },
    });
  }

  async updateContractStatus(
    contractId: string,
    status: ContractStatus,
    remark?: string,
  ): Promise<Contract> {
    const contract = await this.getContractById(contractId);

    if (status === ContractStatus.SIGNED && contract.status !== ContractStatus.PENDING_SIGNATURE) {
      throw new BadRequestException('只有待签署的合同才能签署');
    }

    contract.status = status;

    if (status === ContractStatus.SIGNED) {
      contract.signedDate = new Date();
      contract.effectiveDate = new Date();
    }

    if (remark) {
      contract.remark = remark;
    }

    return this.contractRepository.save(contract);
  }

  async submitForSignature(contractId: string): Promise<Contract> {
    return this.updateContractStatus(contractId, ContractStatus.PENDING_SIGNATURE, '提交签署');
  }

  async signContract(contractId: string): Promise<Contract> {
    return this.updateContractStatus(contractId, ContractStatus.SIGNED, '合同已签署');
  }

  async rejectContract(contractId: string, reason: string): Promise<Contract> {
    return this.updateContractStatus(contractId, ContractStatus.REJECTED, `驳回原因: ${reason}`);
  }

  async cancelContract(contractId: string, reason: string): Promise<Contract> {
    return this.updateContractStatus(contractId, ContractStatus.CANCELLED, `取消原因: ${reason}`);
  }

  private generateContractNo(): string {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `CT-${year}${month}${day}-${random}`;
  }

  async calculateOrderAmount(orderId: string): Promise<{
    quotedAmount: number;
    discountAmount: number;
    finalAmount: number;
    itemCount: number;
  }> {
    const items = await this.orderItemRepository.find({
      where: { orderId },
    });

    const quotedAmount = items.reduce((sum, item) => sum + item.subtotal, 0);
    const discountAmount = 0;
    const finalAmount = quotedAmount - discountAmount;

    return {
      quotedAmount,
      discountAmount,
      finalAmount,
      itemCount: items.length,
    };
  }
}
