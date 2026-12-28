/* eslint-disable no-console */
/* eslint-disable @typescript-eslint/no-unused-expressions */
export const throwError = (error: unknown): never => { throw error; };

type AnyArray<T = any> = T[];

const Err = Symbol('Err');
export interface Err<T = any> { [Err]: T; }

export type Default<T, D> = [T] extends [never] ? D : T;
export type IfNever<T, Y, N> = [T] extends [never] ? N : Y;

export type PushArrIfNotNever<Arr extends AnyArray, T> = [T] extends [never] ? [...Arr] : [...Arr, T];
export type PushAccIfNotEqual<T, V, Acc extends AnyArray = []> = [T] extends [V] ? [...Acc] : [...Acc, T];


export declare namespace calc {
	type INT = unknown[];
	type ONE = [0];
	type ZERO = [];

	type N<T extends INT> = T['length'];
	type Plus<A extends INT, B extends INT> = [...A, ...B];
	type Minus<A extends INT, B extends INT> = A extends [...B, ...infer D extends INT] ? D : never;

	type Next<A extends INT> = Plus<A, ONE>;
	type Prev<A extends INT> = Minus<A, ONE>;

	type Int<T extends number, Acc extends INT = ZERO> = T extends N<Acc> ? Acc : Int<T, Next<Acc>>;
	type Indexs<T extends INT, A extends INT = ZERO> = N<T> extends N<A> ? A : Indexs<T, [...A, N<A>]>;
}

export declare namespace list {
	type remove<Arr extends AnyArray, T, Acc extends AnyArray = []> =
		Arr extends [infer _, ...infer __] ? remove<__, T, PushAccIfNotEqual<_, T, Acc>> : Acc;

	export type head<T extends AnyArray> = T extends [infer R, ...AnyArray] ? R : never;
	export type last<T extends AnyArray> = T extends [...AnyArray, infer R] ? R : never;
	export type apex<T extends AnyArray> = T extends [...infer R, any] ? R : never;
	export type tail<T extends AnyArray> = T extends [any, ...infer R] ? R : never;

	export type getByI<Arr extends AnyArray, I extends number, D = never> = `${I}` extends keyof Arr ? Arr[I] : D;
	export type setByI<Arr extends AnyArray, I extends number, T> = { [K in keyof Arr]: K extends `${I}` ? T : Arr[K]; };

	export type flat<T extends AnyArray<AnyArray>> =
		T extends [infer _ extends AnyArray, ...infer __ extends AnyArray<AnyArray>] ? [..._, ...flat<__>] : [];

	type IfUnknownToNever<T> = [unknown] extends [T] ? never : T;

	export type AND<T extends AnyArray> = T extends [infer _, ...infer __] ? _ & AND<__> : unknown;
	export type OR<T extends AnyArray> = T extends [infer _, ...infer __] ? _ | OR<__> : never;

	export type splitByCondition<T extends any[], C, Inc extends C[] = [], Exc extends any[] = []> =
		T extends [infer R, ...infer _]
			? [R] extends [never]
				? [C] extends [never]
					? splitByCondition<_, C, [...Inc, R], Exc>
					: splitByCondition<_, C, Inc, [...Exc, R]>
				: R extends C
					? splitByCondition<_, C, [...Inc, R], Exc>
					: splitByCondition<_, C, Inc, [...Exc, R]>
			: [Inc, Exc];

	export type pushToSet<Acc extends any[], T> = [T] extends [never] ? Acc : T extends Acc[number] ? Acc : [...Acc, T];
}

export declare namespace object {
	export type assign<T extends AnyArray> = list.AND<T>;

	type StringtoNumber<T> = T extends `${infer R extends number}` ? R : never;
	type S<T extends AnyArray, K extends keyof T = keyof T> = K extends `${number}` ? StringtoNumber<K> : never;

	export type keys<T> = T extends AnyArray ? S<T> : keyof T;
	export type values<T> = T extends AnyArray ?  T[number] : T[keyof T];
}

export type Fn<T = any, A extends AnyArray = any, R = any> = (this: T, ...args: A) => R;
export declare namespace Fn {
	type T<F extends Fn> = F extends Fn<infer T, any, any> ? T : never;
	type A<F extends Fn> = F extends Fn<any, infer A, any> ? A : never;
	type R<F extends Fn> = F extends Fn<any, any, infer R> ? R : never;
}

