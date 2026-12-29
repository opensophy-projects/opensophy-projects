import { describe, expect, it } from 'vitest';
import { coverFor } from '$lib/content/publication-cover';

describe('publication covers', () => {
	it('keeps saved designs even when a slug matches a topic', () => {
		for (let motif = 0; motif < 20; motif++) {
			const cover = coverFor('linux-hardening', motif);
			expect(cover.motif).toBe(motif);
			expect(Boolean(cover.symbol)).toBe(motif >= 10);
		}
	});
	it('matches topics and keeps the fallback stable', () => {
		expect(coverFor('ngfw', undefined).motif).toBe(10);
		expect(coverFor('development', undefined).motif).toBe(11);
		expect(coverFor('general', 99)).toEqual(coverFor('general', undefined));
	});
});
