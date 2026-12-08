// Renders the comparison images for the docs: the web UI's hierarchy tree in two views,
// side by side, with a labeled arrow between them (comparison.html), at 2× scale.
//   node diagrams/render.mjs [only,names]
//     → src/assets/views/views-comparison.png
//     → src/assets/restructuring-views/restructuring-comparison.png
//
// The screenshots come from a running Hierograph server that serves Hierograph itself
// (http://localhost:8765). The restructuring view (extract-detail.json) is defined there
// first, as a runtime view, since the server forgets runtime views when it restarts.
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const assets = path.join(here, '../src/assets');
const shots = path.join(here, 'shots');
fs.mkdirSync(shots, { recursive: true });
const SERVER = 'http://localhost:8765';
const ONLY = process.argv[2]?.split(',');

const GROUPS = ['hierograph-build-support', 'hierograph-server', 'hierograph-graphstore', 'hierograph-hierarchicalgraph'];
const STORE = ['hierograph-graphstore', 'io.hierograph.graphstore.jvm.store', 'io.hierograph.graphstore.jvm'];

const diagrams = {
	// The Views page: the build as scanned, and grouped by Maven aggregator without tests.
	'views-comparison': {
		out: 'views/views-comparison.png',
		left: { view: undefined },
		right: { view: 'multi-modules-no-test', expand: GROUPS },
		above: 'groups',
		below: 'exclude\n**:test',
	},
	// The Restructuring views page: the detail package moved out of the store module.
	'restructuring-comparison': {
		out: 'restructuring-views/restructuring-comparison.png',
		define: 'extract-detail.json',
		left: { view: 'multi-modules-no-test', expand: STORE },
		right: { view: 'extract-detail', expand: [...STORE, 'io.hierograph.graphstore.jvm.detail'] },
		above: 'move',
		below: 'detail into\na new module',
	},
};

// Defines a view on the server through MCP, as an agent would.
async function defineView(file) {
	const url = `${SERVER}/mcp`;
	const headers = { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' };
	const init = await fetch(url, { method: 'POST', headers, body: JSON.stringify({ jsonrpc: '2.0', id: 0, method: 'initialize',
		params: { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'docs-diagrams', version: '1' } } }) });
	const session = init.headers.get('mcp-session-id');
	await init.text();
	const h = { ...headers, 'Mcp-Session-Id': session };
	await (await fetch(url, { method: 'POST', headers: h, body: JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) })).text();
	const document = JSON.parse(fs.readFileSync(path.join(here, file), 'utf8'));
	const res = await fetch(url, { method: 'POST', headers: h, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call',
		params: { name: 'define_view', arguments: { document } } }) });
	const text = (await res.text()).split('\n').filter((l) => l.startsWith('data:')).map((l) => l.slice(5)).join('');
	const result = JSON.parse(JSON.parse(text).result.content[0].text);
	if (!result.valid) throw new Error(`${file}: ${JSON.stringify(result)}`);
}

const browser = await chromium.launch({ channel: 'chrome' });

// The hierarchy pane of one view, with the named rows expanded (each name as often as
// it occurs), cut off below its last row.
async function hierarchy(name, { view, expand = [] }) {
	const context = await browser.newContext({ viewport: { width: 1280, height: 1000 }, deviceScaleFactor: 2 });
	const page = await context.newPage();
	await page.goto(view ? `${SERVER}/ui/?view=${view}` : `${SERVER}/ui/`);
	await page.waitForLoadState('networkidle');
	await page.waitForTimeout(1200);
	const tree = page.getByRole('tree', { name: 'Hierarchy', exact: true });
	for (const row of expand) {
		const buttons = tree.getByRole('button', { name: `Expand ${row}`, exact: true });
		for (let n = await buttons.count(); n > 0; n--) {
			await buttons.first().click();
			await page.waitForTimeout(600);
		}
	}
	// No focus ring and no hover highlight in the shot.
	await page.evaluate(() => document.activeElement?.blur());
	await page.mouse.move(1270, 990);
	await page.waitForTimeout(400);
	const clip = await page.evaluate(() => {
		const tree = document.querySelector('[role=tree][aria-label=Hierarchy]');
		let pane = tree;
		while (pane && !(getComputedStyle(pane).borderTopWidth !== '0px' && getComputedStyle(pane).borderRadius !== '0px')) pane = pane.parentElement;
		const p = pane.getBoundingClientRect();
		const last = [...tree.querySelectorAll('[role=treeitem]')].at(-1).getBoundingClientRect();
		return { x: p.left, y: p.top, width: p.width, height: Math.min(last.height, 30) + last.top - p.top + 14 };
	});
	const file = path.join(shots, `${name}.png`);
	await page.screenshot({ path: file, clip });
	await context.close();
	return { src: 'shots/' + path.basename(file), width: clip.width, height: clip.height };
}

for (const [name, d] of Object.entries(diagrams)) {
	if (ONLY && !ONLY.includes(name)) continue;
	if (d.define) await defineView(d.define);
	const left = await hierarchy(`${name}-left`, d.left);
	const right = await hierarchy(`${name}-right`, d.right);
	const page = await browser.newPage({ viewport: { width: 1000, height: 800 }, deviceScaleFactor: 2 });
	await page.goto('file://' + path.join(here, 'comparison.html'));
	await page.evaluate((args) => window.show(args), { left, right, above: d.above, below: d.below, gap: d.gap, arrowAt: d.arrowAt });
	await page.evaluate(() => document.fonts.ready);
	const out = path.join(assets, d.out);
	fs.mkdirSync(path.dirname(out), { recursive: true });
	await page.locator('#diagram').screenshot({ path: out });
	await page.close();
	console.log(path.relative(process.cwd(), out));
}
await browser.close();