export type Parameters<T extends ((this: any, ...args: any) => any) | (new (...args: any) => any)> =
	T extends ((this: any, ...args: infer A) => any) | (new (...args: infer A) => any) ? A : never;

export type Primitive = string | number | boolean | bigint | symbol | null | undefined;


export declare namespace Generator {
	export type T<T extends Generator<any, any, any>> = T extends Generator<infer R, any, any> ? R : never;
	export type TReturn<T extends Generator<any, any, any>> = T extends Generator<any, infer R, any> ? R : never;
	export type TNext<T extends Generator<any, any, any>> = T extends Generator<any, any, infer R> ? R : never;
}


export const typeOf = <T = unknown>(a: T) => {
	const type = typeof a;

	if(a === null) return 'null';
	if(type === 'symbol') return 'symbol';
	if(type === 'string') return 'string';
	if(type === 'number') return 'number';
	if(type === 'boolean') return 'boolean';
	if(type === 'bigint') return 'bigint';
	if(Array.isArray(a)) return 'array';
	if(type === 'object') return 'object';
	if(type === 'function') return 'function';
	if(type === 'undefined') return 'undefined';

	throw new Error('unknown type');
};

export const type_of = <T = unknown>(a: T) => {
	const type = typeof a;

	if(a === null) return 'void/null';
	if(type === 'undefined') return 'void/undefined';
	if(type === 'symbol') return 'symbol';
	if(type === 'string') return 'string';
	if(type === 'number') {
		if(Number.isNaN(a)) return 'number/NaN';
		if(!Number.isFinite(a)) return 'number/infinity';
		if(Number.isInteger(a)) return 'number/integer';
		else return 'number/float';
	}
	if(type === 'boolean') return 'boolean';
	if(type === 'bigint') return 'number/bigint';
	if(Array.isArray(a)) return 'array/'+((a as any)?.[Symbol.toStringTag] || a.constructor.name) as `array/${string}`;
	if(type === 'object') return 'object/'+((a as any)?.[Symbol.toStringTag] || (a as any).constructor.name) as `object/${string}`;
	if(type === 'function') return 'function';

	throw new Error('unknown type');
};


export const hasOwnProperty = Object.prototype.hasOwnProperty;
export const JSONcopy = <T extends object = object>(data: T): T => JSON.parse(JSON.stringify(data));
export const log = <const T extends any[]>(...args: T): list.last<T> => (console.log(...args), args.at(-1));

export const regexp = (str: TemplateStringsArray, ...args: any) => {
	for(let i = 0; i < args.length; i++) (args[i] instanceof RegExp) && (args[i] = args[i].source);
	return (flags?: string) => RegExp(String.raw(str, ...args), flags);
};

export const tag = Object.freeze({
	raw: String.raw,
	str: (str: TemplateStringsArray, ...args: any[]) => {
		let r = str[0];
		for(let i = 0; i < args.length; i++) r += String(args[i])+str[i+1];
		return r;
	}
});

export const function_constructors = Object.freeze({
	Function: (function() {}).constructor,
	AsyncFunction: (async function() {}).constructor,
	GeneratorFunction: (function* () {}).constructor,
	AsyncGeneratorFunction: (async function* () {}).constructor
});

// eslint-disable-next-line @typescript-eslint/no-unsafe-function-type
export const getTypeFunction = (fn: Function): keyof typeof function_constructors => {
	if(typeof fn !== 'function') throw new Error('invalid arguments');
	//@ts-ignore
	for(const type in function_constructors) if(function_constructors[type] === fn.constructor) return type;
	throw new Error('invalid arguments');
};


export const Fn = (fn: Fn) => {
	const name = fn.name;
	let str = fn.toString();

	const r = { fn, str, name, async: false, generator: false } as {
		fn: Fn;
		str: string;
		type: 'arrow' | 'method' | 'function';
		expname: string;
		name: string;
		code: string;
		async: boolean;
		generator: boolean;
		arguments: string;
	};

	r.async = str.startsWith('async ');
	if(r.async) str = str.replace(regexp`^async\s+`(), '');

	if(str.startsWith('function')) {
		r.type = 'function';

		const data = regexp`^function(\*?) ?(\w*?)\((.*?)\)\s*\{(.*)\}$`('s').exec(str)!;
		if(!data) throw new Error(`parse ${r.type} [${fn.toString()}]`);

		r.generator = Boolean(data[1]);
		r.expname = data[2];
		r.arguments = data[3];
		r.code = data[4];
	} else if(~str.search(fn.length === 1 ? regexp`^\(?\w+\)?`() : regexp`^\(.*?\)`())) {
		r.type = 'arrow';

		const data = regexp`^\(?(.*?)\)?\s*=>\s*\{?(.*?)\}?$`('s').exec(str)!;
		if(!data) throw new Error(`parse ${r.type} [${fn.toString()}]`);

		r.arguments = data[1];
		r.code = data[2];
	} else {
		r.type = 'method';

		const data = regexp`^(\*?)(.+)\((.*?)\)\s*\{(.*)\}$`('s').exec(str)!;
		if(!data) throw new Error(`parse ${r.type} [${fn.toString()}]`);

		r.generator = Boolean(data[1]);
		r.expname = data[2];
		r.arguments = data[3];
		r.code = data[4];
	}

	return r;
};


