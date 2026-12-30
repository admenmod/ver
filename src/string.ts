import { type Primitive, regexp, tag } from './helpers.js';


export declare namespace Pattern {
	export type T<T extends Pattern<any>> = T extends Pattern<infer R> ? R : never;
}
type Item = Primitive | RegExp | Pattern<any> | (Primitive | RegExp | Pattern<any>)[];


export class Pattern<T> {
	public then: <A>(transform: (res: T, end: number) => A) => Pattern<A>;

	constructor(public exec: (str: string, pos?: number) => { res: T, end: number } | void) {
		this.then = transform => new Pattern((str, pos) => {
			const r = exec(str, pos);
			return r && { res: transform(r.res, r.end), end: r.end };
		});
	}

	public static toPattern(a: any) {
		if(a instanceof Pattern) return a;
		if(a instanceof RegExp) return rgx(a);
		return txt(String(a));
	}

	public static tagParseToArr(str: TemplateStringsArray, ...args: Item[]) {
		const arr: Pattern<any>[] = [];

		if(str[0]) arr.push(txt(str[0]));

		for(let i = 0; i < args.length; i++) {
			const arg = args[i];

			if(Array.isArray(arg)) for(const a of arg) arr.push(Pattern.toPattern(a));
			else arr.push(Pattern.toPattern(arg));

			if(str[i+1]) arr.push(txt(str[i+1]));
		}

		return arr;
	}
}


export const txt = <T extends string>(text: T) => new Pattern<T>((str, pos = 0) => {
	if(!str.startsWith(text, pos)) return;
	return { res: text, end: pos + text.length };
});

export const rgx = (regexp: RegExp) => new Pattern((str, pos = 0) => {
	regexp.lastIndex = 0;
	const data = regexp.exec(str.slice(pos));
	if(!data || data.index !== 0) return;

	return { res: data, end: pos + data[0].length };
});

export const opt = <T>(pattern: Pattern<T>) => new Pattern<T | void>((str, pos = 0) => {
	return pattern.exec(str, pos) || { res: void 0, end: pos };
});

export const exc = <T>(pattern: Pattern<T>, except: Pattern<any>) => new Pattern<T>((str, pos = 0) => {
	if(!except.exec(str, pos)) return pattern.exec(str, pos);
});

export const any = <T extends Pattern<any>[]>(...patterns: T) => new Pattern<Pattern.T<T[number]>>((str, pos = 0) => {
	let r: any;
	for(const pattern of patterns) {
		if(r = pattern.exec(str, pos)) return r;
	}
});

export type con<T extends Pattern<any>[]> = ({ [K in keyof T]: Pattern.T<T[K]>; });

export const seq = <T extends Pattern<any>[]>(...patterns: T) => new Pattern<con<T>>((str, pos = 0) => {
	const res: any[] = [];
	let r, end = pos;

	for(const pattern of patterns) {
		r = pattern.exec(str, end);
		if(!r) return;
		res.push(r.res);
		end = r.end;
	}

	return { res, end } as any;
});

export const rep = <T extends Pattern<any>>(pattern: T, separator?: Pattern<any>) => {
	const separated: Pattern<T> = !separator ? pattern : seq(separator, pattern).then(r => r[1]);

	return new Pattern<Pattern.T<T>[]>((str, pos = 0) => {
		const res: Pattern.T<T>[] = [];
		let end = pos, r = pattern.exec(str, end);

		while(r && r.end > end) {
			res.push(r.res);
			end = r.end;
			r = separated.exec(str, end);
		}

		return { res, end };
	});
};


export const tags = {
	txt: (str: TemplateStringsArray, ...args: any[]) => txt(tag.str(str, ...args)),
	rgx: (str: TemplateStringsArray, ...args: any[]) => rgx(regexp(str, ...args)('gy')),
	seq: <Args extends any[]>(str: TemplateStringsArray, ...args: Args) => seq(...Pattern.tagParseToArr(str, ...args))
};


export const isEscaped = (str: string, index: number): boolean => {
	let slashes = 0;
	for(let j = index - 1; j >= 0 && str[j] === '\\'; j--) {
		slashes++;
	}
	return slashes % 2 === 1;
};


interface IDataPairBase extends Array<string> {
	input: string;
	indices: [number, number][];
	q: string;
	p: string;
	done: boolean;
}
interface IDataPairDone extends IDataPairBase {
	done: true;
}
interface IDataPairNext extends IDataPairBase {
	done: false;
	next: (next: string) => IDataPair | void;
}
type IDataPair = IDataPairDone | IDataPairNext;


export const pair = (q: string, p = q, lazy = true, flags = '') => {
	if(q.length !== 1 || p.length !== 1) throw new Error('qp');

	const g = flags.includes('g');
	const y = flags.includes('y');

	let state: {
		indices: [number, number][];
		stack: number[];
		arr: string[];
		scanFrom: number;
	} | null = null;

	return {
		lastIndex: 0,

		exec(string: string): IDataPair | void {
			if(!state) {
				if(y && string[this.lastIndex] !== q) return;
				state = {
					indices: [],
					stack: [],
					arr: [],
					scanFrom: this.lastIndex
				};
			}

			if(q === p) {
				for(let i = state.scanFrom; i < string.length; i++) {
					if(string[i] === q && !isEscaped(string, i)) {
						if(state.indices.length === 0) {
							state.indices.push([i, -1]);
						} else if(state.indices[0][1] === -1) {
							state.indices[0][1] = i;
							state.arr[0] = string.slice(state.indices[0][0] + 1, i);
							if(g) this.lastIndex = i + 1;
							if(lazy) break;
						} else if(!lazy) {
							state.indices[0][1] = i;
							state.arr[0] = string.slice(state.indices[0][0] + 1, i);
							if(g) this.lastIndex = i + 1;
						}
					}
				}
			} else {
				for(let i = state.scanFrom; i < string.length; i++) {
					const ch = string[i];
					if(ch === q && !isEscaped(string, i)) {
						const slot = state.indices.length;
						state.indices.push([i, -1]);
						state.stack.push(slot);
					} else if(ch === p && !isEscaped(string, i)) {
						if(state.stack.length === 0) continue;

						const slot = state.stack.pop()!;
						state.indices[slot][1] = i;
						state.arr[slot] = string.slice(state.indices[slot][0] + 1, i);

						if(g) this.lastIndex = i + 1;

						if(state.stack.length === 0) {
							if(lazy) break;
							if(y && string[i + 1] !== q) break;
						}
					}
				}
			}

			state.scanFrom = string.length;

			const done = state.indices.length > 0 && state.indices.every(([, end]) => end !== -1);
			const snapshotIndices = state.indices.map<[number, number]>(([start, end]) => [start, end]);
			const snapshotArr = [...state.arr];

			if(done) {
				state = null;
				return Object.assign([], snapshotArr, {
					input: string,
					indices: snapshotIndices,
					q,
					p,
					done: true as const
				});
			}

			return Object.assign([], snapshotArr, {
				input: string,
				indices: snapshotIndices,
				q,
				p,
				done: false as const,
				// NOTE: хотелось бы сдлеать что бы оно продолжало парсится, ради производительности, не уверен что так
				// можно и что так стоит делать
				next: (nextChunk: string) => this.exec(string + nextChunk)
			});
		}
	};
};
