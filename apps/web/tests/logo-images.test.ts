import { afterEach, expect, it, vi } from 'vitest';
import { loadImage } from '$lib/components/ui-registry/logo-webgl';

afterEach(() => {
	vi.restoreAllMocks();
});

it('shares concurrent WebGL texture requests and permits retries after failure', async () => {
	const images: HTMLImageElement[] = [];
	vi.spyOn(HTMLImageElement.prototype, 'src', 'set').mockImplementation(function (
		this: HTMLImageElement
	) {
		images.push(this);
	});

	const logo = loadImage('/logo-mark.webp');
	const progressLogo = loadImage('/logo-mark.webp');
	const mask = loadImage('/logo-progress-mask.webp');
	expect(logo).toBe(progressLogo);
	expect(images).toHaveLength(2);
	images[0].dispatchEvent(new Event('load'));
	images[1].dispatchEvent(new Event('error'));
	await expect(logo).resolves.toBe(images[0]);
	await expect(mask).rejects.toThrow('/logo-progress-mask.webp');

	const retry = loadImage('/logo-progress-mask.webp');
	expect(images).toHaveLength(3);
	images[2].dispatchEvent(new Event('load'));
	await expect(retry).resolves.toBe(images[2]);
});
