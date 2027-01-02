import { Vector2 } from './Vector2.js';
import { Event, EventDispatcher } from './events.js';


export class TouchesController extends EventDispatcher {
	public '@init' = new Event<TouchesController, [el: TouchesController['el'], filter: TouchesController['filter']]>(this);
	public '@destroy' = new Event<TouchesController, []>(this);
	public '@destroyed' = new Event<TouchesController, []>(this);

	public static DOWN_TIME = 300;
	public static CLICK_TIME = 300;
	public static CLICK_GAP = 30;

	public touches: Touch[] = [];
	protected active = new Map<number, Touch>();

	public '@touchstart' = new Event<TouchesController, [
		touch: Touch, e_touch: globalThis.Touch, touches: TouchesController, e: TouchEvent]>(this);
	public '@touchend' = new Event<TouchesController, [
		touch: Touch, touches: TouchesController, e: TouchEvent]>(this);
	public '@touchmove' = new Event<TouchesController, [
		touch: Touch, e_touch: globalThis.Touch, touches: TouchesController, e: TouchEvent]>(this);

	public '@touchclick' = new Event<TouchesController, [touch: Touch, touches: TouchesController, e: TouchEvent]>(this);
	public '@touchdblclick' = new Event<TouchesController, [touch: Touch, touches: TouchesController, e: TouchEvent]>(this);

	public el: HTMLElement | null = null;
	public filter: (e: TouchEvent) => boolean = () => true;

	public init(el: NonNullable<TouchesController['el']>, filter: TouchesController['filter'] = this.filter): this {
		if(this.el) return this;
		this.el = el;

		this.el.addEventListener('touchstart', this._onTouchStart, { passive: true });
		this.el.addEventListener('touchend', this._onTouchEnd, { passive: true });
		this.el.addEventListener('touchcancel', this._onTouchEnd, { passive: true });
		this.el.addEventListener('touchmove', this._onTouchMove, { passive: true });

		this['@init'].emit(el, filter);

		return this;
	}

	public destroy(): this {
		if(!this.el) return this;

		this['@destroy'].emit();

		this.el.removeEventListener('touchstart', this._onTouchStart);
		this.el.removeEventListener('touchend', this._onTouchEnd);
		this.el.removeEventListener('touchcancel', this._onTouchEnd);
		this.el.removeEventListener('touchmove', this._onTouchMove);

		for(let i = 0; i < this.touches.length; i++) this.touches[i].destroy();
		this.active.clear();

		this.el = null;

		this['@destroyed'].emit();

		return this;
	}

	protected _onTouchStart = (e: TouchEvent) => {
		if(!this.el || !this.filter(e)) return;

		const box = this.el.getBoundingClientRect();

		for(let i = 0; i < e.changedTouches.length; i++) {
			const eTouch = e.changedTouches[i];
			const id = eTouch.identifier;

			if(this.active.has(id)) continue;

			let tTouch = this.touches.find(t => !t.isActive);
			if(!tTouch) {
				tTouch = new Touch(this.touches.length);
				this.touches.push(tTouch);
			}

			this.active.set(id, tTouch);

			const x = eTouch.pageX - box.left;
			const y = eTouch.pageY - box.top;

			tTouch.up = false;
			tTouch.down = true;

			tTouch.downTime = 0;

			tTouch.moved = false;

			tTouch.fD = true;
			tTouch.fP = true;

			tTouch.b[0] = tTouch.p[0] = tTouch.pos[0] = x;
			tTouch.b[1] = tTouch.p[1] = tTouch.pos[1] = y;
			tTouch.s[0] = 0;
			tTouch.s[1] = 0;

			tTouch.isActive = true;

			tTouch['@start'].emit(tTouch, eTouch, this, e);
			this['@touchstart'].emit(tTouch, eTouch, this, e);
		}
	};

	protected _onTouchEnd = (e: TouchEvent) => {
		if(!this.el || !this.filter(e)) return;

		for(let i = 0; i < e.changedTouches.length; i++) {
			const id = e.changedTouches[i].identifier;
			const tTouch = this.active.get(id);
			if(!tTouch) continue;

			this.active.delete(id);

			tTouch.fU = true;
			tTouch.fD = false;

			tTouch.up = true;
			tTouch.down = false;

			tTouch.upTime = 0;

			if(!tTouch.moved) tTouch.fC = true;

			if(tTouch.fC && tTouch.downTime <= TouchesController.CLICK_TIME && tTouch.upTime <= TouchesController.CLICK_GAP) {
				tTouch.clickCount++;
			} else tTouch.clickCount = 0;

			tTouch['@end'].emit(tTouch, this, e);
			if(tTouch.clickCount) tTouch['@click'].emit(tTouch, this, e);
			if(tTouch.clickCount === 2) tTouch['@dblclick'].emit(tTouch, this, e);

			this['@touchend'].emit(tTouch, this, e);
			if(tTouch.clickCount) this['@touchclick'].emit(tTouch, this, e);
			if(tTouch.clickCount === 2) this['@touchdblclick'].emit(tTouch, this, e);

			tTouch.isActive = false;
		}
	};

