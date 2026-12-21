import { describe, expect, it, vi, afterEach } from 'vitest';
import {
	bindGeometry,
	clamp,
	createGeometry,
	createProgram,
	createTexture,
	easeInOutCubic,
	fitLogo,
	hexToRgb,
	loadImage
} from '$lib/components/ui-registry/logo-webgl';
import { bufferLine } from '$lib/components/charts/buffer-line';
import { createRectCache } from '$lib/components/rect-cache';
import { canRunHeavyEffects } from '$lib/utils/perf';
import {
	shortMonth,
	monthlyData
} from '$lib/components/charts/chart-demo-data';

afterEach(() => {
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
});

describe('WebGL resource lifecycle', () => {
	function fakeGl() {
		const gl = {
			VERTEX_SHADER: 1,
			FRAGMENT_SHADER: 2,
			COMPILE_STATUS: 3,
			LINK_STATUS: 4,
			TEXTURE_2D: 5,
			ARRAY_BUFFER: 6,
			FLOAT: 7,
			STATIC_DRAW: 8,
			createShader: vi.fn((): WebGLShader | null => ({})),
			shaderSource: vi.fn(),
			compileShader: vi.fn(),
			getShaderParameter: vi.fn(() => true),
			getShaderInfoLog: vi.fn(() => null),
			deleteShader: vi.fn(),
			createProgram: vi.fn((): WebGLProgram | null => ({})),
			attachShader: vi.fn(),
			linkProgram: vi.fn(),
			getProgramParameter: vi.fn(() => true),
			getProgramInfoLog: vi.fn(() => null),
			deleteProgram: vi.fn(),
			createTexture: vi.fn((): WebGLTexture | null => ({})),
			bindTexture: vi.fn(),
			pixelStorei: vi.fn(),
			texImage2D: vi.fn(),
			texParameteri: vi.fn(),
			createBuffer: vi.fn((): WebGLBuffer | null => ({})),
			bindBuffer: vi.fn(),
			bufferData: vi.fn(),
			getAttribLocation: vi.fn().mockReturnValueOnce(0).mockReturnValueOnce(1),
			deleteBuffer: vi.fn(),
			enableVertexAttribArray: vi.fn(),
			vertexAttribPointer: vi.fn()
		};
		return { calls: gl, context: gl as unknown as WebGL2RenderingContext };
	}
	it('links a program, releases shaders, uploads a texture and binds valid geometry', () => {
		const { calls, context } = fakeGl();
		const program = createProgram(context, 'fragment shader');
		expect(program).not.toBeNull();
		expect(calls.linkProgram).toHaveBeenCalledOnce();
		expect(calls.deleteShader).toHaveBeenCalledTimes(2);
		expect(
			createTexture(context, document.createElement('img'))
		).not.toBeNull();
		expect(calls.texImage2D).toHaveBeenCalledOnce();
		if (!program) throw new Error('test program unavailable');
		const geometry = createGeometry(context, program);
		if (!geometry) throw new Error('test geometry unavailable');
		expect(geometry.position).toBe(0);
		expect(geometry.uv).toBe(1);
		bindGeometry(context, geometry);
		expect(calls.vertexAttribPointer).toHaveBeenCalledTimes(2);
	});
	it('cleans up after missing or failed shader/program/buffer allocations', () => {
		vi.spyOn(console, 'error').mockImplementation(() => undefined);
		const first = fakeGl();
		first.calls.createShader.mockReturnValueOnce(
			null
		);
		expect(createProgram(first.context, 'fragment')).toBeNull();
		expect(first.calls.deleteShader).toHaveBeenCalledOnce();
		const compile = fakeGl();
		compile.calls.getShaderParameter.mockReturnValueOnce(false);
		expect(createProgram(compile.context, 'fragment')).toBeNull();
		expect(compile.calls.deleteShader).toHaveBeenCalledTimes(2);
		const allocation = fakeGl();
		allocation.calls.createProgram.mockReturnValueOnce(
			null
		);
		expect(createProgram(allocation.context, 'fragment')).toBeNull();
		expect(allocation.calls.deleteShader).toHaveBeenCalledTimes(2);
		const link = fakeGl();
		link.calls.getProgramParameter.mockReturnValueOnce(false);
		expect(createProgram(link.context, 'fragment')).toBeNull();
		expect(link.calls.deleteProgram).toHaveBeenCalledOnce();
		const buffer = fakeGl();
		buffer.calls.createBuffer.mockReturnValueOnce(
			null
		);
		expect(createGeometry(buffer.context, {})).toBeNull();
		const invalid = fakeGl();
		invalid.calls.getAttribLocation
			.mockReset()
			.mockReturnValueOnce(0)
			.mockReturnValueOnce(-1);
		expect(createGeometry(invalid.context, {})).toBeNull();
		expect(invalid.calls.deleteBuffer).toHaveBeenCalledOnce();
		const texture = fakeGl();
		texture.calls.createTexture.mockReturnValueOnce(
			null
		);
		expect(() =>
			createTexture(texture.context, document.createElement('img'))
		).toThrow();
	});
	it('loads images and reports load errors', async () => {
		class TestImage {
			decoding = '';
			onload?: () => void;
			onerror?: () => void;
			set src(value: string) {
				if (value === 'ok') this.onload?.();
				else this.onerror?.();
			}
		}
		vi.stubGlobal('Image', TestImage);
		expect(await loadImage('ok')).toBeInstanceOf(TestImage);
		await expect(loadImage('missing')).rejects.toThrow('missing');
	});
	it('fits and colors the logo and bounds animation values', () => {
		expect(fitLogo(200, 100, 1)).toEqual({ scaleX: 0.5, scaleY: 1 });
		expect(fitLogo(0, 0)).toEqual({ scaleX: 0, scaleY: 0 });
		expect(hexToRgb('#f00')).toEqual([1, 0, 0]);
		expect(hexToRgb('00ff00')).toEqual([0, 1, 0]);
		expect(hexToRgb('invalid')).toEqual([1, 1, 1]);
		expect(easeInOutCubic(-1)).toBe(0);
		expect(easeInOutCubic(0.5)).toBe(0.5);
		expect(easeInOutCubic(3)).toBe(1);
		expect(clamp(20, 2, 5)).toBe(5);
	});
});

