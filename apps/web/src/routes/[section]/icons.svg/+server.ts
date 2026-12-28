import { error } from '@sveltejs/kit';
import { sectionNavigation } from '$lib/server/navigation';
import type { RequestHandler } from './$types';

export const prerender = true;
export const entries = () => Array.from(sectionNavigation.keys(), (section) => ({ section }));

export const GET: RequestHandler = ({ params }) => {
	const data = sectionNavigation.get(params.section);
	if (!data) error(404, 'Section not found');
	return new Response(data.svg, { headers: { 'content-type': 'image/svg+xml' } });
};
