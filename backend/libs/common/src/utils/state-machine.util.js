"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StateMachineFactory = exports.StateMachine = void 0;
class StateMachine {
    constructor(config) {
        this.currentState = config.initialState;
        this.transitions = new Map();
        this.name = config.name || 'StateMachine';
        this.history = [];
        config.transitions.forEach((transition) => {
            const fromStates = Array.isArray(transition.from)
                ? transition.from
                : [transition.from];
            fromStates.forEach((from) => {
                const key = this.getTransitionKey(from, transition.to);
                this.transitions.set(key, transition);
            });
        });
    }
    getTransitionKey(from, to) {
        return `${String(from)}->${String(to)}`;
    }
    canTransition(to, ...args) {
        const from = this.currentState;
        const directKey = this.getTransitionKey(from, to);
        const wildcardKey = this.getTransitionKey('*', to);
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
    transition(to, ...args) {
        if (!this.canTransition(to, ...args)) {
            throw new Error(`[${this.name}] 无效的状态转换: ${String(this.currentState)} -> ${String(to)}`);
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
    getState() {
        return this.currentState;
    }
    getHistory() {
        return [...this.history];
    }
    getAvailableTransitions() {
        const available = [];
        const currentState = this.currentState;
        this.transitions.forEach((transition, key) => {
            const [from] = key.split('->');
            if (from === String(currentState) || from === '*') {
                available.push(transition.to);
            }
        });
        return [...new Set(available)];
    }
    reset() {
        this.history.length = 0;
    }
}
exports.StateMachine = StateMachine;
class StateMachineFactory {
    static create(config) {
        return new StateMachine(config);
    }
}
exports.StateMachineFactory = StateMachineFactory;
//# sourceMappingURL=state-machine.util.js.map