describe('rendering utilities', () => {
	it('updates and clears the buffered line', () => {
		const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
		Object.defineProperties(path, {
			getTotalLength: { value: () => 100 },
			getPointAtLength: { value: (length: number) => ({ x: length, y: 0 }) }
		});
		const action = bufferLine(path, { splitX: 30, d: 'M0 0 L100 0' });
		expect(
			Number(path.getAttribute('stroke-dasharray')?.split(' ')[0])
		).toBeCloseTo(30, 0);
		action.update({ splitX: null, d: '' });
		expect(path.hasAttribute('stroke-dasharray')).toBe(false);
	});
	it('refreshes a cached rectangle when the viewport changes', () => {
		const el = document.createElement('div');
		const rect = vi
			.spyOn(el, 'getBoundingClientRect')
			.mockReturnValue(new DOMRect(0, 0, 10, 10));
		const cache = createRectCache(el);
		expect(cache.current.width).toBe(10);
		rect.mockReturnValue(new DOMRect(0, 0, 20, 20));
		window.dispatchEvent(new Event('resize'));
		expect(cache.current.width).toBe(20);
		cache.destroy();
		rect.mockReturnValue(new DOMRect(0, 0, 30, 30));
		window.dispatchEvent(new Event('resize'));
		expect(cache.current.width).toBe(20);
	});
	it('uses lightweight rendering on small screens and preserves demo labels', () => {
		vi.stubGlobal('innerWidth', 390);
		vi.stubGlobal('innerHeight', 844);
		expect(canRunHeavyEffects()).toBe(false);
		expect(canRunHeavyEffects()).toBe(false);
		expect(shortMonth(monthlyData[0].month)).toBe('Янв');
	});
});
