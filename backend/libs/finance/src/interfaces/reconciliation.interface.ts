export interface IMatchResult {
  matched: boolean;
  matchScore: number;
  matchedRecordId?: string;
  remark?: string;
}

export interface IReconciliationSummary {
  reconciliationId: string;
  reconciliationNo: string;
  periodStart: Date;
  periodEnd: Date;
  systemAmount: number;
  statementAmount: number;
  differenceAmount: number;
  matchedAmount: number;
  unmatchedAmount: number;
  matchRate: number;
  systemRecordCount: number;
  statementRecordCount: number;
  matchedRecordCount: number;
  unmatchedRecordCount: number;
  status: string;
}

export interface IDifferenceResolution {
  differenceId: string;
  resolutionType: 'WRITE_OFF' | 'ADJUST' | 'MATCH';
  resolutionAmount: number;
  remark?: string;
}
