export namespace Path {
	export type Path = string;

	export const dirExp = /\/+/;
	export const fileExp = /\.(?!.*\.)/;

	export const isAbsolute = (src: Path): boolean => src.startsWith('/');
	export const isRelative = (src: Path): boolean => src.startsWith('./') || src.startsWith('../');
	export const isDefault = (src: Path): boolean => !(isAbsolute(src) || isRelative(src));
	export const isPassive = isDefault;

	export const isDirectory = (src: Path): boolean => src.endsWith('/');

	export const toSource = (path: string[]): string => typeof path === 'string' ? path : path.join('/');

	export const toArray = (src: Path | string[]): string[] => {
		if(typeof src !== 'string') return src;

		return src === '/' ? [''] : src.split(dirExp);
	};

	export const normalize = (src: Path, d: boolean = true) => {
		const path = toArray(src);
		const normalized = [];

		for(const i of path) {
			if(i === '..') normalized.pop();
			else if(i === '.') continue;
			else normalized.push(i);
		}

		if(isAbsolute(src) && normalized[0]) normalized.unshift('');
		if(d && isDirectory(src)) normalized.pop();

		return toSource(normalized);
	};

	export const relative = (src: Path, dir?: Path, d: boolean = true) => {
		const dira: string[] = dir ? toArray(dir) : [];

		const path = isAbsolute(src) ? [...toArray(src)] : [...toArray(dira), ...toArray(src)];

		return normalize(toSource(path), d);
	};

	export const file = (src: Path) => {
		const data: { filename: string, name: string, exp: string, dir: string, src: string } = {} as any;
		const path = toArray(src);

		data.filename = path.pop() || '';
		data.dir = path.length ? toSource(path)+'/' : '';
		data.src = data.dir+data.filename;

		const [name = '', exp = ''] = data.filename.split(fileExp);
		data.name = name;
		data.exp = exp;

		return data;
	};
}