export const object = Object.assign(Object.create(Object) as typeof Object, {
	fullassign: <T extends object, Args extends (object | null)[]>(target: T, ...objects: Args) => {
		for(const obj of objects) {
			if(!obj) continue;

			const keys = Object.getOwnPropertyNames(obj);
			for(const key of keys) Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(obj, key)!);

			const symbols = Object.getOwnPropertySymbols(obj);
			for(const symbol of symbols) Object.defineProperty(target, symbol, Object.getOwnPropertyDescriptor(obj, symbol)!);
		}

		return target as object.assign<[T, ...Args]>;
	}
});


interface IMath extends Math {
	INF: number;
	TAU: number;
	degrees(x: number): number;
	radians(x: number): number;
	randomInt(a: number, b: number): number;
	randomFloat(a: number, b: number): number;
	mod(x: number, min?: number, max?: number): number;
	map(min: number, max: number, c: number): number;
	clamp(min: number, x: number, max: number): number;
	floorToZero(x: number): number;
	ceilToZero(x: number): number;
}

export const math: Readonly<IMath> = Object.create(null);

for(const id of Object.getOwnPropertyNames(Math)) (math as any)[id] = (Math as any)[id];

(math as IMath).INF = Infinity;
(math as IMath).TAU = math.PI*2;

(math as IMath).degrees = (x: number) => 180 / math.PI * x;
(math as IMath).radians = (x: number) => math.PI / 180 * x;

(math as IMath).randomInt = (a: number, b: number): number => math.floor(math.random() * (1+b - a) + a);
(math as IMath).randomFloat = (a: number, b: number): number => math.random() * (b - a) + a;

(math as IMath).mod = (x: number, min: number = -math.PI, max: number = math.PI) => {
	const range = max - min;
	const offset = ((x - min) % range + range) % range;
	return min + offset;
};

(math as IMath).map = (min: number, max: number, c: number) => (max-min) * c + min;
(math as IMath).clamp = (min: number, x: number, max: number): number => x < min ? min : x > max ? max : x;

(math as IMath).floorToZero = (x: number) => math.floor(math.abs(x)) * Math.sign(x);
(math as IMath).ceilToZero = (x: number) => math.ceil(math.abs(x)) * Math.sign(x);

Object.freeze(math);


export function delay(time?: number): Promise<void>;
export function delay<F extends Fn>(time?: number, cb?: F, ctx?: Fn.T<F>, ...args: Fn.A<F>): Promise<Fn.R<F>>;
export function delay<F extends Fn>(time: number = 0, cb?: F, ctx?: Fn.T<F>, ...args: Fn.A<F>): Promise<Fn.R<F> | void> {
	return new Promise<Fn.R<F>>(res => {
		const t = setTimeout(() => {
			clearTimeout(t);
			res(cb?.call(ctx, ...args));
		}, time);
	});
}


export function* prototype_chain(o: any, to: any = null, incl: boolean = true): Generator<any> {
	let p = o;
	if(incl) while(p !== to && (p = Object.getPrototypeOf(p))) yield p;
	else while((p = Object.getPrototypeOf(p)) && p !== to) yield p;
}

export function* constructor_chain(o: any, to: any = null, incl: boolean = true): Generator<any> {
	if(!o?.constructor) return;

	for(const c of prototype_chain(o, to?.prototype || null, incl)) {
		hasOwnProperty.call(c, 'constructor') ? yield c.constructor : null;
	}
}


export type namespace = Record<PropertyKey, any>;
export interface NameSpace {
	new (): namespace;
	new (namespace: namespace): namespace;
	(): namespace;
	(namespace: namespace): namespace;

