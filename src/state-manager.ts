import { FunctionIsEvent } from './events.js';


export namespace SystemsStateManager {
	export type State<T extends string> = { [k in T]: boolean; };
	export type Accessors<T extends string> = { [k in T]: (state: State<T>) => boolean; };

	export interface IManagerFunction<T extends string> {
		(id: T): boolean;
		(id: T, value: boolean): boolean;
	}

	export type Manager<T extends string> = FunctionIsEvent<null, [$: Manager<T>], IManagerFunction<T>> & IManagerFunction<T>;


	export const create = <const T extends string>(accessors: Accessors<T>) => {
		const state: State<T> = Object.create(null);
		for(const id in accessors) state[id] = false;

		const manager = new FunctionIsEvent<null, [$: Manager<T>], IManagerFunction<T>>(null, function(id, value?: boolean) {
			if(value == null) return state[id];
			if(value === state[id]) return state[id];

			if(!value || accessors[id](state)) {
				state[id] = value;
				actualize(id);
			}

			return state[id];
		}) as Manager<T>;

		const actualize = (stateId: T) => {
			let changed = true;

			while(changed) {
				changed = false;

				for(const id in state) {
					if(id !== stateId && state[id] && !accessors[id as T](state)) {
						state[id] = false;
						changed = true;
					}
				}
			}

			manager.emit(manager);
		};

		return manager;
	};
}


export interface State<T> extends FunctionIsEvent<null, [last: T, prev: T], (value?: T) => T> { last: T; prev: T; value: T; }

export declare namespace State {
	export type T<T> = T extends State<infer R> ? R : never;
}
export const State = function<T>(value: T extends void ? never : T): State<T> {
	if(!new.target) throw new Error('Class constructor State cannot be invoked without \'new\'');

	const state = new FunctionIsEvent(null, function(value?: T): T {
		if(!arguments.length) return state.last;

		if(value === state.last) return state.last;

		state.prev = state.last;
		state.last = value!;

		state.emit(state.last, state.prev);

		return state.last;
	} as any) as any as State<T>;

	Object.defineProperty(state, 'value', { get: () => state.last, enumerable: true, configurable: true });

	state.prev = value;
	state.last = value;

	return state;
} as any as new <T>(value: T) => State<T>;
