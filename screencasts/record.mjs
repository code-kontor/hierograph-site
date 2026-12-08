// Records the short screencasts for the web UI chapters from a running Hierograph
// server (serving Hierograph itself) in the multi-modules-no-test view.
//   node screencasts/record.mjs [only,clips]
//     → src/assets/<dir>/<clip>.mp4 and <clip>.jpg (the poster), where <dir> is the
//       clip's `dir`: dependency-explorer unless it names another, such as web-ui
//
// Each clip is scripted: a drawn cursor moves with eased motion, clicks ripple, and
// held keys (⌘, Esc, /) show as a badge beside the cursor. Frames come from Chrome's
// screencast at device scale 2 with their timestamps; ffmpeg rebuilds the timing at
// 30 fps and crops each clip to the height of the panes it is about, always at the
// full width, so that all clips show the UI at the same zoom.
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const ASSETS = path.join(here, '../src/assets');
const WORK = path.join(here, 'out');
const ONLY = process.argv[2]?.split(',');

const BASE = 'http://localhost:8765/ui/?view=multi-modules-no-test';
const SERVER = '3542055846502072', GRAPHSERVICE = '5048001094790608';
const MAPPING = '2939088856567390';
const SEL = `${BASE}&selected_ids=${GRAPHSERVICE}&expanded_ids=${SERVER}`;
const W = 1280, H = 800, DPR = 2;

// The overlay drawn into the page: the cursor, the click ripple, the key badge.
const OVERLAY = () => {
	const css = `
		#hg-cursor { position: fixed; left: 0; top: 0; z-index: 2147483647; pointer-events: none;
			width: 22px; height: 22px; filter: drop-shadow(0 1px 2px rgb(0 0 0 / .45)); }
		.hg-ripple { position: fixed; z-index: 2147483646; pointer-events: none; width: 36px; height: 36px;
			margin: -18px 0 0 -18px; border-radius: 50%; border: 3px solid #1c6fd2;
			animation: hg-ripple 550ms ease-out forwards; }
		@keyframes hg-ripple { from { transform: scale(.3); opacity: 1; } to { transform: scale(1.3); opacity: 0; } }
		/* A key cap beside the cursor, for as long as the key is held. */
		#hg-key { position: fixed; left: 0; top: 0; z-index: 2147483647; pointer-events: none; opacity: 0;
			transition: opacity 150ms; background: #fff; color: #111; border: 1.5px solid #1c2028;
			border-bottom-width: 4px; border-radius: 7px; white-space: nowrap;
			font: 700 17px/1 -apple-system, BlinkMacSystemFont, sans-serif; padding: 7px 11px 6px;
			box-shadow: 0 0 0 4px rgb(28 111 210 / .35), 0 6px 16px rgb(0 0 0 / .25); }
		#hg-key.on { opacity: 1; }`;
	const install = () => {
		const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
		const c = document.createElement('div'); c.id = 'hg-cursor';
		c.innerHTML = '<svg viewBox="0 0 26 26" width="22" height="22"><path d="M3 2 L3 21 L8 16.5 L11.5 24 L15 22.5 L11.5 15 L18 15 Z" fill="#fff" stroke="#111" stroke-width="1.6" stroke-linejoin="round"/></svg>';
		const k = document.createElement('div'); k.id = 'hg-key';
		document.body.append(c, k);
		let x = -40, y = -40;
		const place = () => { c.style.transform = `translate(${x - 3}px, ${y - 2}px)`; k.style.transform = `translate(${x + 18}px, ${y + 18}px)`; };
		place();
		document.addEventListener('mousemove', (e) => { x = e.clientX; y = e.clientY; place(); }, true);
		document.addEventListener('mousedown', (e) => {
			const r = document.createElement('div'); r.className = 'hg-ripple';
			r.style.left = e.clientX + 'px'; r.style.top = e.clientY + 'px';
			document.body.appendChild(r); setTimeout(() => r.remove(), 650);
		}, true);
		window.__hgKey = (text) => { k.textContent = text || ''; k.classList.toggle('on', !!text); };
	};
	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install); else install();
};

const browser = await chromium.launch({ channel: 'chrome', args: ['--force-device-scale-factor=2'] });

