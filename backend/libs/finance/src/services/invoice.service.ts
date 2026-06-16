import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { StateMachineFactory, PaginationResultDto, IPaginationResult } from '@giftbox/common';
import { Invoice } from '../entities/invoice.entity';
import { InvoiceStatus } from '../enums';
import { InvoiceType, financeConfig } from '../config/finance.config';
import {
  CreateInvoiceDto,
  UpdateInvoiceDto,
  InvoiceQueryDto,
  ApproveInvoiceDto,
  IssueInvoiceDto,
} from '../dto';
import { invoiceStateMachineConfig } from '../interfaces/state-machine-config.interface';

@Injectable()
export class InvoiceService {
  constructor(
    @InjectRepository(Invoice)
    private readonly invoiceRepository: Repository<Invoice>,
  ) {}

  private generateInvoiceNo(): string {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `${financeConfig.invoicePrefix}${year}${month}${random}`;
  }

  async createInvoice(dto: CreateInvoiceDto): Promise<Invoice> {
    const invoice = this.invoiceRepository.create(dto);
    invoice.invoiceNo = this.generateInvoiceNo();
    invoice.status = InvoiceStatus.DRAFT;
    invoice.taxRate = dto.taxRate || financeConfig.defaultTaxRate;

    if (dto.invoiceItems && dto.invoiceItems.length > 0) {
      invoice.invoiceItems = dto.invoiceItems.map((item) => {
        const amount = Math.round(item.quantity * item.unitPrice * 100) / 100;
        const taxRate = item.taxRate || invoice.taxRate;
        const taxAmount = Math.round(amount * taxRate * 100) / 100;
        return {
          ...item,
          amount,
          taxRate,
          taxAmount,
        };
      });
    }

    invoice.calculateAmounts();

    return this.invoiceRepository.save(invoice);
  }

  async getInvoiceById(id: string): Promise<Invoice> {
    const invoice = await this.invoiceRepository.findOne({
      where: { id },
      relations: ['costAllocations'],
    });
    if (!invoice) {
      throw new NotFoundException('发票不存在');
    }
    return invoice;
  }

  async getInvoiceByNo(invoiceNo: string): Promise<Invoice> {
    const invoice = await this.invoiceRepository.findOne({
      where: { invoiceNo },
      relations: ['costAllocations'],
    });
    if (!invoice) {
      throw new NotFoundException('发票不存在');
    }
    return invoice;
  }

  async queryInvoices(query: InvoiceQueryDto): Promise<IPaginationResult<Invoice>> {
    const where: any = {};

    if (query.invoiceNo) {
      where.invoiceNo = query.invoiceNo;
    }
    if (query.invoiceType) {
      where.invoiceType = query.invoiceType;
    }
    if (query.status) {
      where.status = query.status;
    }
    if (query.orderId) {
      where.orderId = query.orderId;
    }
    if (query.orderNo) {
      where.orderNo = query.orderNo;
    }
    if (query.invoiceTitle) {
      where.invoiceTitle = query.invoiceTitle;
    }
    if (query.taxpayerId) {
      where.taxpayerId = query.taxpayerId;
    }
    if (query.department) {
      where.department = query.department;
    }
    if (query.startDate && query.endDate) {
      where.createdAt = Between(new Date(query.startDate), new Date(query.endDate));
    }

    const [items, total] = await this.invoiceRepository.findAndCount({
      where,
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      order: { createdAt: 'DESC' },
    });

    return new PaginationResultDto(items, total, query.page, query.pageSize);
  }

  async updateInvoice(id: string, dto: UpdateInvoiceDto): Promise<Invoice> {
    const invoice = await this.getInvoiceById(id);

    if (dto.status) {
      const stateMachine = StateMachineFactory.create({
        ...invoiceStateMachineConfig,
        initialState: invoice.status,
      });
      if (!stateMachine.canTransition(dto.status)) {
        throw new BadRequestException(
          `无效的状态转换: ${invoice.status} -> ${dto.status}`,
        );
      }
    }

    if (dto.invoiceItems && dto.invoiceItems.length > 0) {
      invoice.invoiceItems = dto.invoiceItems.map((item) => {
        const amount = Math.round(item.quantity * item.unitPrice * 100) / 100;
        const taxRate = item.taxRate || invoice.taxRate;
        const taxAmount = Math.round(amount * taxRate * 100) / 100;
        return {
          ...item,
          amount,
          taxRate,
          taxAmount,
        };
      });
    }

    Object.assign(invoice, dto);
    invoice.calculateAmounts();

    return this.invoiceRepository.save(invoice);
  }

  async updateInvoiceStatus(id: string, status: InvoiceStatus): Promise<Invoice> {
    const invoice = await this.getInvoiceById(id);

    const stateMachine = StateMachineFactory.create({
      ...invoiceStateMachineConfig,
      initialState: invoice.status,
    });

    if (!stateMachine.canTransition(status)) {
      throw new BadRequestException(
        `无效的状态转换: ${invoice.status} -> ${status}`,
      );
    }

    invoice.status = stateMachine.transition(status);

    if (status === InvoiceStatus.ISSUED && !invoice.invoiceDate) {
      invoice.invoiceDate = new Date();
    }
    if (status === InvoiceStatus.PAID && !invoice.paymentDate) {
      invoice.paymentDate = new Date();
    }

    return this.invoiceRepository.save(invoice);
  }

