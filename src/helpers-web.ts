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
