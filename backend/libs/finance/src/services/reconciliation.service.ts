import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { StateMachineFactory, PaginationResultDto, IPaginationResult } from '@giftbox/common';
import { Reconciliation } from '../entities/reconciliation.entity';
import { ReconciliationStatus, PaymentMethod } from '../enums';
import { financeConfig } from '../config/finance.config';
import {
  CreateReconciliationDto,
  UpdateReconciliationDto,
  ReconciliationQueryDto,
} from '../dto';
import {
  reconciliationStateMachineConfig,
} from '../interfaces/state-machine-config.interface';
import { IReconciliationSummary, IDifferenceResolution } from '../interfaces';

@Injectable()
export class ReconciliationService {
  constructor(
    @InjectRepository(Reconciliation)
    private readonly reconciliationRepository: Repository<Reconciliation>,
  ) {}

  private generateReconciliationNo(): string {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `${financeConfig.reconciliationPrefix}${year}${month}${random}`;
  }

  private calculateMatchScore(
    systemRecord: any,
    statementRecord: any,
  ): number {
    let score = 0;

    const amountDiff = Math.abs(systemRecord.amount - statementRecord.amount);
    if (amountDiff < 0.01) {
      score += 50;
    } else if (amountDiff < 1) {
      score += 30;
    } else if (amountDiff < 10) {
      score += 10;
    }

    const sysDate = new Date(systemRecord.date);
    const stmtDate = new Date(statementRecord.date);
    const dayDiff = Math.abs(
      (sysDate.getTime() - stmtDate.getTime()) / (1000 * 60 * 60 * 24),
    );
    if (dayDiff === 0) {
      score += 30;
    } else if (dayDiff <= 1) {
      score += 20;
    } else if (dayDiff <= 3) {
      score += 10;
    }

    if (systemRecord.transactionNo && statementRecord.transactionNo) {
      if (systemRecord.transactionNo === statementRecord.transactionNo) {
        score += 20;
      }
    }

    return score;
  }

  private matchRecords(
    systemRecords: any[],
    statementRecords: any[],
  ): { matched: any[]; unmatchedSystem: any[]; unmatchedStatement: any[] } {
    const matched: any[] = [];
    const unmatchedSystem = [...systemRecords];
    const unmatchedStatement = [...statementRecords];

    for (let i = unmatchedSystem.length - 1; i >= 0; i--) {
      const sysRecord = unmatchedSystem[i];
      let bestMatch: { index: number; score: number } | null = null;

      for (let j = 0; j < unmatchedStatement.length; j++) {
        const stmtRecord = unmatchedStatement[j];
        if (stmtRecord.matched) continue;

        const score = this.calculateMatchScore(sysRecord, stmtRecord);
        if (score >= 60 && (!bestMatch || score > bestMatch.score)) {
          bestMatch = { index: j, score };
        }
      }

      if (bestMatch) {
        const stmtRecord = unmatchedStatement[bestMatch.index];
        sysRecord.matched = true;
        sysRecord.matchedRecordId = stmtRecord.transactionNo || `stmt_${bestMatch.index}`;
        stmtRecord.matched = true;
        stmtRecord.matchedRecordId = sysRecord.orderNo || sysRecord.invoiceNo || `sys_${i}`;
        matched.push({
          systemRecord: sysRecord,
          statementRecord: stmtRecord,
          matchScore: bestMatch.score,
        });
        unmatchedSystem.splice(i, 1);
        unmatchedStatement.splice(bestMatch.index, 1);
      }
    }

    return { matched, unmatchedSystem, unmatchedStatement };
  }

  async createReconciliation(dto: CreateReconciliationDto): Promise<Reconciliation> {
    const reconciliation = this.reconciliationRepository.create(dto);
    reconciliation.reconciliationNo = this.generateReconciliationNo();
    reconciliation.status = ReconciliationStatus.PENDING;

    if (dto.statementDetails && dto.statementDetails.length > 0) {
      reconciliation.statementRecordCount = dto.statementDetails.length;
      reconciliation.statementAmount = dto.statementDetails.reduce(
        (sum, item) => sum + item.amount,
        0,
      );
      reconciliation.statementAmount = Math.round(reconciliation.statementAmount * 100) / 100;
    }

    reconciliation.calculateSummary();

    if (financeConfig.reconciliationAutoMatch) {
      await this.performMatching(reconciliation);
    }

    return this.reconciliationRepository.save(reconciliation);
  }

  async getReconciliationById(id: string): Promise<Reconciliation> {
    const reconciliation = await this.reconciliationRepository.findOne({
      where: { id },
    });
    if (!reconciliation) {
      throw new NotFoundException('对账记录不存在');
    }
    return reconciliation;
  }