  async submitForApproval(id: string): Promise<Invoice> {
    return this.updateInvoiceStatus(id, InvoiceStatus.PENDING_APPROVAL);
  }

  async approveInvoice(id: string, dto: ApproveInvoiceDto): Promise<Invoice> {
    const invoice = await this.getInvoiceById(id);

    if (invoice.status !== InvoiceStatus.PENDING_APPROVAL) {
      throw new BadRequestException('发票不在待审批状态');
    }

    const targetStatus = dto.approved ? InvoiceStatus.APPROVED : InvoiceStatus.REJECTED;
    const stateMachine = StateMachineFactory.create({
      ...invoiceStateMachineConfig,
      initialState: invoice.status,
    });

    if (!stateMachine.canTransition(targetStatus)) {
      throw new BadRequestException(
        `无效的状态转换: ${invoice.status} -> ${targetStatus}`,
      );
    }

    invoice.status = stateMachine.transition(targetStatus);
    invoice.approvalRemark = dto.remark;
    invoice.approvalDate = new Date();

    return this.invoiceRepository.save(invoice);
  }

  async issueInvoice(id: string, dto: IssueInvoiceDto): Promise<Invoice> {
    const invoice = await this.getInvoiceById(id);

    if (invoice.status !== InvoiceStatus.APPROVED) {
      throw new BadRequestException('发票未批准，无法开具');
    }

    const stateMachine = StateMachineFactory.create({
      ...invoiceStateMachineConfig,
      initialState: invoice.status,
    });

    if (!stateMachine.canTransition(InvoiceStatus.ISSUED)) {
      throw new BadRequestException(
        `无效的状态转换: ${invoice.status} -> ${InvoiceStatus.ISSUED}`,
      );
    }

    invoice.status = stateMachine.transition(InvoiceStatus.ISSUING);
    await this.invoiceRepository.save(invoice);

    invoice.status = stateMachine.transition(InvoiceStatus.ISSUED);
    invoice.invoiceNumber = dto.invoiceNumber;
    invoice.invoiceCode = dto.invoiceCode;
    invoice.invoiceDate = new Date();

    if (dto.remark) {
      invoice.remark = dto.remark;
    }

    return this.invoiceRepository.save(invoice);
  }

  async markAsPaid(id: string, paymentMethod: string, paymentVoucherNo?: string): Promise<Invoice> {
    const invoice = await this.getInvoiceById(id);

    if (invoice.status !== InvoiceStatus.ISSUED) {
      throw new BadRequestException('发票未开具，无法标记为已付款');
    }

    const stateMachine = StateMachineFactory.create({
      ...invoiceStateMachineConfig,
      initialState: invoice.status,
    });

    if (!stateMachine.canTransition(InvoiceStatus.PAID)) {
      throw new BadRequestException(
        `无效的状态转换: ${invoice.status} -> ${InvoiceStatus.PAID}`,
      );
    }

    invoice.status = stateMachine.transition(InvoiceStatus.PAID);
    invoice.paymentDate = new Date();
    invoice.paymentMethod = paymentMethod;
    invoice.paymentVoucherNo = paymentVoucherNo;

    return this.invoiceRepository.save(invoice);
  }

  async cancelInvoice(id: string, reason?: string): Promise<Invoice> {
    const invoice = await this.getInvoiceById(id);

    const stateMachine = StateMachineFactory.create({
      ...invoiceStateMachineConfig,
      initialState: invoice.status,
    });

    if (!stateMachine.canTransition(InvoiceStatus.CANCELLED)) {
      throw new BadRequestException(
        `无效的状态转换: ${invoice.status} -> ${InvoiceStatus.CANCELLED}`,
      );
    }

    invoice.status = stateMachine.transition(InvoiceStatus.CANCELLED);
    if (reason) {
      invoice.remark = reason;
    }

    return this.invoiceRepository.save(invoice);
  }

  async getInvoiceStatistics(startDate?: string, endDate?: string): Promise<any> {
    const where: any = {};
    if (startDate && endDate) {
      where.createdAt = Between(new Date(startDate), new Date(endDate));
    }

    const invoices = await this.invoiceRepository.find({ where });

    const result = {
      totalCount: invoices.length,
      totalAmount: 0,
      totalTaxAmount: 0,
      totalAmountExcludingTax: 0,
      statusCounts: {} as Record<InvoiceStatus, number>,
      typeCounts: {} as Record<InvoiceType, number>,
    };

    Object.values(InvoiceStatus).forEach((status) => {
      result.statusCounts[status] = 0;
    });
    Object.values(InvoiceType).forEach((type) => {
      result.typeCounts[type] = 0;
    });

    invoices.forEach((invoice) => {
      result.totalAmount += invoice.totalAmount;
      result.totalTaxAmount += invoice.taxAmount;
      result.totalAmountExcludingTax += invoice.amountExcludingTax;
      result.statusCounts[invoice.status]++;
      result.typeCounts[invoice.invoiceType]++;
    });

    result.totalAmount = Math.round(result.totalAmount * 100) / 100;
    result.totalTaxAmount = Math.round(result.totalTaxAmount * 100) / 100;
    result.totalAmountExcludingTax = Math.round(result.totalAmountExcludingTax * 100) / 100;

    return result;
  }
}
