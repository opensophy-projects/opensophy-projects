export const widths = {
	article: { label: 'Статья', limit: 'clamp(32rem, 76%, 44rem)', preview: '46%' },
	wide: { label: 'Широкая', limit: 'clamp(35rem, 89%, 64rem)', preview: '72%' },
	full: { label: 'Полная', limit: '100%', preview: '100%' }
};
export type ContentWidth = keyof typeof widths;