	protected _onTouchMove = (e: TouchEvent) => {
		if(!this.el || !this.filter(e)) return;

		const box = this.el.getBoundingClientRect();

		for(let i = 0; i < e.changedTouches.length; i++) {
			const eTouch = e.changedTouches[i];
			const tTouch = this.active.get(eTouch.identifier);
			if(!tTouch) continue;

			const x = eTouch.pageX - box.left;
			const y = eTouch.pageY - box.top;

			if(tTouch.pos[0] !== x || tTouch.pos[1] !== y) {
				tTouch.pos[0] = x;
				tTouch.pos[1] = y;

				tTouch.fM = true;
				tTouch.moved = true;

				tTouch.s[0] = tTouch.pos[0] - tTouch.p[0];
				tTouch.s[1] = tTouch.pos[1] - tTouch.p[1];
				tTouch.p[0] = tTouch.pos[0];
				tTouch.p[1] = tTouch.pos[1];

				tTouch['@move'].emit(tTouch, eTouch, this, e);
				this['@touchmove'].emit(tTouch, eTouch, this, e);
			}
		}
	};

	public isDown() { return this.touches.some(i => i.isDown()); }
	public isPress() { return this.touches.some(i => i.isPress()); }
	public isUp() { return this.touches.some(i => i.isUp()); }
	public isMove() { return this.touches.some(i => i.isMove()); }
	public isClick(time: number = TouchesController.CLICK_TIME, gap: number = TouchesController.CLICK_GAP) {
		return this.touches.some(i => i.isClick(time, gap));
	}
	public isdblClick() { return this.touches.some(i => i.isdblClick()); }
	public isTimeDown(time: number) { return this.touches.some(i => i.isTimeDown(time)); }

	public findTouch(cb = (touch: Touch) => touch.isPress()) { return this.touches.find(t => cb(t)) || null; }
	public nullify(dt: number) { for(let i = 0; i < this.touches.length; i++) this.touches[i].nullify(dt); }

	public *[Symbol.iterator]() {
		for(let i = 0; i < this.touches.length; i++) if(this.touches[i].isActive) yield this.touches[i];
	}

	public override get [Symbol.toStringTag]() { return 'TouchesController'; }
}


export class Touch extends EventDispatcher {
	public id: number;
	public isActive: boolean = false;

	public '@start' = new Event<Touch, [
		touch: Touch, e_touch: globalThis.Touch, touches: TouchesController, e: TouchEvent]>(this);
	public '@end' = new Event<Touch, [
		t: Touch, touches: TouchesController, e: TouchEvent]>(this);
	public '@move' = new Event<Touch, [
		touch: Touch, e_touch: globalThis.Touch, touches: TouchesController, e: TouchEvent]>(this);

	public '@click' = new Event<Touch, [touch: Touch, touches: TouchesController, e: TouchEvent]>(this);
	public '@dblclick' = new Event<Touch, [touch: Touch, touches: TouchesController, e: TouchEvent]>(this);

	public pos = new Vector2();
	/** speed */
	public s = new Vector2();
	/** fix prev position */
	public p = new Vector2();
	/** fix start position */
	public b = new Vector2();

	/** flag down */
	public fD: boolean = false;
	/** flag press */
	public fP: boolean = false;
	/** flag up */
	public fU: boolean = false;
	/** flag move */
	public fM: boolean = false;
	/** flag click */
	public fC: boolean = false;

	public clickCount: number = 0;

	public up: boolean = true;
	public upTime: number = 0;

	public down: boolean = false;
	public downTime: number = 0;

	public moved: boolean = false;

	constructor(id: number) {
		super();

		this.id = id;
	}

	public get speed() { return this.s.module; }
	/** relative position */
	public get d() { return this.pos.new().sub(this.b); }
	public get dx() { return this.pos.x - this.b.x; }
	public get dy() { return this.pos.y - this.b.y; }
	public get beeline() { return Math.sqrt(this.dx**2 + this.dy**2); }

	public isMoved() { return this.moved; }

	public isDown() { return this.fD; }
	public isPress() { return this.fP; }
	public isUp() { return this.fU; }
	public isMove() { return this.fM; }

	public isClick(time: number = TouchesController.CLICK_TIME, gap: number = TouchesController.CLICK_GAP) {
		return this.fC && this.downTime <= time && this.upTime <= gap;
	}
	public isdblClick() { return this.fC && this.clickCount === 2; }

	public isTimeDown(time: number = TouchesController.DOWN_TIME) { return !this.moved && this.down && this.downTime >= time; }

	public nullify(dt: number) {
		if(this.up) this.upTime += dt;
		if(this.down) this.downTime += dt;

		if(this.downTime > TouchesController.CLICK_TIME || this.upTime > TouchesController.CLICK_GAP) this.clickCount = 0;
		this.fP = this.fU = this.fM = this.fC = false;
	}


	public destroy() {}


	public override get [Symbol.toStringTag]() { return 'Touch'; }
}
