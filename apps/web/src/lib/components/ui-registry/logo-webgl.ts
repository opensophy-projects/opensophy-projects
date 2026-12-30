/**
 * Общий низкоуровневый код для логотипных WebGL-компонентов Svelosophy:
 * `LogoReveal` и `LogoLoader`. Оба рисуют один и тот же квадратный логотип
 * в прямоугольный контейнер и отличаются только шейдером, поэтому загрузка
 * текстур, компиляция программы и кадрирование вынесены сюда.
 *
 * Компоненты используют WebGL2 (GLSL ES 3.00) без сторонних библиотек:
 * интро сайта должно стартовать быстро даже на 3G, поэтому тяжёлый
 * three.js или ogl здесь не подходят. Если WebGL недоступен, компонент
 * сообщает об этом через `onError`, а вызывающая страница остаётся с
 * обычным изображением логотипа.
 */

/** Логотип по умолчанию — тот же файл, что использует шапка сайта. */
export const DEFAULT_LOGO_SRC = '/logo.png';

/**
 * Маска прогресса: её яркость задаёт порядок проявления пикселей.
 * Плоское серое поле, поэтому весит меньше двух килобайт.
 */
export const DEFAULT_LOGO_MASK_SRC = '/logo-progress-mask.webp';

/** Цвет логотипа по умолчанию — акцент сайта. */
export const DEFAULT_LOGO_COLOR = '#f43f5e';

/**
 * Вершинный шейдер: квадратный текстурированный квад, который масштабируется
 * и центрируется через `uScale` и `uOffset`.
 */
const VERTEX_SOURCE = `#version 300 es
in vec2 aPosition;
in vec2 aUv;
out vec2 vUv;

uniform vec2 uScale;
uniform vec2 uOffset;

void main() {
	vUv = aUv;
	gl_Position = vec4(aPosition * uScale + uOffset, 0.0, 1.0);
}`;

/**
 * Шесть вершин квадрата: позиция и текстурные координаты чередуются,
 * поэтому достаточно одного буфера.
 */
const QUAD_VERTICES = new Float32Array([
	// x, y, u, v
	-1, -1, 0, 0,
	1, -1, 1, 0,
	1, 1, 1, 1,
	-1, -1, 0, 0,
	1, 1, 1, 1,
	-1, 1, 0, 1
]);

/** Размер одной вершины в байтах: две координаты позиции и две UV. */
const VERTEX_STRIDE = 4 * Float32Array.BYTES_PER_ELEMENT;

export type LogoGeometry = {
	/** Индекс атрибута позиции. */
	position: number;
	/** Индекс атрибута текстурных координат. */
	uv: number;
	/** Буфер с вершинами квада. */
	buffer: WebGLBuffer;
};

// LogoReveal and LogoLoader request the same two textures during the intro.
const pendingImages = new Map<string, Promise<HTMLImageElement>>();
export function loadImage(src: string): Promise<HTMLImageElement> {
	const pending = pendingImages.get(src);
	if (pending) return pending;
	const request = new Promise<HTMLImageElement>((resolve, reject) => {
		const image = new Image();
		image.decoding = 'async';
		image.onload = () => resolve(image);
		image.onerror = () => reject(new Error(`Не удалось загрузить изображение: ${src}`));
		image.src = src;
	}).finally(() => pendingImages.delete(src));
	pendingImages.set(src, request);
	return request;
}

/** Компилирует шейдер и возвращает его либо `null` при ошибке. */
function compileShader(
	gl: WebGL2RenderingContext,
	type: number,
	source: string
): WebGLShader | null {
	const shader = gl.createShader(type);
	if (!shader) return null;

	gl.shaderSource(shader, source);
	gl.compileShader(shader);

	if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
		const log = gl.getShaderInfoLog(shader);
		gl.deleteShader(shader);
		console.error(`Ошибка компиляции шейдера: ${log ?? 'без описания'}`);
		return null;
	}

	return shader;
}

