// Records the landing-page demo: a scripted take of demo/stage.html in Chrome. The
// browser window in the stage shows the real web UI of a running Hierograph server that
// serves Hierograph itself (http://localhost:8765), so start that first.
//   node demo/record.mjs   → demo/out/frames/*.jpg + demo/out/frames.txt (then run demo/encode.sh)
//
// Frames come from Chrome's screencast at device scale 2 (2560×1600), each with its
// timestamp, so the encoder can rebuild the exact timing at a constant frame rate.
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, 'out');
const framesDir = path.join(out, 'frames');
fs.rmSync(framesDir, { recursive: true, force: true });
fs.mkdirSync(framesDir, { recursive: true });

const W = 1280, H = 800;
const browser = await chromium.launch({ channel: 'chrome' });
const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, colorScheme: 'light' });
const page = await context.newPage();
const wait = (ms) => page.waitForTimeout(ms);
const stage = (fn, ...args) => page.evaluate(([fn, args]) => window.stage[fn](...args), [fn, args]);

// The link the agent hands over: the graph service selected, in the project view.
const UI = 'http://localhost:8765/ui/?view=multi-modules-no-test'
	+ '&selected_ids=5048001094790608&expanded_ids=3542055846502072';
await page.goto('file://' + path.join(here, 'stage.html'));
await stage('loadUi', UI);
const ui = page.frameLocator('#ui');
const tree = (name) => ui.getByRole('tree', { name, exact: true });
await tree('Uses').getByRole('treeitem').first().waitFor();
await wait(1500);

// --- capture -------------------------------------------------------------
const frames = [];
const cdp = await context.newCDPSession(page);
cdp.on('Page.screencastFrame', async (f) => {
	const file = `f${String(frames.length).padStart(5, '0')}.jpg`;
	frames.push({ file, t: f.metadata.timestamp });
	fs.writeFileSync(path.join(framesDir, file), Buffer.from(f.data, 'base64'));
	await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
});
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 95, maxWidth: W * 2, maxHeight: H * 2 });

// --- helpers -------------------------------------------------------------
const centre = async (locator) => {
	const b = await locator.boundingBox();
	return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
};
// Move the drawn cursor and the real mouse together, in small steps.
const moveTo = async (x, y, ms = 900) => {
	const p = stage('move', x, y, ms);
	await p;
	await page.mouse.move(x, y);
};
const clickAt = async (locator, ms = 900) => {
	const { x, y } = await centre(locator);
	await moveTo(x, y, ms);
	await wait(150);
	await stage('ripple');
	await page.mouse.click(x, y);
};

// --- the storyboard ------------------------------------------------------
// Beat 1: ask the agent; it answers with a link into the web UI.
await wait(400);
await stage('callout', 'Ask your agent about your architecture');
await wait(700);
await stage('type', 'What does the graph service depend on? Show me.');
await wait(500);
await stage('line', '⏺ <i>hierograph</i> · find_node <span style="opacity:.7">(graphservice)</span>', 'tool');
await wait(450);
await stage('line', '⏺ <i>hierograph</i> · dependency_view_link', 'tool');
await wait(650);
await stage('line', '<span class="ok">✓</span> 481 outgoing dependencies, 372 of them into libraries. Opening the Dependency explorer…');
await wait(1500);

// Beat 2: the Dependency explorer, with the selection's dependencies.
await stage('callout', '');
await stage('showUi');
await wait(900);
await stage('callout', 'What it uses, and what uses it, at any level', true);
await page.mouse.move(640, 420);
await stage('cursor', true);
await wait(1400);
await clickAt(tree('Uses').getByRole('button', { name: 'Expand hierograph-hierarchicalgraph' }), 1100);
await wait(1600);

// Beat 3: pick a module, and the list narrows to the classes behind it.
await stage('callout', 'Pick a module to trace it, down to the classes', true);
await wait(600);
await clickAt(tree('Uses').getByRole('treeitem', { name: /io\.hierograph\.hierarchicalgraph\.model/ }).first(), 900);
await wait(300);
await moveTo(760, 600, 800);
await wait(2600);

// Beat 4: the promise.
await stage('cursor', false);
await stage('callout', '');
await stage('endcard');
await wait(2800);

// --- finish --------------------------------------------------------------
await cdp.send('Page.stopScreencast');
await wait(200);
await browser.close();

// ffmpeg concat list: each frame lasts until the next one arrives.
// Chrome may deliver a frame out of order: sort by timestamp, so no duration is negative.
frames.sort((a, b) => a.t - b.t);
const lines = [];
for (let i = 0; i < frames.length; i++) {
	const d = i + 1 < frames.length ? frames[i + 1].t - frames[i].t : 0.5;
	lines.push(`file 'frames/${frames[i].file}'`, `duration ${d.toFixed(4)}`);
}
lines.push(`file 'frames/${frames.at(-1).file}'`);
fs.writeFileSync(path.join(out, 'frames.txt'), lines.join('\n') + '\n');
const total = frames.at(-1).t - frames[0].t;
console.log(`captured ${frames.length} frames over ${total.toFixed(1)} s`);
