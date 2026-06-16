import { IStateMachineConfig } from '@giftbox/common';
import { InvoiceStatus, ReconciliationStatus, CostAllocationStatus } from '../enums';

export const invoiceStateMachineConfig: IStateMachineConfig<InvoiceStatus> = {
  name: 'InvoiceStateMachine',
  initialState: InvoiceStatus.DRAFT,
  transitions: [
    {
      from: InvoiceStatus.DRAFT,
      to: InvoiceStatus.PENDING_APPROVAL,
    },
    {
      from: InvoiceStatus.DRAFT,
      to: InvoiceStatus.CANCELLED,
    },
    {
      from: InvoiceStatus.PENDING_APPROVAL,
      to: InvoiceStatus.APPROVED,
    },
    {
      from: InvoiceStatus.PENDING_APPROVAL,
      to: InvoiceStatus.REJECTED,
    },
    {
      from: InvoiceStatus.APPROVED,
      to: InvoiceStatus.ISSUING,
    },
    {
      from: InvoiceStatus.APPROVED,
      to: InvoiceStatus.CANCELLED,
    },
    {
      from: InvoiceStatus.REJECTED,
      to: InvoiceStatus.DRAFT,
    },
    {
      from: InvoiceStatus.REJECTED,
      to: InvoiceStatus.CANCELLED,
    },
    {
      from: InvoiceStatus.ISSUING,
      to: InvoiceStatus.ISSUED,
    },
    {
      from: InvoiceStatus.ISSUED,
      to: InvoiceStatus.PAID,
    },
    {
      from: InvoiceStatus.ISSUED,
      to: InvoiceStatus.CANCELLED,
    },
  ],
};

export const reconciliationStateMachineConfig: IStateMachineConfig<ReconciliationStatus> = {
  name: 'ReconciliationStateMachine',
  initialState: ReconciliationStatus.PENDING,
  transitions: [
    {
      from: ReconciliationStatus.PENDING,
      to: ReconciliationStatus.MATCHING,
    },
    {
      from: ReconciliationStatus.PENDING,
      to: ReconciliationStatus.CANCELLED,
    },
    {
      from: ReconciliationStatus.MATCHING,
      to: ReconciliationStatus.MATCHED,
    },
    {
      from: ReconciliationStatus.MATCHING,
      to: ReconciliationStatus.DISPUTED,
    },
    {
      from: ReconciliationStatus.MATCHED,
      to: ReconciliationStatus.COMPLETED,
    },
    {
      from: ReconciliationStatus.MATCHED,
      to: ReconciliationStatus.DISPUTED,
    },
    {
      from: ReconciliationStatus.DISPUTED,
      to: ReconciliationStatus.RESOLVED,
    },
    {
      from: ReconciliationStatus.RESOLVED,
      to: ReconciliationStatus.COMPLETED,
    },
    {
      from: ReconciliationStatus.RESOLVED,
      to: ReconciliationStatus.DISPUTED,
    },
  ],
};

export const costAllocationStateMachineConfig: IStateMachineConfig<CostAllocationStatus> = {
  name: 'CostAllocationStateMachine',
  initialState: CostAllocationStatus.DRAFT,
  transitions: [
    {
      from: CostAllocationStatus.DRAFT,
      to: CostAllocationStatus.PENDING_APPROVAL,
    },
    {
      from: CostAllocationStatus.DRAFT,
      to: CostAllocationStatus.CANCELLED,
    },
    {
      from: CostAllocationStatus.PENDING_APPROVAL,
      to: CostAllocationStatus.APPROVED,
    },
    {
      from: CostAllocationStatus.PENDING_APPROVAL,
      to: CostAllocationStatus.REJECTED,
    },
    {
      from: CostAllocationStatus.REJECTED,
      to: CostAllocationStatus.DRAFT,
    },
    {
      from: CostAllocationStatus.REJECTED,
      to: CostAllocationStatus.CANCELLED,
    },
    {
      from: CostAllocationStatus.APPROVED,
      to: CostAllocationStatus.EXECUTED,
    },
    {
      from: CostAllocationStatus.APPROVED,
      to: CostAllocationStatus.CANCELLED,
    },
  ],
};
