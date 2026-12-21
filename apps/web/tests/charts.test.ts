import { describe, expect, it } from 'vitest';
import {
	buildChartStyle,
	distributeColors,
	getNiceTicks,
	getColorStops,
	getIndicatorBackground,
	getVisibleTickIndices,
	validateChartConfigColors,
	formatValue,
	toLabel,
	toNumber,
	resolvePosition,
	resolveRadius,
	generateEasedGradientStops,
	getLoadingData,
	axisValueToPercentFormatter,
	roundedRectPath,
	sectorPath,
	toChartKey
} from '$lib/components/charts/chart-utils';
import {
	stackSeries,
	computeBarSlots,
	computeCartesianLayout,
	computeValueTicks,
	nearestIndex,
	resolveOptions
} from '$lib/components/charts/cartesian';
import { areaPath, curvePath, linePath } from '$lib/components/charts/curves';
import {
	computeSankeyLayout,
	getNodeValue,
	isNodeConnected
} from '$lib/components/charts/sankey';
import {
	CATEGORY_KEY,
	parseColorEntry,
	parseMarkdownChart,
	isTruthyOption
} from '$lib/components/charts/markdown';

describe('chart utils', () => {
	it('distributes colors evenly across slots', () => {
		expect(distributeColors(['a', 'b'], 4)).toEqual(['a', 'a', 'b', 'b']);
		expect(distributeColors(['a', 'b', 'c'], 4)).toEqual(['a', 'b', 'c', 'c']);
		expect(distributeColors(['a', 'b'], 1)).toEqual(['a']);
	});

	it('builds theme scoped color variables', () => {
		const css = buildChartStyle('c1', {
			desktop: { colors: { light: ['#000'], dark: ['#fff', '#eee'] } }
		});
		expect(css).toContain('[data-chart="c1"]');
		expect(css).toContain('.dark [data-chart="c1"]');
		expect(css).toContain('--color-desktop-0: #000;');
		expect(css).toContain('--color-desktop-1: #000;');
		expect(css).toContain('--color-desktop-1: #eee;');
	});

	it('produces Recharts-like nice ticks', () => {
		expect(getNiceTicks(0, 925)).toEqual([0, 250, 500, 750, 1000]);
		expect(getNiceTicks(0, 100)).toEqual([0, 25, 50, 75, 100]);
		expect(getNiceTicks(0, 0)).toEqual([0, 0.25, 0.5, 0.75, 1]);
		const negative = getNiceTicks(-40, 90);
		expect(negative[0]).toBeLessThanOrEqual(-40);
		expect(negative[negative.length - 1]).toBeGreaterThanOrEqual(90);
	});

	it('creates css-safe keys from any label', () => {
		expect(toChartKey('Продукт А', 0)).toBe('series-0');
		expect(toChartKey('Desktop users', 2)).toBe('desktop-users-2');
	});

	it('draws rounded rects and sectors', () => {
		expect(roundedRectPath(0, 0, 10, 20, 2)).toMatch(/^M2,0H8A2,2/);
		expect(roundedRectPath(0, 0, 0, 20, 2)).toBe('');
		const sector = sectorPath({
			cx: 50,
			cy: 50,
			innerRadius: 20,
			outerRadius: 40,
			startAngle: 0,
			endAngle: 90,
			cornerRadius: 4
		});
		expect(sector.startsWith('M')).toBe(true);
		expect(sector.endsWith('Z')).toBe(true);
	});
});

describe('cartesian helpers', () => {
	const rows = [
		{ a: 1, b: 3 },
		{ a: 2, b: 2 }
	];

	it('stacks and expands series', () => {
		expect(stackSeries(rows, ['a', 'b'], 'stacked')).toEqual([
			[
				[0, 1],
				[0, 2]
			],
			[
				[1, 4],
				[2, 4]
			]
		]);
		const expanded = stackSeries(rows, ['a', 'b'], 'expanded');
		expect(expanded[1][0]).toEqual([0.25, 1]);
	});

	it('keeps missing values as gaps', () => {
		expect(stackSeries([{ a: null }], ['a'], 'default')).toEqual([[null]]);
	});

	it('splits a band between bars', () => {
		const slots = computeBarSlots({
			bandSize: 100,
			slots: 2,
			barGap: 4,
			barCategoryGap: '10%'
		});
		expect(slots.size).toBe(38);
		expect(slots.offsetFor(0)).toBe(-40);
		expect(slots.offsetFor(1)).toBe(2);
	});
});

