import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, Raw } from 'typeorm';
import { StateMachineFactory, PaginationResultDto, IPaginationResult } from '@giftbox/common';
import { CostAllocation } from '../entities/cost-allocation.entity';
import { Invoice } from '../entities/invoice.entity';
import { CostAllocationStatus } from '../enums';
import { CostAllocationMethod, Department, departmentNames, financeConfig } from '../config/finance.config';
import {
  CreateCostAllocationDto,
  UpdateCostAllocationDto,
  CostAllocationQueryDto,
  CalculateAllocationDto,
  ApproveInvoiceDto,
} from '../dto';
import {
  costAllocationStateMachineConfig,
} from '../interfaces/state-machine-config.interface';
import { ICostAllocationResult, IDepartmentCostSummary, IAllocationValidationResult } from '../interfaces';

@Injectable()
export class CostAllocationService {
  constructor(
    @InjectRepository(CostAllocation)
    private readonly allocationRepository: Repository<CostAllocation>,
    @InjectRepository(Invoice)
    private readonly invoiceRepository: Repository<Invoice>,
  ) {}

  private generateAllocationNo(): string {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `${financeConfig.allocationPrefix}${year}${month}${random}`;
  }

  async createCostAllocation(dto: CreateCostAllocationDto): Promise<CostAllocation> {
    const allocation = this.allocationRepository.create(dto);
    allocation.allocationNo = this.generateAllocationNo();
    allocation.status = CostAllocationStatus.DRAFT;

    allocation.departmentAllocations = dto.departmentAllocations.map((dept) => ({
      ...dept,
      allocatedAmount: 0,
      allocatedPercent: 0,
    }));

    if (dto.invoiceId) {
      const invoice = await this.invoiceRepository.findOne({
        where: { id: dto.invoiceId },
      });
      if (!invoice) {
        throw new NotFoundException('关联发票不存在');
      }
      allocation.totalAmount = invoice.totalAmount;
    }

    allocation.calculateAllocation(
      undefined,
      undefined,
      financeConfig.costAllocationPrecision,
    );

    return this.allocationRepository.save(allocation);
  }

  async getCostAllocationById(id: string): Promise<CostAllocation> {
    const allocation = await this.allocationRepository.findOne({
      where: { id },
      relations: ['invoice'],
    });
    if (!allocation) {
      throw new NotFoundException('成本分摊记录不存在');
    }
    return allocation;
  }

  async getCostAllocationByNo(allocationNo: string): Promise<CostAllocation> {
    const allocation = await this.allocationRepository.findOne({
      where: { allocationNo },
      relations: ['invoice'],
    });
    if (!allocation) {
      throw new NotFoundException('成本分摊记录不存在');
    }
    return allocation;
  }

  async queryCostAllocations(
    query: CostAllocationQueryDto,
  ): Promise<IPaginationResult<CostAllocation>> {
    const where: any = {};

    if (query.allocationNo) {
      where.allocationNo = query.allocationNo;
    }
    if (query.status) {
      where.status = query.status;
    }
    if (query.allocationMethod) {
      where.allocationMethod = query.allocationMethod;
    }
    if (query.invoiceId) {
      where.invoiceId = query.invoiceId;
    }
    if (query.allocationName) {
      where.allocationName = query.allocationName;
    }
    if (query.allocationPeriod) {
      where.allocationPeriod = query.allocationPeriod;
    }
    if (query.department) {
      where.departmentAllocations = Raw(
        (alias) => `${alias} @> '[{"department": "${query.department}"}]'::jsonb`,
      );
    }
    if (query.startDate && query.endDate) {
      where.createdAt = Between(new Date(query.startDate), new Date(query.endDate));
    }

    const [items, total] = await this.allocationRepository.findAndCount({
      where,
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      order: { createdAt: 'DESC' },
    });

    return new PaginationResultDto(items, total, query.page, query.pageSize);
  }

  async updateCostAllocation(
    id: string,
    dto: UpdateCostAllocationDto,
  ): Promise<CostAllocation> {
    const allocation = await this.getCostAllocationById(id);

    if (dto.status) {
      const stateMachine = StateMachineFactory.create({
        ...costAllocationStateMachineConfig,
        initialState: allocation.status,
      });
      if (!stateMachine.canTransition(dto.status)) {
        throw new BadRequestException(
          `无效的状态转换: ${allocation.status} -> ${dto.status}`,
        );
      }
    }

    Object.assign(allocation, dto);

    if (dto.departmentAllocations) {
      allocation.departmentAllocations = dto.departmentAllocations.map((dept) => ({
        ...dept,
        allocatedAmount: 0,
        allocatedPercent: 0,
      }));
    }

    allocation.calculateAllocation(
      undefined,
      undefined,
      financeConfig.costAllocationPrecision,
    );

    return this.allocationRepository.save(allocation);
  }

