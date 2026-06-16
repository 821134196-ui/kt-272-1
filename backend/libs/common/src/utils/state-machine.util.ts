import { IStateTransition, IStateMachineConfig } from '../types';

export class StateMachine<T> {
  private currentState: T;
  private readonly transitions: Map<string, IStateTransition<T>>;
  private readonly name: string;
  private readonly history: Array<{ from: T; to: T; timestamp: number }>;

  constructor(config: IStateMachineConfig<T>) {
    this.currentState = config.initialState;
    this.transitions = new Map();
    this.name = config.name || 'StateMachine';
    this.history = [];

    config.transitions.forEach((transition) => {
      const fromStates = Array.isArray(transition.from)
        ? transition.from
        : [transition.from];
      fromStates.forEach((from) => {
        const key = this.getTransitionKey(from as T, transition.to);
        this.transitions.set(key, transition);
      });
    });
  }

  private getTransitionKey(from: T, to: T): string {
    return `${String(from)}->${String(to)}`;
  }

  canTransition(to: T, ...args: any[]): boolean {
    const from = this.currentState;
    const directKey = this.getTransitionKey(from, to);
    const wildcardKey = this.getTransitionKey('*' as any, to);

    let transition = this.transitions.get(directKey);
    if (!transition) {
      transition = this.transitions.get(wildcardKey);
    }

    if (!transition) {
      return false;
    }

    if (transition.conditions && transition.conditions.length > 0) {
      return transition.conditions.every((condition) => condition(...args));
    }

    return true;
  }

  transition(to: T, ...args: any[]): T {
    if (!this.canTransition(to, ...args)) {
      throw new Error(
        `[${this.name}] 无效的状态转换: ${String(this.currentState)} -> ${String(to)}`,
      );
    }

    const fromState = this.currentState;
    this.currentState = to;
    this.history.push({
      from: fromState,
      to,
      timestamp: Date.now(),
    });

    return this.currentState;
  }

  getState(): T {
    return this.currentState;
  }

  getHistory(): Array<{ from: T; to: T; timestamp: number }> {
    return [...this.history];
  }

  getAvailableTransitions(): T[] {
    const available: T[] = [];
    const currentState = this.currentState;

    this.transitions.forEach((transition, key) => {
      const [from] = key.split('->');
      if (from === String(currentState) || from === '*') {
        available.push(transition.to);
      }
    });

    return [...new Set(available)];
  }

  reset(): void {
    this.history.length = 0;
  }
}

export class StateMachineFactory {
  static create<T>(config: IStateMachineConfig<T>): StateMachine<T> {
    return new StateMachine<T>(config);
  }
}
