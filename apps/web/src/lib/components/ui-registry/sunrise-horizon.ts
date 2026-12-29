export type HorizonVariant = 'full' | 'glow';

export type HorizonOptions = {
	variant?: HorizonVariant;
	revealOnHover?: boolean;
	colors?: [string, string];
	backgroundColor?: string;
	horizon?: number;
	curvature?: number;
	sunPosition?: number;
	sunrise?: number;
	spread?: number;
	atmosphere?: number;
	thickness?: number;
	rim?: number;
	flare?: number;
	airglow?: number;
	clouds?: number;
	stars?: number;
	aurora?: number;
	autoAurora?: boolean;
	speed?: number;
	drift?: number;
	parallax?: number;
	grain?: number;
	interactive?: boolean;
	intro?: boolean;
	paused?: boolean;
	dpr?: number;
};

export type HorizonHandle = {
	update(options: HorizonOptions): void;
	bloom(x?: number, strength?: number): void;
	replay(): void;
	destroy(): void;
};

export const defaults: Required<HorizonOptions> = {
	variant: 'full',
	revealOnHover: false,
	colors: ['#ff9ffc', '#5227ff'],
	backgroundColor: '#07060a',
	horizon: 0.72,
	curvature: 1,
	sunPosition: 0.15,
	sunrise: 1,
	spread: 0.4,
	atmosphere: 1,
	thickness: 1,
	rim: 1,
	flare: 1,
	airglow: 0.5,
	clouds: 0.5,
	stars: 0.5,
	aurora: 1,
	autoAurora: false,
	speed: 0.5,
	drift: 0.5,
	parallax: 0.5,
	grain: 0.25,
	interactive: true,
	intro: true,
	paused: false,
	dpr: 2
};

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;

const FRAG = `precision highp float;
uniform vec2 res, mouse;
uniform float time, reveal;
uniform vec3 warm, cool, bg;
uniform float horizon, curvature, sunPos, sunrise, spread, atmo, thick, rim, flare, airglow, clouds, stars, grain;
uniform float glowOnly, hoverReveal;
uniform vec3 rays[6]; // x, age, strength

float hash(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+1.),f.x), f.y); }
float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<5;i++){ v+=a*noise(p); p*=2.03; a*=.5; } return v; }

void main(){
  vec2 uv = gl_FragCoord.xy / res;
  float asp = res.x / res.y;
  vec2 p = vec2((uv.x-.5)*asp, uv.y) + mouse*vec2(.015,.012);
  float top = 1.-horizon;
  float R = max(asp,1.) * 1.15 / max(curvature,.05);
  vec2 c = vec2(mouse.x*.03, top-R);
  float d = length(p-c) - R;          // >0 sky, <0 planet
  float sx = sunPos*.5*asp;
  float dx = (p.x - sx) / max(asp,.6);
  float sun = exp(-dx*dx/(.02+spread*spread*.9));
  float light = mix(.22, 1., sun) * reveal;
  float sky = smoothstep(-.002,.002,d);
  float h = max(d,0.);

  if (glowOnly > 0.5) {
    float gt = max(thick,.05);
    float core = exp(-abs(d)/(.0028*gt));
    float halo = exp(-abs(d)/(.014*gt));
    float haze = exp(-max(d,0.)/(.085*gt)) * smoothstep(-.002,.004,d);
    float sunBoost = mix(.72,1.18,sun);
    float sunGlow = exp(-pow((p.x - sx)/(.12 + spread*.35),2.));
    float strength = core * max(rim,0.) + halo * (.28 + max(rim,0.)*.22)
      + haze * max(atmo,0.) * .42;
    strength += sunGlow * halo * max(flare,0.) * sunrise * .65;
    strength = clamp(strength * sunBoost * hoverReveal, 0., 1.);
    vec3 accent = mix(cool, warm, clamp(.12 + sun*.72, 0., 1.));
    gl_FragColor = vec4(accent * strength, strength);
    return;
  }

  vec3 col = bg;

  // stars
  vec2 g = p*res.y/7.; vec2 id = floor(g);
  float s = step(.987,hash(id)) * smoothstep(.35,0.,length(fract(g)-.5));
  col += s * stars * sky * smoothstep(.05,.4,h) * (.6+.4*sin(time*2.+hash(id+3.)*40.));

  // atmosphere
  float t = max(thick,.05);
  vec3 a = cool * exp(-h/(.17*t)) * .75 + warm * exp(-h/(.045*t)) * .9
         + vec3(1.,.9,1.) * exp(-h/(.012*t)) * .5*sun;
  float streak = .75 + .5*fbm(vec2(atan(p.x-c.x,p.y-c.y)*R*22., time*.15));
  col += a * streak * light * atmo * sky;
  col += cool * exp(-pow((h-.11*t)/.012,2.)) * airglow * .25 * light * sky;

  // aurora
  float ang = atan(p.x-c.x,p.y-c.y)*R;
  for(int i=0;i<6;i++){
    vec3 r = rays[i];
    if(r.z<=0.) continue;
    float life = smoothstep(0.,.8,r.y) * (1.-smoothstep(2.5,5.5,r.y));
    float wx = (p.x - r.x + .03*sin(h*14.+time+float(i))) / (.07+r.y*.025);
    float curtain = .25 + 1.5*pow(noise(vec2(ang*70.+float(i)*9., time*.6)),2.);
    col += mix(warm,cool,smoothstep(0.,.3,h)) * exp(-wx*wx) * curtain
         * exp(-h/(.12+.06*min(r.y,2.))) * life * r.z * .8 * sky;
  }

  // planet surface
  float depth = max(-d,0.);
  vec3 ground = bg*.6 + mix(cool,warm,.4) * exp(-depth/.09) * .28 * light;
  float n = fbm(vec2(ang*7. + time*.03, depth*38.));
  ground += warm * smoothstep(.45,.8,n) * exp(-depth/.07) * sun * clouds * .45 * reveal;

  // rim + sun flare
  vec3 rimAdd = mix(warm,vec3(1.),sun*.8) * exp(-abs(d)/.0028) * rim * light;
  vec2 sp = vec2(sx, c.y + sqrt(max(R*R-(sx-c.x)*(sx-c.x),0.)));
  vec2 q = p - sp;
  float glare = exp(-length(q*vec2(1.,3.))/.07)*.7 + exp(-abs(q.y)/.004)*exp(-abs(q.x)/.22)*.35;
  rimAdd += mix(warm,vec3(1.),.6) * glare * flare * sunrise * reveal;
  ground += rimAdd;

  vec3 skyOut = bg + (1. - exp(-max(col - bg + rimAdd, 0.)*1.35)); // tonemap additions over bg
  vec3 outCol = mix(ground, skyOut, sky);
  outCol += (hash(gl_FragCoord.xy + fract(time))-.5) * grain * .12 * (.25+outCol);
  gl_FragColor = vec4(clamp(outCol,0.,1.),1.);
}`;

