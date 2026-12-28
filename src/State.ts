import { FunctionIsEvent } from './events.js';


export interface State<T> extends FunctionIsEvent<null, [last: T, prev: T], (value?: T) => T> { last: T; prev: T; value: T; }

export declare namespace State {
	export type T<T> = T extends State<infer R> ? R : never;
}
export const State = function<T>(value: T extends void ? never : T): State<T> {
	if(!new.target) throw new Error('Class constructor State connot be invoked without \'new\'');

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