async function record(name, { url, crop, cropY, setup, act, posterAt, dir: outDir = 'dependency-explorer' }) {
	const OUT = path.join(ASSETS, outDir);
	fs.mkdirSync(OUT, { recursive: true });
	const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DPR });
	await context.addInitScript(OVERLAY);
	const page = await context.newPage();
	const wait = (ms) => page.waitForTimeout(ms);
	await page.goto(url);
	await page.waitForLoadState('networkidle');
	await wait(1500);

	let mx = W * 0.62, my = H * 0.72;
	const move = async (x, y, ms = 650) => {
		const x0 = mx, y0 = my, n = Math.max(8, Math.round(ms / 16));
		const bend = Math.min(40, Math.hypot(x - x0, y - y0) * 0.1);
		for (let i = 1; i <= n; i++) {
			const t = i / n, e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
			await page.mouse.move(x0 + (x - x0) * e, y0 + (y - y0) * e - Math.sin(Math.PI * e) * bend);
			await wait(16);
		}
		mx = x; my = y;
	};
	const centre = async (loc, dx = 0) => { const b = await loc.boundingBox(); return [b.x + Math.min(b.width / 2, 60) + dx, b.y + b.height / 2]; };
	const key = (t) => page.evaluate((t) => window.__hgKey(t), t);
	const h = {
		page, wait, key,
		tree: (n) => page.getByRole('tree', { name: n, exact: true }),
		row: (t, n) => page.getByRole('tree', { name: t, exact: true }).getByRole('treeitem', { name: new RegExp(n) }).first(),
		hover: async (loc, ms) => { const [x, y] = await centre(loc); await move(x, y, ms); },
		click: async (loc, { ms, mod, dx = 0, button } = {}) => {
			const [x, y] = await centre(loc, dx);
			// With a modifier, the key shows (and is held) before the pointer sets off, so
			// it reads as "hold ⌘ and click", and stays a moment after the click.
			if (mod) { await key('⌘ / Ctrl'); await page.keyboard.down('Meta'); await wait(500); }
			await move(x, y, ms);
			await wait(120);
			await page.mouse.click(x, y, { button });
			if (mod) { await wait(900); await page.keyboard.up('Meta'); await key(''); }
		},
		press: async (k, label = k) => { await key(label); await wait(600); await page.keyboard.press(k); await wait(700); await key(''); },
		park: (x = W * 0.62, y = H * 0.72) => move(x, y, 500),
	};
	await page.mouse.move(mx, my);
	if (setup) await setup(h);
	await wait(300);

	// The crop: the named panes, measured in the page.
	const boxes = await page.evaluate((names) => names.map((n) => {
		const t = n === 'list' ? document.querySelector('[role=tablist]') ?? [...document.querySelectorAll('h2')].pop()
			: document.querySelector(`[role=tree][aria-label="${n}"]`);
		let e = t;
		while (e && !(getComputedStyle(e).borderRadius !== '0px' && getComputedStyle(e).borderTopWidth !== '0px')) e = e.parentElement;
		const r = (e ?? t).getBoundingClientRect();
		return [r.left, r.top, r.right, r.bottom];
	}), crop ?? []);
	const m = 8;
	// Always the full width, so every clip has the same zoom; only the height is cropped.
	// `cropY`: a fixed band [top, bottom] instead, for what isn't a pane (the header).
	const [x0, y0, x1, y1] = cropY ? [0, cropY[0], W, cropY[1]] : boxes.length
		? [0, Math.max(0, Math.min(...boxes.map((b) => b[1])) - m), W, Math.min(H, Math.max(...boxes.map((b) => b[3])) + m)]
		: [0, 0, W, H];

	const dir = path.join(WORK, name);
	fs.rmSync(dir, { recursive: true, force: true });
	fs.mkdirSync(dir, { recursive: true });
	const frames = [];
	const cdp = await context.newCDPSession(page);
	cdp.on('Page.screencastFrame', async (f) => {
		const file = `f${String(frames.length).padStart(5, '0')}.jpg`;
		frames.push({ file, t: f.metadata.timestamp });
		fs.writeFileSync(path.join(dir, file), Buffer.from(f.data, 'base64'));
		await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
	});
	await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92 });
	await page.mouse.move(mx + 1, my); // a first frame
	await wait(700);
	await act(h);
	await wait(1800);
	await cdp.send('Page.stopScreencast');
	await wait(200);
	await context.close();

	// Encode: timestamps → concat durations, crop, scale, H.264.
	// Chrome may deliver a frame out of order: sort by timestamp, so no duration is negative.
	frames.sort((a, b) => a.t - b.t);
	const list = frames.map((f, i) => `file '${f.file}'\nduration ${((frames[i + 1]?.t ?? f.t + 0.5) - f.t).toFixed(4)}`);
	fs.writeFileSync(path.join(dir, 'frames.txt'), list.join('\n') + `\nfile '${frames.at(-1).file}'\n`);
	const [cx, cy, cw, ch] = [x0, y0, x1 - x0, y1 - y0].map((v) => Math.round(v * DPR / 2) * 2);
	const scale = Math.min(1, 1600 / cw);
	const vf = `crop=${cw}:${ch}:${cx}:${cy},fps=30,scale=${Math.round(cw * scale / 2) * 2}:-2:flags=lanczos,format=yuv420p`;
	const mp4 = path.join(OUT, `${name}.mp4`);
	execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(dir, 'frames.txt'),
		'-vf', vf, '-c:v', 'libx264', '-preset', 'slow', '-crf', '26', '-tune', 'animation', '-movflags', '+faststart', '-an', mp4]);
	// The poster: the clip's last frame, the result of what it shows, or the frame at
	// `posterAt` seconds for a clip that ends by closing what it shows.
	execFileSync('ffmpeg', ['-v', 'error', '-y', ...(posterAt ? ['-ss', String(posterAt)] : ['-sseof', '-0.3']), '-i', mp4, '-frames:v', '1', '-q:v', '4', path.join(OUT, `${name}.jpg`)]);
	const secs = frames.at(-1).t - frames[0].t;
	console.log(`${name}: ${secs.toFixed(1)} s, ${Math.round(fs.statSync(mp4).size / 1024)} KB`);
}

