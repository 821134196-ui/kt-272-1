import { Injectable } from '@nestjs/common';
import { StateMachine, StateMachineFactory } from '@giftbox/common';
import { AfterSalesStatus } from '../enums';
import {
  IAfterSalesStateMachineConfig,
  IAfterSalesAction,
  IAfterSalesStateTransition,
} from '../interfaces';

@Injectable()
export class AfterSalesStateMachineService {
  private readonly stateMachineConfig: IAfterSalesStateMachineConfig;

  constructor() {
    this.stateMachineConfig = {
      name: 'AfterSalesStateMachine',
      initialState: AfterSalesStatus.PENDING,
      transitions: this.buildTransitions(),
    };
  }

  private buildTransitions(): IAfterSalesStateTransition[] {
    return [
      {
        from: AfterSalesStatus.PENDING,
        to: AfterSalesStatus.PROCESSING,
        action: 'PROCESS',
        description: '开始处理',
      },
      {
        from: AfterSalesStatus.PENDING,
        to: AfterSalesStatus.REJECTED,
        action: 'REJECT',
        description: '拒绝申请',
      },
      {
        from: AfterSalesStatus.PROCESSING,
        to: AfterSalesStatus.APPROVED,
        action: 'APPROVE',
        description: '审批通过',
      },
      {
        from: AfterSalesStatus.PROCESSING,
        to: AfterSalesStatus.REJECTED,
        action: 'REJECT',
        description: '拒绝申请',
      },
      {
        from: AfterSalesStatus.APPROVED,
        to: AfterSalesStatus.REFUNDING,
        action: 'START_REFUND',
        description: '开始退款',
        conditions: [
          (type: string) =>
            type === 'RETURN_REFUND' || type === 'REISSUE_DAMAGED' || type === 'REISSUE_WRONG',
        ],
      },
      {
        from: AfterSalesStatus.APPROVED,
        to: AfterSalesStatus.EXCHANGING,
        action: 'START_EXCHANGE',
        description: '开始换货',
        conditions: [(type: string) => type === 'EXCHANGE'],
      },
      {
        from: AfterSalesStatus.REFUNDING,
        to: AfterSalesStatus.REFUNDED,
        action: 'COMPLETE_REFUND',
        description: '完成退款',
      },
      {
        from: AfterSalesStatus.EXCHANGING,
        to: AfterSalesStatus.EXCHANGED,
        action: 'COMPLETE_EXCHANGE',
        description: '完成换货',
      },
      {
        from: [
          AfterSalesStatus.REFUNDED,
          AfterSalesStatus.EXCHANGED,
          AfterSalesStatus.REJECTED,
        ],
        to: AfterSalesStatus.CLOSED,
        action: 'CLOSE',
        description: '关闭售后',
      },
      {
        from: '*',
        to: AfterSalesStatus.CLOSED,
        action: 'FORCE_CLOSE',
        description: '强制关闭',
      },
    ];
  }

  createStateMachine(initialState: AfterSalesStatus): StateMachine<AfterSalesStatus> {
    return StateMachineFactory.create<AfterSalesStatus>({
      ...this.stateMachineConfig,
      initialState,
    });
  }

  canTransition(
    currentStatus: AfterSalesStatus,
    targetStatus: AfterSalesStatus,
    ...args: any[]
  ): boolean {
    const sm = this.createStateMachine(currentStatus);
    return sm.canTransition(targetStatus, ...args);
  }

  transition(
    currentStatus: AfterSalesStatus,
    targetStatus: AfterSalesStatus,
    ...args: any[]
  ): AfterSalesStatus {
    const sm = this.createStateMachine(currentStatus);
    return sm.transition(targetStatus, ...args);
  }

  getAvailableTransitions(currentStatus: AfterSalesStatus): AfterSalesStatus[] {
    const sm = this.createStateMachine(currentStatus);
    return sm.getAvailableTransitions();
  }

  getAvailableActions(currentStatus: AfterSalesStatus): IAfterSalesAction[] {
    const transitions = this.stateMachineConfig.transitions.filter((t) => {
      const fromStates = Array.isArray(t.from) ? t.from : [t.from];
      return (
        fromStates.includes(currentStatus) ||
        fromStates.includes('*' as AfterSalesStatus)
      );
    });

    return transitions
      .filter((t) => t.action)
      .map((t) => ({
        key: t.action!,
        name: this.getActionName(t.action!),
        description: t.description || '',
        fromStatus: (Array.isArray(t.from) ? t.from : [t.from]).filter(
          (s): s is AfterSalesStatus => s !== '*'
        ),
        toStatus: t.to,
      }));
  }

  private getActionName(action: string): string {
    const actionNames: Record<string, string> = {
      PROCESS: '开始处理',
      APPROVE: '审批通过',
      REJECT: '拒绝申请',
      START_REFUND: '开始退款',
      START_EXCHANGE: '开始换货',
      COMPLETE_REFUND: '完成退款',
      COMPLETE_EXCHANGE: '完成换货',
      CLOSE: '关闭售后',
      FORCE_CLOSE: '强制关闭',
    };
    return actionNames[action] || action;
  }

  validateWorkflow(
    currentStatus: AfterSalesStatus,
    action: string,
    afterSalesType: string,
  ): { valid: boolean; targetStatus?: AfterSalesStatus; message?: string } {
    const transition = this.stateMachineConfig.transitions.find(
      (t) => t.action === action,
    );

    if (!transition) {
      return { valid: false, message: `未知操作: ${action}` };
    }

    const fromStates = Array.isArray(transition.from)
      ? transition.from
      : [transition.from];
    const canTransition =
      fromStates.includes(currentStatus) ||
      fromStates.includes('*' as AfterSalesStatus);

    if (!canTransition) {
      return {
        valid: false,
        message: `当前状态 [${currentStatus}] 不允许执行 [${action}] 操作`,
      };
    }

    if (transition.conditions && transition.conditions.length > 0) {
      const allConditionsMet = transition.conditions.every((condition) =>
        condition(afterSalesType),
      );
      if (!allConditionsMet) {
        return {
          valid: false,
          message: `售后类型 [${afterSalesType}] 不满足操作 [${action}] 的条件`,
        };
      }
    }

    return {
      valid: true,
      targetStatus: transition.to,
      message: '操作合法',
    };
  }
}