  async getReconciliationByNo(reconciliationNo: string): Promise<Reconciliation> {
    const reconciliation = await this.reconciliationRepository.findOne({
      where: { reconciliationNo },
    });
    if (!reconciliation) {
      throw new NotFoundException('对账记录不存在');
    }
    return reconciliation;
  }

  async queryReconciliations(
    query: ReconciliationQueryDto,
  ): Promise<IPaginationResult<Reconciliation>> {
    const where: any = {};

    if (query.reconciliationNo) {
      where.reconciliationNo = query.reconciliationNo;
    }
    if (query.status) {
      where.status = query.status;
    }
    if (query.reconciliationType) {
      where.reconciliationType = query.reconciliationType;
    }
    if (query.supplierId) {
      where.supplierId = query.supplierId;
    }
    if (query.supplierName) {
      where.supplierName = query.supplierName;
    }
    if (query.startDate && query.endDate) {
      where.createdAt = Between(new Date(query.startDate), new Date(query.endDate));
    }

    const [items, total] = await this.reconciliationRepository.findAndCount({
      where,
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
      order: { createdAt: 'DESC' },
    });

    return new PaginationResultDto(items, total, query.page, query.pageSize);
  }

  async updateReconciliation(
    id: string,
    dto: UpdateReconciliationDto,
  ): Promise<Reconciliation> {
    const reconciliation = await this.getReconciliationById(id);

    if (dto.status) {
      const stateMachine = StateMachineFactory.create({
        ...reconciliationStateMachineConfig,
        initialState: reconciliation.status,
      });
      if (!stateMachine.canTransition(dto.status)) {
        throw new BadRequestException(
          `无效的状态转换: ${reconciliation.status} -> ${dto.status}`,
        );
      }
    }

    Object.assign(reconciliation, dto);

    if (dto.statementDetails && dto.statementDetails.length > 0) {
      reconciliation.statementRecordCount = dto.statementDetails.length;
      reconciliation.statementAmount = dto.statementDetails.reduce(
        (sum, item) => sum + item.amount,
        0,
      );
      reconciliation.statementAmount = Math.round(reconciliation.statementAmount * 100) / 100;
    }

    reconciliation.calculateSummary();

    return this.reconciliationRepository.save(reconciliation);
  }

  async updateReconciliationStatus(
    id: string,
    status: ReconciliationStatus,
  ): Promise<Reconciliation> {
    const reconciliation = await this.getReconciliationById(id);

    const stateMachine = StateMachineFactory.create({
      ...reconciliationStateMachineConfig,
      initialState: reconciliation.status,
    });

    if (!stateMachine.canTransition(status)) {
      throw new BadRequestException(
        `无效的状态转换: ${reconciliation.status} -> ${status}`,
      );
    }

    reconciliation.status = stateMachine.transition(status);

    if (status === ReconciliationStatus.COMPLETED) {
      reconciliation.completedDate = new Date();
    }

    return this.reconciliationRepository.save(reconciliation);
  }

  async performMatching(reconciliation: Reconciliation): Promise<Reconciliation> {
    const stateMachine = StateMachineFactory.create({
      ...reconciliationStateMachineConfig,
      initialState: reconciliation.status,
    });

    if (!stateMachine.canTransition(ReconciliationStatus.MATCHING)) {
      throw new BadRequestException(
        `无效的状态转换: ${reconciliation.status} -> ${ReconciliationStatus.MATCHING}`,
      );
    }

    reconciliation.status = stateMachine.transition(ReconciliationStatus.MATCHING);
    await this.reconciliationRepository.save(reconciliation);

    if (!reconciliation.systemDetails) {
      reconciliation.systemDetails = [];
    }
    if (!reconciliation.statementDetails) {
      reconciliation.statementDetails = [];
    }

    const { matched, unmatchedSystem, unmatchedStatement } = this.matchRecords(
      reconciliation.systemDetails,
      reconciliation.statementDetails,
    );

    reconciliation.matchedRecordCount = matched.length;
    reconciliation.matchedAmount = matched.reduce(
      (sum, m) => sum + m.systemRecord.amount,
      0,
    );
    reconciliation.matchedAmount = Math.round(reconciliation.matchedAmount * 100) / 100;
    reconciliation.systemRecordCount = reconciliation.systemDetails.length;
    reconciliation.systemAmount = reconciliation.systemDetails.reduce(
      (sum, item) => sum + item.amount,
      0,
    );
    reconciliation.systemAmount = Math.round(reconciliation.systemAmount * 100) / 100;

    const differenceDetails: any[] = [];

    unmatchedSystem.forEach((record) => {
      differenceDetails.push({
        type: 'SYSTEM_ONLY',
        description: record.description,
        systemAmount: record.amount,
        difference: record.amount,
        status: 'PENDING',
      });
    });

    unmatchedStatement.forEach((record) => {
      differenceDetails.push({
        type: 'STATEMENT_ONLY',
        description: record.description,
        statementAmount: record.amount,
        difference: -record.amount,
        status: 'PENDING',
      });
    });

    reconciliation.differenceDetails = differenceDetails;
    reconciliation.calculateSummary();

    const targetStatus =
      differenceDetails.length === 0
        ? ReconciliationStatus.MATCHED
        : ReconciliationStatus.DISPUTED;

    reconciliation.status = stateMachine.transition(targetStatus);

    return this.reconciliationRepository.save(reconciliation);
  }