describe('curves', () => {
	const points = [
		{ x: 0, y: 0 },
		{ x: 10, y: 10 },
		{ x: 20, y: 0 }
	];

	it('supports every curve type', () => {
		for (const type of [
			'linear',
			'monotone',
			'natural',
			'step',
			'bump',
			'basis'
		] as const) {
			const d = curvePath(points, type);
			expect(d.startsWith('M0,0')).toBe(true);
			expect(d.includes('20,0')).toBe(true);
		}
	});

	it('breaks lines at nulls unless connectNulls is set', () => {
		const withGap = [points[0], null, points[2]];
		expect(linePath(withGap, 'linear').match(/M/g)).toHaveLength(2);
		expect(linePath(withGap, 'linear', true).match(/M/g)).toHaveLength(1);
	});

	it('closes areas back along the baseline', () => {
		const d = areaPath(
			points.map((p) => ({ ...p, y0: 30 })),
			'linear'
		);
		expect(d).toMatch(/^M0,0L10,10L20,0L20,30L10,30L0,30Z$/);
	});
});

describe('sankey layout', () => {
	it('places nodes by depth and conserves link widths', () => {
		const { nodes, links } = computeSankeyLayout(
			{
				nodes: [{ name: 'a' }, { name: 'b' }, { name: 'c' }],
				links: [
					{ source: 0, target: 1, value: 10 },
					{ source: 1, target: 2, value: 10 }
				]
			},
			{
				width: 200,
				height: 100,
				nodeWidth: 10,
				nodePadding: 10,
				iterations: 8,
				sort: true,
				align: 'justify',
				verticalAlign: 'justify'
			}
		);
		expect(nodes.map((n) => n.x)).toEqual([0, 95, 190]);
		expect(nodes[0].dy).toBeCloseTo(100);
		expect(links[0].dy).toBeCloseTo(100);
	});
});

describe('markdown chart block', () => {
	it('parses options, table and colors', () => {
		const chart = parseMarkdownChart(`
[type]area
[title]Рост
[colors]#047857|#10b981, #a>#b

| Месяц | Desktop | Mobile |
|-------|---------|--------|
| Янв   | 10      | 1 200  |
| Фев   | 20      |        |
`);
		expect(chart.type).toBe('area');
		expect(chart.title).toBe('Рост');
		expect(chart.keys).toEqual(['desktop-0', 'mobile-1']);
		expect(chart.rows[0]).toEqual({
			[CATEGORY_KEY]: 'Янв',
			'desktop-0': 10,
			'mobile-1': 1200
		});
		expect(chart.rows[1]['mobile-1']).toBeNull();
		expect(chart.config['desktop-0'].colors).toEqual({
			light: ['#047857'],
			dark: ['#10b981']
		});
		expect(chart.config['mobile-1'].colors).toEqual({
			light: ['#a', '#b'],
			dark: ['#a', '#b']
		});
	});

	it('maps legacy types', () => {
		expect(parseMarkdownChart('[type]ring\n| a | b |\n| x | 1 |').type).toBe(
			'donut'
		);
		expect(parseMarkdownChart('[type]scatter\n| a | b |\n| x | 1 |').type).toBe(
			'line'
		);
	});

	it('builds one sector per row for pie charts', () => {
		const chart = parseMarkdownChart(
			'[type]pie\n| Браузер | Доля |\n|---|---|\n| Chrome | 60 |\n| Safari | 40 |'
		);
		expect(chart.rows).toEqual([
			{ [CATEGORY_KEY]: 'chrome-0', value: 60 },
			{ [CATEGORY_KEY]: 'safari-1', value: 40 }
		]);
		expect(chart.config['safari-1'].label).toBe('Safari');
	});

	it('builds nodes and links for sankey charts', () => {
		const chart = parseMarkdownChart(
			'[type]sankey\n| Откуда | Куда | Объём |\n|---|---|---|\n| Поиск | Сайт | 40 |\n| Сайт | Заказ | 10 |'
		);
		expect(chart.sankey?.nodes).toHaveLength(3);
		expect(chart.sankey?.links).toEqual([
			{ source: 0, target: 1, value: 40 },
			{ source: 1, target: 2, value: 10 }
		]);
		expect(chart.config[chart.keys[0]].label).toBe('Поиск');
	});

	it('parses color entries', () => {
		expect(parseColorEntry('')).toBeNull();
		expect(parseColorEntry('#1>#2|#3')).toEqual({
			light: ['#1', '#2'],
			dark: ['#3']
		});
	});
});

