import { AfterSalesStatus } from '../enums';
import { IStateMachineConfig } from '@giftbox/common';

export interface IAfterSalesStateTransition {
  from: AfterSalesStatus | AfterSalesStatus[] | '*';
  to: AfterSalesStatus;
  conditions?: Array<(...args: any[]) => boolean>;
  action?: string;
  description?: string;
}

export interface IAfterSalesStateMachineConfig
  extends IStateMachineConfig<AfterSalesStatus> {
  transitions: IAfterSalesStateTransition[];
}

export interface IAfterSalesAction {
  key: string;
  name: string;
  description: string;
  fromStatus: AfterSalesStatus[];
  toStatus: AfterSalesStatus;
  requiredPermission?: string;
}
