import { ApprovalStatus } from '@giftbox/common';

export interface IApprovalStep {
  stepId: string;
  stepName: string;
  stepOrder: number;
  approverRole: string;
  approverId?: string;
  approverName?: string;
  isAutoApprove?: boolean;
  conditions?: IApprovalCondition[];
}

export interface IApprovalCondition {
  field: string;
  operator: 'GT' | 'LT' | 'EQ' | 'GTE' | 'LTE' | 'NEQ';
  value: any;
}

export interface IApprovalContext {
  businessType: string;
  businessId: string;
  title: string;
  description?: string;
  amount?: number;
  applicantId: string;
  applicantName: string;
  applicantDepartment?: string;
  enterpriseId?: string;
  extraData?: Record<string, any>;
}

export interface IApprovalResult {
  success: boolean;
  status: ApprovalStatus;
  message?: string;
  nextStep?: IApprovalStep;
  completedSteps?: IApprovalStep[];
}

export interface INotificationParams {
  recipientId: string;
  recipientName: string;
  recipientEmail?: string;
  subject: string;
  content: string;
  type: 'EMAIL' | 'IN_APP' | 'SMS';
  businessId?: string;
  businessType?: string;
}

export enum ApprovalAction {
  SUBMIT = 'SUBMIT',
  APPROVE = 'APPROVE',
  REJECT = 'REJECT',
  CANCEL = 'CANCEL',
  ROLLBACK = 'ROLLBACK',
}

export interface IApprovalTransition {
  from: ApprovalStatus | ApprovalStatus[] | '*';
  to: ApprovalStatus;
  action: ApprovalAction;
  conditions?: Array<(...args: any[]) => boolean>;
}