const rgb = (hex: string): [number, number, number] => {
	let h = (hex || '#000000').replace('#', '');
	if (h.length === 3) h = h.replace(/./g, (c) => c + c);
	const n = parseInt(h.slice(0, 6), 16);
	if (Number.isNaN(n)) return [0, 0, 0];
	return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

export function createHorizon(canvas: HTMLCanvasElement, options: HorizonOptions = {}): HorizonHandle {
	let o: Required<HorizonOptions> = { ...defaults, ...options };
	const gl = canvas.getContext('webgl', { antialias: false });
	if (!gl) {
		canvas.style.background = o.backgroundColor;
		return {
			update(p) {
				o = { ...o, ...p };
				canvas.style.background = o.backgroundColor;
			},
			bloom() { /* No WebGL renderer is available. */ },
			replay() { /* No WebGL renderer is available. */ },
			destroy() { /* No WebGL renderer is available. */ }
		};
	}

	const g = gl;
	const prog = g.createProgram();
	if (!prog) {
		return { update() { /* No WebGL renderer is available. */ }, bloom() { /* No WebGL renderer is available. */ }, replay() { /* No WebGL renderer is available. */ }, destroy() { /* No WebGL renderer is available. */ } };
	}
	for (const [type, src] of [
		[g.VERTEX_SHADER, VERT],
		[g.FRAGMENT_SHADER, FRAG]
	] as const) {
		const s = g.createShader(type);
		if (!s) continue;
		g.shaderSource(s, src);
		g.compileShader(s);
		if (!g.getShaderParameter(s, g.COMPILE_STATUS)) {
			throw new Error(g.getShaderInfoLog(s) ?? 'Horizon shader error');
		}
		g.attachShader(prog, s);
	}
	g.linkProgram(prog);
	g.useProgram(prog);
	g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
	g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
	g.enableVertexAttribArray(0);
	g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
	const u = (n: string) => g.getUniformLocation(prog, n);

	const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
	const rays = new Float32Array(18);
	const born = new Array<number>(6).fill(-99);
	let next = 0;
	let time = 0;
	let introAt = o.intro && !still ? 0 : -10;
	let autoAt = 2;
	let last = performance.now();
	let frame = 0;
	let mx = 0;
	let my = 0;
	let tx = 0;
	let ty = 0;
	let hoverReveal = o.revealOnHover ? 0 : 1;
	let hoverTarget = hoverReveal;
	let pointerInside = false;

	const syncHoverTarget = () => {
		hoverTarget = o.revealOnHover ? (pointerInside ? 1 : 0) : 1;
	};

	function bloom(x = Math.random(), strength = 1) {
		const asp = canvas.clientWidth / canvas.clientHeight;
		rays[next * 3] = (x - 0.5) * asp;
		rays[next * 3 + 2] = strength * (o.aurora ?? 1);
		born[next] = time;
		next = (next + 1) % 6;
	}

	function draw(now: number) {
		const dt = Math.min((now - last) / 1000, 0.05);
		last = now;
		if (!o.paused && !still) time += dt * (0.3 + o.speed * 1.4);
		hoverReveal += (hoverTarget - hoverReveal) * (1 - Math.exp(-dt * 6));
		const k = Math.min(Math.max((time - introAt) / 3, 0), 1);
		const reveal = still ? 1 : k * k * (3 - 2 * k);
		if (o.autoAurora && !o.paused && time > autoAt) {
			bloom(0.15 + Math.random() * 0.7);
			autoAt = time + 3;
		}
		for (let i = 0; i < 6; i++) rays[i * 3 + 1] = time - born[i];
		mx += (tx - mx) * 0.04;
		my += (ty - my) * 0.04;

		const r = Math.min(devicePixelRatio || 1, o.dpr);
		const w = Math.round(canvas.clientWidth * r);
		const h = Math.round(canvas.clientHeight * r);
		if (w > 0 && h > 0 && (canvas.width !== w || canvas.height !== h)) {
			canvas.width = w;
			canvas.height = h;
			g.viewport(0, 0, w, h);
		}

		g.uniform2f(u('res'), w, h);
		g.uniform2f(u('mouse'), mx * o.parallax, my * o.parallax);
		g.uniform1f(u('time'), time);
		g.uniform1f(u('reveal'), reveal);
		g.uniform3fv(u('warm'), rgb(o.colors[0]));
		g.uniform3fv(u('cool'), rgb(o.colors[1]));
		g.uniform3fv(u('bg'), rgb(o.backgroundColor));
		g.uniform1f(u('glowOnly'), o.variant === 'glow' ? 1 : 0);
		g.uniform1f(u('hoverReveal'), hoverReveal);
		g.uniform1f(u('sunPos'), o.sunPosition + Math.sin(time * 0.15) * o.drift * 0.12);
		g.uniform1f(u('atmo'), o.atmosphere);
		g.uniform1f(u('thick'), o.thickness);
		for (const n of [
			'horizon',
			'curvature',
			'sunrise',
			'spread',
			'rim',
			'flare',
			'airglow',
			'clouds',
			'stars',
			'grain'
		] as const)
			g.uniform1f(u(n), o[n]);
		g.uniform3fv(u('rays[0]'), rays);
		g.drawArrays(g.TRIANGLES, 0, 3);
		frame = requestAnimationFrame(draw);
	}

	const pos = (e: PointerEvent) => {
		const b = canvas.getBoundingClientRect();
		return [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height];
	};
	const move = (e: PointerEvent) => {
		if (!o.interactive) return;
		const [x, y] = pos(e);
		tx = x * 2 - 1;
		ty = 1 - y * 2;
	};
	const leave = () => {
		tx = 0;
		ty = 0;
	};
	const down = (e: PointerEvent) => {
		if (o.interactive) bloom(pos(e)[0]);
	};
	const trackHover = (e: PointerEvent) => {
		if (o.revealOnHover) {
			const b = canvas.getBoundingClientRect();
			pointerInside =
				e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && e.clientY <= b.bottom;
		}
		syncHoverTarget();
	};
	const clearHover = () => {
		pointerInside = false;
		syncHoverTarget();
	};
	canvas.addEventListener('pointermove', move);
	canvas.addEventListener('pointerleave', leave);
	canvas.addEventListener('pointerdown', down);
	window.addEventListener('pointermove', trackHover, { passive: true });
	document.documentElement.addEventListener('pointerleave', clearHover);
	window.addEventListener('blur', clearHover);
	syncHoverTarget();
	frame = requestAnimationFrame(draw);

	return {
		update(p) {
			o = { ...o, ...p };
			syncHoverTarget();
		},
		bloom,
		replay() {
			introAt = time;
		},
		destroy() {
			cancelAnimationFrame(frame);
			canvas.removeEventListener('pointermove', move);
			canvas.removeEventListener('pointerleave', leave);
			canvas.removeEventListener('pointerdown', down);
			window.removeEventListener('pointermove', trackHover);
			document.documentElement.removeEventListener('pointerleave', clearHover);
			window.removeEventListener('blur', clearHover);
			g.getExtension('WEBGL_lose_context')?.loseContext();
		}
	};
}