describe('chart regression cases', () => {
	it('calculates positions, formatting and dimensions for both axis orientations', () => {
		const rows = [
			{ name: 'A', value: 2 },
			{ name: 'B', value: 4 }
		];
		const defaults = {
			width: 400,
			height: 240,
			rows,
			categoryKey: 'name',
			valueTicks: [0, 4],
			categoryAxis: {},
			valueAxis: {}
		};
		const normal = computeCartesianLayout(defaults);
		expect(normal.categoryPositions).toEqual([
			normal.plot.left,
			normal.plot.right
		]);
		expect(normal.valueToPx(0)).toBe(normal.plot.bottom);
		expect(normal.valueToPx(4)).toBe(normal.plot.top);
		expect(normal.valueTickLabels).toEqual(['0', '4']);
		const horizontal = computeCartesianLayout({
			...defaults,
			horizontal: true,
			band: true,
			categoryAxis: {
				width: 50,
				tickFormatter: (v) => String(v).toLowerCase()
			},
			valueFormatter: (v) => `$${String(v)}`
		});
		expect(horizontal.categoryLabels).toEqual(['a', 'b']);
		expect(horizontal.categoryPositions[0]).toBe(
			horizontal.plot.top + horizontal.bandSize / 2
		);
		expect(horizontal.valueTickLabels).toEqual(['$0', '$4']);
		expect(horizontal.valueToPx(4)).toBe(horizontal.plot.right);
		const empty = computeCartesianLayout({
			...defaults,
			categoryAxis: null,
			valueAxis: null,
			rows: [],
			valueTicks: []
		});
		expect(empty.categoryPositions).toEqual([]);
		expect(empty.showValueAxis).toBe(false);
		const single = computeCartesianLayout({
			...defaults,
			rows: rows.slice(0, 1),
			valueAxis: { tickFormatter: (v) => String(v) + '!' }
		});
		expect(single.categoryPositions).toEqual([
			single.plot.left + single.plot.width / 2
		]);
		expect(single.valueTickLabels).toEqual(['0!', '4!']);
	});

	it('handles tick domains, empty data, and nulls', () => {
		expect(computeValueTicks([[null, [0, 2]]], 'default', {})).toEqual(
			getNiceTicks(0, 2)
		);
		expect(computeValueTicks([], 'expanded', null)).toEqual([
			0, 0.25, 0.5, 0.75, 1
		]);
		expect(
			computeValueTicks([], 'default', { domain: [0, 20], tickCount: 3 })
		).toEqual(getNiceTicks(0, 20, 3));
		expect(nearestIndex([0, 5, 10], 8)).toBe(2);
		expect(nearestIndex([], 1)).toBe(-1);
		expect(resolveOptions(undefined, false)).toBeNull();
		expect(resolveOptions(true, false)).toEqual({});
		expect(resolveOptions(false, true)).toBeNull();
		expect(resolveOptions({ width: 5 }, false)).toEqual({ width: 5 });
	});

	it('handles chart colors, ticks and labels', () => {
		expect(() => validateChartConfigColors({ a: { colors: {} } })).toThrow();
		expect(() =>
			validateChartConfigColors({ a: { colors: { light: ['red'] } }, b: {} })
		).not.toThrow();
		expect(getColorStops('a', undefined)).toHaveLength(2);
		expect(
			getColorStops('a', { colors: { light: ['red', 'blue', 'green'] } }).map(
				(s) => s.offset
			)
		).toEqual(['0%', '50%', '100%']);
		expect(getIndicatorBackground('a', undefined)).toBe('var(--color-a-0)');
		expect(
			getIndicatorBackground('a', { colors: { dark: ['red', 'blue'] } })
		).toContain('linear-gradient');
		expect(
			getVisibleTickIndices(['A', 'Long label', 'B'], [0, 20, 40])
		).toContain(2);
		expect(formatValue(12)).toBe('12');
		expect(toLabel(null, 'none')).toBe('none');
		expect(toLabel(true)).toBe('true');
		expect(toLabel({ x: 1 })).toBe('{"x":1}');
		expect(toNumber('1 234,5')).toBe(1234.5);
		expect(toNumber(Infinity)).toBeNull();
		expect(toNumber('')).toBeNull();
		expect(axisValueToPercentFormatter(0.34)).toBe('34%');
		expect(getLoadingData(3, 5, 5)).toEqual([
			{ loading: 5 },
			{ loading: 5 },
			{ loading: 5 }
		]);
		expect(generateEasedGradientStops(3).map((stop) => stop.opacity)).toEqual([
			0.05, 0.9, 0.05
		]);
		expect(resolveRadius('50%', 100)).toBe(50);
		expect(resolveRadius(20, 100)).toBe(20);
		expect(resolvePosition('10%', 80)).toBe(8);
		expect(resolvePosition('12', 80)).toBe(12);
		expect(toChartKey('-'.repeat(10000) + 'A---', 1)).toBe('a-1');
	});

	it('renders plain, rounded, full and reversed sectors without invalid coordinates', () => {
		const base = {
			cx: 50,
			cy: 50,
			startAngle: 0,
			endAngle: 90,
			outerRadius: 40,
			innerRadius: 0
		};
		for (const params of [
			base,
			{ ...base, innerRadius: 10 },
			{ ...base, cornerRadius: 4 },
			{ ...base, endAngle: -90, cornerRadius: 4, innerRadius: 10 },
			{ ...base, endAngle: 360, cornerRadius: 4, innerRadius: 10 },
			{ ...base, endAngle: 1, cornerRadius: 4, innerRadius: 10 }
		]) {
			expect(sectorPath(params)).toMatch(/^M.*Z$/);
			expect(sectorPath(params)).not.toMatch(/NaN|Infinity/);
		}
		expect(sectorPath({ ...base, endAngle: 0 })).toBe('');
		expect(sectorPath({ ...base, outerRadius: 0 })).toBe('');
	});

	it('keeps branching Sankey nodes separated and offsets consistent', () => {
		const data = {
			nodes: ['a', 'b', 'c', 'd'].map((name) => ({ name })),
			links: [
				{ source: 0, target: 1, value: 7 },
				{ source: 0, target: 2, value: 3 },
				{ source: 1, target: 3, value: 7 },
				{ source: 2, target: 3, value: 3 }
			]
		};
		for (const verticalAlign of ['top', 'justify'] as const) {
			const { nodes, links } = computeSankeyLayout(data, {
				width: 300,
				height: 100,
				nodeWidth: 10,
				nodePadding: 8,
				iterations: 3,
				sort: verticalAlign === 'justify',
				align: 'left',
				verticalAlign
			});
			expect(nodes[1].depth).toBe(nodes[2].depth);
			expect(nodes[0].dy).toBeCloseTo(links[0].dy + links[1].dy);
			expect(Math.abs(nodes[1].y - nodes[2].y)).toBeGreaterThan(0);
			expect(nodes.every((node) => Number.isFinite(node.y))).toBe(true);
		}
		expect(getNodeValue(data, 'd')).toBe(10);
		expect(getNodeValue(data, 'a')).toBe(10);
		expect(getNodeValue(data, 'z')).toBe(0);
		expect(isNodeConnected(data, 'a', 'b')).toBe(true);
		expect(isNodeConnected(data, 'a', 'd')).toBe(false);
		expect(isNodeConnected(data, null, 'd')).toBe(true);
	});

	it('parses trimmed option lines, long whitespace and aligned separators', () => {
		const chart = parseMarkdownChart(
			'  [title]  whitespace   \n| x | y |\n| :--- | ---: |\n| a | 1 |'
		);
		expect(chart.title).toBe('whitespace');
		expect(chart.rows).toHaveLength(1);
		expect(
			parseMarkdownChart('[title]' + ' '.repeat(50000) + 'example').title
		).toBe('example');
		expect(isTruthyOption(undefined)).toBe(false);
		expect(isTruthyOption('off')).toBe(false);
		expect(isTruthyOption('yes')).toBe(true);
	});
});