/** Создаёт программу из вершинного и фрагментного шейдеров. */
export function createProgram(
	gl: WebGL2RenderingContext,
	fragmentSource: string
): WebGLProgram | null {
	const vertex = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SOURCE);
	const fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);

	if (!vertex || !fragment) {
		if (vertex) gl.deleteShader(vertex);
		if (fragment) gl.deleteShader(fragment);
		return null;
	}

	const program = gl.createProgram();
	if (!program) {
		gl.deleteShader(vertex);
		gl.deleteShader(fragment);
		return null;
	}

	gl.attachShader(program, vertex);
	gl.attachShader(program, fragment);
	gl.linkProgram(program);

	// Шейдеры нужны только для линковки — освобождаем сразу.
	gl.deleteShader(vertex);
	gl.deleteShader(fragment);

	if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
		const log = gl.getProgramInfoLog(program);
		gl.deleteProgram(program);
		console.error(`Ошибка линковки программы: ${log ?? 'без описания'}`);
		return null;
	}

	return program;
}

/** Загружает изображение в текстуру. */
export function createTexture(
	gl: WebGL2RenderingContext, image: HTMLImageElement): WebGLTexture {
	const texture = gl.createTexture();
	if (!texture) throw new Error('Не удалось создать текстуру');

	gl.bindTexture(gl.TEXTURE_2D, texture);
	gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
	gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
	gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

	return texture;
}

/** Создаёт квад и находит позиции атрибутов. */
export function createGeometry(
	gl: WebGL2RenderingContext,
	program: WebGLProgram
): LogoGeometry | null {
	const buffer = gl.createBuffer();
	if (!buffer) return null;

	gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
	gl.bufferData(gl.ARRAY_BUFFER, QUAD_VERTICES, gl.STATIC_DRAW);

	const position = gl.getAttribLocation(program, 'aPosition');
	const uv = gl.getAttribLocation(program, 'aUv');

	if (position < 0 || uv < 0) {
		gl.deleteBuffer(buffer);
		return null;
	}

	return { position, uv, buffer };
}

/** Привязывает атрибуты квада к текущей программе. */
export function bindGeometry(
	gl: WebGL2RenderingContext,
	geometry: LogoGeometry
): void {
	gl.bindBuffer(gl.ARRAY_BUFFER, geometry.buffer);

	gl.enableVertexAttribArray(geometry.position);
	gl.vertexAttribPointer(geometry.position, 2, gl.FLOAT, false, VERTEX_STRIDE, 0);

	gl.enableVertexAttribArray(geometry.uv);
	gl.vertexAttribPointer(geometry.uv, 2, gl.FLOAT, false, VERTEX_STRIDE, 2 * Float32Array.BYTES_PER_ELEMENT);
}

/**
 * Подбирает масштаб квадратного логотипа под контейнер: логотип вписывается
 * по меньшей стороне и занимает `fill` доли этой стороны.
 */
export function fitLogo(
	width: number,
	height: number,
	fill = 0.95
): { scaleX: number; scaleY: number } {
	const min = Math.min(width, height);
	return {
		scaleX: (fill * min) / Math.max(1, width),
		scaleY: (fill * min) / Math.max(1, height)
	};
}

/** Переводит HEX-цвет в тройной вектор для шейдера. */
export function hexToRgb(hex: string): [number, number, number] {
	const normalized = (hex || '').replace('#', '').trim();
	const full =
		normalized.length === 3
			? normalized
					.split('')
					.map((char) => char + char)
					.join('')
			: normalized.padEnd(6, '0').slice(0, 6);

	const value = Number.parseInt(full, 16);
	if (Number.isNaN(value)) return [1, 1, 1];

	return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
}

/** Плавная кривая появления (ease-in-out cubic). */
export function easeInOutCubic(value: number): number {
	const clamped = Math.min(1, Math.max(0, value));
	return clamped < 0.5
		? 4 * clamped * clamped * clamped
		: 1 - Math.pow(-2 * clamped + 2, 3) / 2;
}

/** Ограничивает значение диапазоном. */
export function clamp(value: number, min = 0, max = 1): number {
	return Math.min(max, Math.max(min, value));
}