  async calculateAllocation(
    id: string,
    dto: CalculateAllocationDto,
  ): Promise<ICostAllocationResult> {
    const allocation = await this.getCostAllocationById(id);

    allocation.calculateAllocation(
      dto.departmentHeadcounts,
      dto.customRatios,
      dto.precision || financeConfig.costAllocationPrecision,
    );

    const isValid = allocation.validateAllocation();

    await this.allocationRepository.save(allocation);

    return {
      allocationId: allocation.id,
      allocationNo: allocation.allocationNo,
      allocationName: allocation.allocationName,
      allocationMethod: allocation.allocationMethod,
      totalAmount: allocation.totalAmount,
      totalHeadcount: allocation.totalHeadcount,
      departmentAllocations: allocation.departmentAllocations,
      isValid,
    };
  }

  async validateAllocation(id: string): Promise<IAllocationValidationResult> {
    const allocation = await this.getCostAllocationById(id);
    const result: IAllocationValidationResult = {
      valid: true,
      errors: [],
      warnings: [],
    };

    if (!allocation.departmentAllocations || allocation.departmentAllocations.length === 0) {
      result.valid = false;
      result.errors.push('未配置部门分摊明细');
    }

    const totalPercent = allocation.departmentAllocations.reduce(
      (sum, dept) => sum + dept.allocatedPercent,
      0,
    );
    if (Math.abs(totalPercent - 100) > 0.01) {
      result.valid = false;
      result.errors.push(`分摊比例总和不等于100%，当前为: ${totalPercent.toFixed(2)}%`);
    }

    const totalAmount = allocation.departmentAllocations.reduce(
      (sum, dept) => sum + dept.allocatedAmount,
      0,
    );
    if (Math.abs(totalAmount - allocation.totalAmount) > 0.01) {
      result.valid = false;
      result.errors.push(
        `分摊金额总和不等于总金额，差异: ${(totalAmount - allocation.totalAmount).toFixed(2)}`,
      );
    }

    if (
      allocation.allocationMethod === CostAllocationMethod.BY_HEADCOUNT &&
      (!allocation.totalHeadcount || allocation.totalHeadcount <= 0)
    ) {
      result.warnings.push('按人头分摊时未设置有效的人头总数');
    }

    if (allocation.allocationMethod === CostAllocationMethod.BY_RATIO) {
      const hasInvalidRatio = allocation.departmentAllocations.some(
        (dept) => dept.ratio === undefined || dept.ratio < 0,
      );
      if (hasInvalidRatio) {
        result.errors.push('按比例分摊时存在无效的分摊比例');
        result.valid = false;
      }
    }

    if (allocation.allocationMethod === CostAllocationMethod.CUSTOM) {
      const hasInvalidRatio = allocation.departmentAllocations.some(
        (dept) => dept.customRatio === undefined || dept.customRatio < 0,
      );
      if (hasInvalidRatio) {
        result.errors.push('自定义分摊时存在无效的分摊比例');
        result.valid = false;
      }
    }

    return result;
  }

  async submitForApproval(id: string): Promise<CostAllocation> {
    const allocation = await this.getCostAllocationById(id);

    const validation = await this.validateAllocation(id);
    if (!validation.valid) {
      throw new BadRequestException(`分摊验证失败: ${validation.errors.join('; ')}`);
    }

    const stateMachine = StateMachineFactory.create({
      ...costAllocationStateMachineConfig,
      initialState: allocation.status,
    });

    if (!stateMachine.canTransition(CostAllocationStatus.PENDING_APPROVAL)) {
      throw new BadRequestException(
        `无效的状态转换: ${allocation.status} -> ${CostAllocationStatus.PENDING_APPROVAL}`,
      );
    }

    allocation.status = stateMachine.transition(CostAllocationStatus.PENDING_APPROVAL);

    return this.allocationRepository.save(allocation);
  }

