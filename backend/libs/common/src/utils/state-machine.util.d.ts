import { IStateMachineConfig } from '../types';
export declare class StateMachine<T> {
    private currentState;
    private readonly transitions;
    private readonly name;
    private readonly history;
    constructor(config: IStateMachineConfig<T>);
    private getTransitionKey;
    canTransition(to: T, ...args: any[]): boolean;
    transition(to: T, ...args: any[]): T;
    getState(): T;
    getHistory(): Array<{
        from: T;
        to: T;
        timestamp: number;
    }>;
    getAvailableTransitions(): T[];
    reset(): void;
}
export declare class StateMachineFactory {
    static create<T>(config: IStateMachineConfig<T>): StateMachine<T>;
}
