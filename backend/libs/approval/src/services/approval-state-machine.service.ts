import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { StateMachineFactory, IStateMachineConfig, ApprovalStatus } from '@giftbox/common';
import { ApprovalAction, IApprovalTransition } from '../interfaces/approval-flow.interface';

@Injectable()
export class ApprovalStateMachineService {
  private readonly logger = new Logger(ApprovalStateMachineService.name);

  private readonly approvalStateMachineConfig: IStateMachineConfig<ApprovalStatus>;

  constructor() {
    this.approvalStateMachineConfig = {
      name: 'ApprovalStateMachine',
      initialState: ApprovalStatus.PENDING,
      transitions: [
        { from: ApprovalStatus.PENDING, to: ApprovalStatus.IN_PROGRESS },
        { from: ApprovalStatus.IN_PROGRESS, to: ApprovalStatus.APPROVED },
        { from: ApprovalStatus.IN_PROGRESS, to: ApprovalStatus.REJECTED },
        { from: [ApprovalStatus.PENDING, ApprovalStatus.IN_PROGRESS], to: ApprovalStatus.CANCELLED },
      ],
    };
  }

  createStateMachine(initialState: ApprovalStatus = ApprovalStatus.PENDING) {
    return StateMachineFactory.create<ApprovalStatus>({
      ...this.approvalStateMachineConfig,
      initialState,
    });
  }

  canTransition(
    currentStatus: ApprovalStatus,
    targetStatus: ApprovalStatus,
    ...args: any[]
  ): boolean {
    const stateMachine = this.createStateMachine(currentStatus);
    return stateMachine.canTransition(targetStatus, ...args);
  }

  transition(
    currentStatus: ApprovalStatus,
    targetStatus: ApprovalStatus,
    ...args: any[]
  ): ApprovalStatus {
    const stateMachine = this.createStateMachine(currentStatus);

    if (!stateMachine.canTransition(targetStatus, ...args)) {
      throw new BadRequestException(
        `[审批状态转换失败: ${currentStatus} -> ${targetStatus}`,
      );
    }

    return stateMachine.transition(targetStatus, ...args);
  }

  getAvailableTransitions(currentStatus: ApprovalStatus): ApprovalStatus[] {
    const stateMachine = this.createStateMachine(currentStatus);
    return stateMachine.getAvailableTransitions();
  }

  getApprovalTransitions(): IApprovalTransition[] {
    return [
      {
        from: ApprovalStatus.PENDING,
        to: ApprovalStatus.IN_PROGRESS,
        action: ApprovalAction.SUBMIT,
      },
      {
        from: ApprovalStatus.IN_PROGRESS,
        to: ApprovalStatus.APPROVED,
        action: ApprovalAction.APPROVE,
      },
      {
        from: ApprovalStatus.IN_PROGRESS,
        to: ApprovalStatus.REJECTED,
        action: ApprovalAction.REJECT,
      },
      {
        from: [ApprovalStatus.PENDING, ApprovalStatus.IN_PROGRESS],
        to: ApprovalStatus.CANCELLED,
        action: ApprovalAction.CANCEL,
      },
    ];
  }

  getActionForTransition(
    action: ApprovalAction, currentStatus: ApprovalStatus): ApprovalStatus | null {
    const transitions = this.getApprovalTransitions();
    const transition = transitions.find(
      (t) =>
        t.action === action &&
        (t.from === currentStatus ||
        (Array.isArray(t.from) && t.from.includes(currentStatus)),
    );
    return transition ? transition.to : null;
  }

  validateAction(
    action: ApprovalAction,
    currentStatus: ApprovalStatus,
  ): boolean {
    const targetStatus = this.getActionForTransition(action, currentStatus);
    if (!targetStatus) {
      return false;
    }
    return this.canTransition(currentStatus, targetStatus);
  }

  executeAction(
    action: ApprovalAction,
    currentStatus: ApprovalStatus,
    ...args: any[]
  ): ApprovalStatus {
    const targetStatus = this.getActionForTransition(action, currentStatus);
    if (!targetStatus) {
      throw new BadRequestException(
        `当前状态 [${currentStatus}] 不允许执行操作 [${action}]`,
      );
    }
    return this.transition(currentStatus, targetStatus, ...args);
  }

  isFinalStatus(status: ApprovalStatus): boolean {
    return [
      ApprovalStatus.APPROVED,
      ApprovalStatus.REJECTED,
      ApprovalStatus.CANCELLED,
    ].includes(status);
  }

  isInProgress(status: ApprovalStatus): boolean {
    return status === ApprovalStatus.IN_PROGRESS;
  }

  isPending(status: ApprovalStatus): boolean {
    return status === ApprovalStatus.PENDING;
  }

  isApproved(status: ApprovalStatus): boolean {
    return status === ApprovalStatus.APPROVED;
  }

  isRejected(status: ApprovalStatus): boolean {
    return status === ApprovalStatus.REJECTED;
  }

  isCancelled(status: ApprovalStatus): boolean {
    return status === ApprovalStatus.CANCELLED;
  }
}