	hasOwn: (o: any, k: PropertyKey) => boolean;
	getOwn: (o: any, k: PropertyKey) => any;
}
//@ts-ignore
export const NameSpace: NameSpace = function(namespace: namespace | null = null): namespace {
	return Object.create(namespace);
};

Object.defineProperty(NameSpace, 'hasOwn', {
	enumerable: true, configurable: true,
	value: (o: any, k: PropertyKey): any => hasOwnProperty.call(o, k)
});

Object.defineProperty(NameSpace, 'getOwn', {
	enumerable: true, configurable: true,
	value: (o: any, k: PropertyKey): any => hasOwnProperty.call(o, k) ? o[k] : void 0
});

Object.defineProperty(NameSpace, Symbol.hasInstance, {
	configurable: true,
	value: (o: namespace) => !(o instanceof Object)
});


export type symbolspace = Record<PropertyKey, symbol>;
type s = ((id: PropertyKey) => symbol) & { space: symbolspace };
export interface SymbolSpace {
	new (): s;
	new (symbolspace: symbolspace): s;
	(): s;
	(symbolspace: symbolspace): s;
}

//@ts-ignore
export const SymbolSpace: SymbolSpace = function(symbolspace: any = null) {
	const space: symbolspace = Object.create(symbolspace);
	const s = (id: PropertyKey) => space[id] || (space[id] = Symbol(id.toString()));
	s.space = space;
	return s;
};


type Image = HTMLImageElement;

type cb_t = (ctx: OffscreenCanvasRenderingContext2D, w: number, h: number) => void;

interface generateImage_t {
	(w: number, h: number, cb: cb_t, p?: ImageEncodeOptions, isBlob?: false): Promise<Image>;
	(w: number, h: number, cb: cb_t, p: ImageEncodeOptions, isBlob: true): Promise<Blob>;
	(w: number, h: number, cb: cb_t, p?: ImageEncodeOptions, isBlob?: boolean): Promise<Image> | Promise<Blob>;
	pool?: OffscreenCanvas[];
	maxPool: number;
}

let activeCount = 0;
const waiters: Array<(canvas: OffscreenCanvas) => void> = [];

export const generateImage: generateImage_t = Object.assign(
	async (w: number, h: number, cb: cb_t, p?: ImageEncodeOptions, isBlob: boolean = false): Promise<any> => {
		const pool = generateImage.pool || (generateImage.pool = []);

		let canvas = pool.pop();

		if(canvas) activeCount++;
		else if(activeCount < generateImage.maxPool) {
			activeCount++;
			canvas = new OffscreenCanvas(w, h);
		} else canvas = await new Promise<OffscreenCanvas>(res => waiters.push(res));

		let blob: Blob;

		try {
			const ctx = canvas.getContext('2d')!;
			canvas.width = w;
			canvas.height = h;

			cb(ctx, w, h);

			blob = await canvas.convertToBlob(p);
		} finally {
			const next = waiters.shift();

			if(next) next(canvas);
			else {
				activeCount--;
				canvas.width = 1;
				canvas.height = 1;

				if(pool.length < generateImage.maxPool) pool.push(canvas);
			}
		}

		if(isBlob) return blob;

		const url = URL.createObjectURL(blob);

		return new Promise<Image>((res, rej) => {
			const img = new Image(w, h);
			img.src = url;
			img.onload = () => {
				URL.revokeObjectURL(url);
				res(img);
			};
			img.onerror = e => {
				URL.revokeObjectURL(url);
				rej(e);
			};
		});
	}, { maxPool: 8 });


export const loadImage = (src: string, w?: number, h?: number): Promise<Image> => new Promise((res, rej) => {
	const el = new Image(w, h);
	el.src = src;
	el.onload = () => res(el);
	el.onerror = () => rej(new Error(`Image loading error (${src})`));
});

export const loadScript = (src: string, p: {
	parent?: HTMLElement;
	async?: boolean;
	force?: boolean;
} = {}): Promise<void> => new Promise((res, rej) => {
	const url = new URL(src, location.origin).href;
	if(!p.force && Array.prototype.some.call(document.querySelectorAll('script'), i => i.src === url)) return res();

	const parent: HTMLElement = p.parent || document.querySelector('head')!;

	const script = document.createElement('script');
	script.type = 'text/javascript';
	script.async = p.async || false;
	script.src = src;

	parent.append(script);

	script.onload = () => res();
	script.onerror = e => rej(e);
});