  async startMatching(id: string): Promise<Reconciliation> {
    const reconciliation = await this.getReconciliationById(id);
    return this.performMatching(reconciliation);
  }

  async resolveDifference(
    id: string,
    resolution: IDifferenceResolution,
  ): Promise<Reconciliation> {
    const reconciliation = await this.getReconciliationById(id);

    if (
      reconciliation.status !== ReconciliationStatus.DISPUTED &&
      reconciliation.status !== ReconciliationStatus.RESOLVED
    ) {
      throw new BadRequestException('对账不在争议或已解决状态');
    }

    const stateMachine = StateMachineFactory.create({
      ...reconciliationStateMachineConfig,
      initialState: reconciliation.status,
    });

    if (!stateMachine.canTransition(ReconciliationStatus.RESOLVED)) {
      throw new BadRequestException(
        `无效的状态转换: ${reconciliation.status} -> ${ReconciliationStatus.RESOLVED}`,
      );
    }

    if (reconciliation.differenceDetails) {
      const diff = reconciliation.differenceDetails.find(
        (d, index) => index.toString() === resolution.differenceId || `diff_${index}` === resolution.differenceId,
      );
      if (diff) {
        diff.status = 'RESOLVED';
        diff.resolution = resolution.remark;
      }
    }

    const allResolved = reconciliation.differenceDetails?.every(
      (d) => d.status !== 'PENDING',
    );

    if (allResolved) {
      reconciliation.status = stateMachine.transition(ReconciliationStatus.RESOLVED);
      reconciliation.resolutionNote = resolution.remark;
    }

    return this.reconciliationRepository.save(reconciliation);
  }

  async completeReconciliation(id: string, reconcilerId: string): Promise<Reconciliation> {
    const reconciliation = await this.getReconciliationById(id);

    if (
      reconciliation.status !== ReconciliationStatus.MATCHED &&
      reconciliation.status !== ReconciliationStatus.RESOLVED
    ) {
      throw new BadRequestException('对账未匹配或未解决，无法完成');
    }

    const stateMachine = StateMachineFactory.create({
      ...reconciliationStateMachineConfig,
      initialState: reconciliation.status,
    });

    if (!stateMachine.canTransition(ReconciliationStatus.COMPLETED)) {
      throw new BadRequestException(
        `无效的状态转换: ${reconciliation.status} -> ${ReconciliationStatus.COMPLETED}`,
      );
    }

    reconciliation.status = stateMachine.transition(ReconciliationStatus.COMPLETED);
    reconciliation.reconcilerId = reconcilerId;
    reconciliation.completedDate = new Date();

    return this.reconciliationRepository.save(reconciliation);
  }

  async getReconciliationSummary(id: string): Promise<IReconciliationSummary> {
    const reconciliation = await this.getReconciliationById(id);

    return {
      reconciliationId: reconciliation.id,
      reconciliationNo: reconciliation.reconciliationNo,
      periodStart: reconciliation.periodStart,
      periodEnd: reconciliation.periodEnd,
      systemAmount: reconciliation.systemAmount,
      statementAmount: reconciliation.statementAmount,
      differenceAmount: reconciliation.differenceAmount,
      matchedAmount: reconciliation.matchedAmount,
      unmatchedAmount: reconciliation.unmatchedAmount,
      matchRate: reconciliation.matchRate,
      systemRecordCount: reconciliation.systemRecordCount,
      statementRecordCount: reconciliation.statementRecordCount,
      matchedRecordCount: reconciliation.matchedRecordCount,
      unmatchedRecordCount: reconciliation.unmatchedRecordCount,
      status: reconciliation.status,
    };
  }
}