  async approveAllocation(
    id: string,
    dto: ApproveInvoiceDto,
  ): Promise<CostAllocation> {
    const allocation = await this.getCostAllocationById(id);

    if (allocation.status !== CostAllocationStatus.PENDING_APPROVAL) {
      throw new BadRequestException('分摊记录不在待审批状态');
    }

    const targetStatus = dto.approved
      ? CostAllocationStatus.APPROVED
      : CostAllocationStatus.REJECTED;

    const stateMachine = StateMachineFactory.create({
      ...costAllocationStateMachineConfig,
      initialState: allocation.status,
    });

    if (!stateMachine.canTransition(targetStatus)) {
      throw new BadRequestException(
        `无效的状态转换: ${allocation.status} -> ${targetStatus}`,
      );
    }

    allocation.status = stateMachine.transition(targetStatus);
    allocation.approvalRemark = dto.remark;
    allocation.approvalDate = new Date();

    return this.allocationRepository.save(allocation);
  }

  async executeAllocation(
    id: string,
    executorId: string,
  ): Promise<CostAllocation> {
    const allocation = await this.getCostAllocationById(id);

    if (allocation.status !== CostAllocationStatus.APPROVED) {
      throw new BadRequestException('分摊记录未批准，无法执行');
    }

    const stateMachine = StateMachineFactory.create({
      ...costAllocationStateMachineConfig,
      initialState: allocation.status,
    });

    if (!stateMachine.canTransition(CostAllocationStatus.EXECUTED)) {
      throw new BadRequestException(
        `无效的状态转换: ${allocation.status} -> ${CostAllocationStatus.EXECUTED}`,
      );
    }

    allocation.status = stateMachine.transition(CostAllocationStatus.EXECUTED);
    allocation.executorId = executorId;
    allocation.executedDate = new Date();

    return this.allocationRepository.save(allocation);
  }

  async cancelAllocation(id: string, reason?: string): Promise<CostAllocation> {
    const allocation = await this.getCostAllocationById(id);

    const stateMachine = StateMachineFactory.create({
      ...costAllocationStateMachineConfig,
      initialState: allocation.status,
    });

    if (!stateMachine.canTransition(CostAllocationStatus.CANCELLED)) {
      throw new BadRequestException(
        `无效的状态转换: ${allocation.status} -> ${CostAllocationStatus.CANCELLED}`,
      );
    }

    allocation.status = stateMachine.transition(CostAllocationStatus.CANCELLED);
    if (reason) {
      allocation.remark = reason;
    }

    return this.allocationRepository.save(allocation);
  }

  async getDepartmentCostSummary(
    period?: string,
    startDate?: string,
    endDate?: string,
  ): Promise<IDepartmentCostSummary[]> {
    const where: any = {
      status: CostAllocationStatus.EXECUTED,
    };

    if (period) {
      where.allocationPeriod = period;
    }
    if (startDate && endDate) {
      where.executedDate = Between(new Date(startDate), new Date(endDate));
    }

    const allocations = await this.allocationRepository.find({ where });

    const summaryMap = new Map<Department, IDepartmentCostSummary>();

    Object.values(Department).forEach((dept) => {
      summaryMap.set(dept, {
        department: dept,
        departmentName: departmentNames[dept],
        totalAllocatedAmount: 0,
        allocationCount: 0,
        period,
      });
    });

    allocations.forEach((allocation) => {
      allocation.departmentAllocations.forEach((deptAlloc) => {
        const summary = summaryMap.get(deptAlloc.department);
        if (summary) {
          summary.totalAllocatedAmount += deptAlloc.allocatedAmount;
          summary.allocationCount++;
        }
      });
    });

    const result = Array.from(summaryMap.values()).map((item) => ({
      ...item,
      totalAllocatedAmount: Math.round(item.totalAllocatedAmount * 100) / 100,
    }));

    return result;
  }

  async getPreviewAllocation(
    dto: CreateCostAllocationDto,
    calculateDto: CalculateAllocationDto,
  ): Promise<ICostAllocationResult> {
    const allocation = this.allocationRepository.create(dto);
    allocation.allocationNo = this.generateAllocationNo();
    allocation.status = CostAllocationStatus.DRAFT;

    allocation.departmentAllocations = dto.departmentAllocations.map((dept) => ({
      ...dept,
      allocatedAmount: 0,
      allocatedPercent: 0,
    }));

    allocation.calculateAllocation(
      calculateDto.departmentHeadcounts,
      calculateDto.customRatios,
      calculateDto.precision || financeConfig.costAllocationPrecision,
    );

    const isValid = allocation.validateAllocation();

    return {
      allocationId: 'preview',
      allocationNo: allocation.allocationNo,
      allocationName: allocation.allocationName,
      allocationMethod: allocation.allocationMethod,
      totalAmount: allocation.totalAmount,
      totalHeadcount: allocation.totalHeadcount,
      departmentAllocations: allocation.departmentAllocations,
      isValid,
    };
  }
}