const clips = {
	// The overview of the web UI: the header from left to right: the logo, the project, the
	// graph status and, on the right, the hierarchy view.
	'cast-header': {
		dir: 'web-ui',
		url: SEL,
		cropY: [0, 440],
		act: async ({ hover, page, wait }) => {
			await hover(page.getByRole('link', { name: 'Hierograph' }).first(), 900);
			await wait(1100);
			await hover(page.locator('header span[title]').first(), 700);
			await wait(1100);
			await hover(page.getByRole('button', { name: /Show the server's status/ }), 700);
			await wait(1100);
			await hover(page.getByRole('button', { name: /^Hierarchy view/ }), 900);
			await wait(800);
		},
	},
	// The status panel: open it from the graph status, go through its tabs, close it.
	'cast-status': {
		dir: 'web-ui',
		url: SEL,
		cropY: [0, 440],
		posterAt: 2.6,
		act: async ({ click, page, wait, press }) => {
			await click(page.getByRole('button', { name: /Show the server's status/ }), { ms: 800 });
			await wait(1600);
			for (const tab of ['Workspace', 'Server', 'JVM']) {
				await click(page.getByRole('tab', { name: tab, exact: true }), { ms: 500 });
				await wait(1600);
			}
			await press('Escape', 'Esc');
			await wait(500);
		},
	},
	// The start page: expand rows with their chevrons, without selecting anything.
	'cast-start': {
		url: BASE,
		act: async ({ click, page, wait, park }) => {
			await click(page.getByRole('button', { name: 'Expand hierograph-server' }), { ms: 900 });
			await wait(1000);
			await click(page.getByRole('button', { name: 'Expand hierograph-graphstore' }));
			await wait(1000);
			await park(820, 400);
		},
	},
	// The hierarchy view menu: switch to multi-modules, and back.
	'cast-views': {
		dir: 'web-ui',
		url: SEL,
		posterAt: 3.6,
		act: async ({ click, page, wait }) => {
			const menu = () => page.getByRole('button', { name: /^Hierarchy view/ });
			await click(menu(), { ms: 900 });
			await wait(1300);
			await click(page.getByText('multi-modules', { exact: true }));
			await wait(1500);
			await click(menu());
			await wait(900);
			await click(page.getByText('multi-modules-no-test', { exact: true }).last());
			await wait(600);
		},
	},
	// The arcs: point at their ends; expand a group and the arcs follow to its modules.
	'cast-arcs': {
		url: SEL,
		crop: ['Hierarchy'],
		act: async ({ click, hover, row, tree, wait }) => {
			await hover(row('Hierarchy', 'hierograph-graphstore'), 900);
			await wait(900);
			await click(tree('Hierarchy').getByRole('button', { name: 'Expand hierograph-graphstore' }));
			await wait(1200);
			await hover(row('Hierarchy', 'io.hierograph.graphstore.jvm.facts'));
			await wait(900);
			await hover(row('Hierarchy', 'io.hierograph.server.graphql'));
			await wait(900);
		},
	},
	// The three trees: open rows in Used by and Uses.
	'cast-trees': {
		url: SEL,
		crop: ['Uses'],
		act: async ({ click, tree, wait, park }) => {
			await click(tree('Used by').getByRole('button', { name: 'Expand hierograph-server' }), { ms: 900 });
			await wait(900);
			await click(tree('Uses').getByRole('button', { name: 'Expand hierograph-graphstore' }));
			await wait(900);
			await click(tree('Uses').getByRole('button', { name: 'Expand hierograph-hierarchicalgraph' }));
			await wait(700);
			await park(640, 330);
		},
	},
	// The kind filter: only the Usage kinds, and the counts follow.
	'cast-kinds': {
		url: SEL,
		crop: ['Uses', 'list'],
		act: async ({ click, page, wait, park }) => {
			await click(page.getByRole('button', { name: /Dependency kinds/ }), { ms: 900 });
			await wait(1200);
			await click(page.getByRole('button', { name: 'Usage', exact: true }));
			await wait(1300);
			await click(page.getByRole('button', { name: 'Done' }));
			await wait(500);
			await park(640, 330);
		},
	},
	// A row's context menu: Expand all opens everything below the row.
	'cast-menu': {
		url: SEL,
		crop: ['Uses', 'list'],
		act: async ({ click, hover, tree, page, wait }) => {
			await click(tree('Uses').getByRole('treeitem', { name: /hierograph-graphstore/ }), { ms: 900, button: 'right' });
			await wait(900);
			await hover(page.getByRole('menuitem', { name: /Ignore others/ }), 500);
			await wait(400);
			await click(page.getByRole('menuitem', { name: /Expand all/ }));
			await wait(800);
		},
	},
	// The gestures of the Dependencies pane, behind its ? button.
	'cast-gestures': {
		url: SEL,
		posterAt: 3.5,
		crop: ['Uses', 'list'],
		act: async ({ click, page, wait, press }) => {
			await click(page.getByRole('button', { name: 'Gestures' }).nth(1), { ms: 900 });
			await wait(3000);
			await press('Escape', 'Esc');
		},
	},
	// Select a node: the arcs and the three trees appear; an arc lights up under the pointer.
	'cast-select': {
		url: `${BASE}&expanded_ids=${SERVER}`,
		act: async ({ click, hover, row, wait }) => {
			await click(row('Hierarchy', 'io.hierograph.server.graphservice'), { ms: 900 });
			await wait(1400);
			await hover(row('Hierarchy', 'hierograph-graphstore'));
			await wait(1100);
			await hover(row('Hierarchy', 'io.hierograph.server.graphql'));
			await wait(1100);
		},
	},
	// A cycle bar: click it to draw the arcs that close the cycle.
	'cast-cycle': {
		url: `${BASE}&expanded_ids=${SERVER},${MAPPING}`,
		crop: ['Hierarchy'],
		act: async ({ click, tree, page, wait, park }) => {
			await click(tree('Hierarchy').getByRole('treeitem', { name: /server\.mapping/ }).nth(1), { dx: -48, ms: 900 });
			await wait(1100);
			await click(page.locator('[data-cycle-bar]').first());
			await wait(300);
			await park(300, 560);
		},
	},
	// Pick a row in Uses, add a second with ⌘-click, then Esc drops the picks.
	'cast-pick': {
		url: SEL,
		crop: ['Uses', 'list'],
		setup: async ({ tree, wait }) => {
			await tree('Uses').getByRole('button', { name: 'Expand hierograph-hierarchicalgraph' }).click();
			await wait(1000);
		},
		act: async ({ click, row, press, wait }) => {
			await click(row('Uses', 'io.hierograph.hierarchicalgraph.model'), { ms: 900 });
			await wait(1600);
			await click(row('Uses', 'io.hierograph.hierarchicalgraph.alg'), { mod: true });
			await wait(1600);
			await press('Escape', 'Esc');
			await wait(600);
		},
	},
	// The direction switch: Outgoing, Incoming, then back to Auto.
	'cast-direction': {
		url: SEL,
		crop: ['Uses'],
		act: async ({ click, page, wait, park }) => {
			await click(page.getByRole('radio', { name: /^Outgoing/ }), { ms: 900 });
			await wait(1300);
			await click(page.getByRole('radio', { name: /^Incoming/ }));
			await wait(1300);
			await click(page.getByRole('radio', { name: /^Automatic/ }));
			await wait(500);
			await park(800, 300);
		},
	},
	// Ignore External Types in Uses: the counts and the list follow.
	'cast-ignore': {
		url: `${SEL}&dependency_list_direction=outgoing`,
		crop: ['Uses', 'list'],
		act: async ({ click, tree, page, wait }) => {
			await click(page.getByRole('button', { name: 'Ignore nodes in Uses' }), { ms: 900 });
			await wait(900);
			await click(tree('Uses').getByRole('checkbox').last());
			await wait(1100);
			await click(page.getByRole('button', { name: 'Done' }));
			await wait(800);
		},
	},
	// ⌘-click two more modules: the selection becomes a group of three.
	'cast-group': {
		url: SEL,
		act: async ({ click, row, wait, park }) => {
			await click(row('Hierarchy', 'io.hierograph.server.views'), { mod: true, ms: 900 });
			await wait(1300);
			await click(row('Hierarchy', 'io.hierograph.server.mapping'), { mod: true });
			await wait(800);
			await park(700, 300);
		},
	},
	// Collapse the hierarchy to a rail, and bring it back.
	'cast-collapse': {
		url: SEL,
		act: async ({ click, page, wait, park }) => {
			await click(page.getByRole('button', { name: 'Collapse the hierarchy' }), { ms: 900 });
			await wait(1100);
			await park(500, 260);
			await wait(700);
			await click(page.getByRole('button', { name: 'Expand the hierarchy' }));
			await wait(600);
			await park(700, 300);
		},
	},
};

// Stills: a zoomed screenshot of one element, with some of the page around it.
async function still(name, { url, dir = 'web-ui', target, from, to, pad = 14, scale = 3 }) {
	const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: scale });
	const page = await context.newPage();
	await page.goto(url);
	await page.waitForLoadState('networkidle');
	await page.waitForTimeout(1200);
	const b = await target(page).boundingBox();
	// `from`: start the shot at the left edge of this element instead (less `pad`).
	if (from) { const f = await from(page).boundingBox(); const right = b.x + b.width; b.x = f.x; b.width = right - f.x; }
	// `to`: end the shot at the right edge of this element instead (plus a margin).
	if (to) { const t = await to(page).boundingBox(); b.width = t.x + t.width + 40 - b.x; }
	const file = path.join(ASSETS, dir, `${name}.png`);
	const left = from ? Math.max(0, b.x - 40) : Math.max(0, b.x - pad);
	await page.screenshot({ path: file, clip: { x: left, y: Math.max(0, b.y - pad), width: b.x + b.width + pad - left, height: b.height + 2 * pad } });
	await context.close();
	console.log(`${name}: ${path.relative(ASSETS, file)}`);
}

const stills = {
	// The header's left side: the logo, the project and the graph status with its green dot.
	'header': {
		url: SEL, pad: 0, scale: 2,
		target: (page) => page.locator('header').first(),
		// Only up to a little after the status.
		to: (page) => page.getByRole('button', { name: /Show the server's status/ }),
	},
};

for (const [name, clip] of Object.entries(clips)) if (!ONLY || ONLY.includes(name)) await record(name, clip);
for (const [name, s] of Object.entries(stills)) if (!ONLY || ONLY.includes(name)) await still(name, s);
await browser.close();
