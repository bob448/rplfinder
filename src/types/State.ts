import type { Dispatch, SetStateAction } from "react";

export type StateSetter<Ty> = Dispatch<SetStateAction<Ty>>;
export type State<Ty> = [Ty, StateSetter<Ty>];

export class StateWrapper<Ty> {
    state: State<Ty>;

    get() {
        return this.state[0];
    }
    set(value: Ty) {
        this.state[1](value);
    }
    setWithSetter(setter: SetStateAction<Ty>) {
        return this.state[1](setter);
    }

    constructor(state: State<Ty>) {
        this.state = state;
    }
}

export function stateWrapper<Ty>(state: State<Ty>) {
    return new StateWrapper<Ty>(state);
}
