/**
 * Torque is blue, in the charts as on its card (owner ruling 2026-12-31)
 *
 * Run: node --test tests/torque-blue.test.mjs
 *
 * P5-01 is the one exhibit that draws Torque as itself. The sizing chart's green
 * band is the 70+ score band, shared with Ballast, so it stays the framework green.
 * Also held here: the phone name on the Hype line, and the floating menu button
 * leaving the charts alone.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const load = (p) => import(pathToFileURL(path.join(ROOT, p)).href);
const TOKENS = read('public/site-b/tokens.css');
const BUNDLE = read('public/site-b/site-b-charts.js');
const { PALETTES } = await load('components/framework-charts/palette.js');
const { FRAMEWORK_CHART_SPECS } = await load('components/framework-charts/chart-specs.mjs');
const spec = (id) => FRAMEWORK_CHART_SPECS.find((s) => s.chartId === id);

test('the chart blue is the card blue, in both themes', () => {
  const card = [...TOKENS.matchAll(/--posture-torque-fg:\s*(#[0-9a-f]{6})/gi)].map((m) => m[1].toLowerCase());
  assert.deepEqual(card, [PALETTES.light.postureTorque.toLowerCase(), PALETTES.dark.postureTorque.toLowerCase()]);
});

test('every plotted line called Torque uses it, in the source and the built bundle', () => {
  const lines = FRAMEWORK_CHART_SPECS.flatMap((s) => [...(s.series || []), ...(s.panels || []).flatMap((p) => p.series || [])])
    .filter((s) => s.key === 'torque' || s.label === 'Torque');
  assert.ok(lines.length >= 1);
  for (const s of lines) assert.equal(s.tier, 'torque');
  assert.match(BUNDLE, /key:"torque",tier:"torque"/);
  assert.match(BUNDLE, /postureTorque:"#6B9AD4"/);
  assert.match(BUNDLE, /postureTorque:"#2F5E96"/);
});

test('the 70+ score band keeps one colour across postures', () => {
  const bands = spec('p5-posture-sizing').rangeSteps.columns.flatMap((c) => c.steps).filter((s) => /^70\+/.test(s.valueLabel));
  assert.deepEqual(bands.map((b) => b.tier), ['primary', 'primary']);
});

test('on a phone the Hype line carries its name', () => {
  const hype = spec('p5-operating-system').series.find((s) => s.key === 'hype');
  assert.equal(hype.phoneLabel.text, 'Hype');
  assert.match(BUNDLE, /phoneLabel:\{text:"Hype"/);
});

test('the floating menu button leaves while it is over a chart, and a keyboard can still summon it', () => {
  const core = read('public/site-b/reading-core.js');
  assert.match(core, /querySelectorAll\('\[data-fc-chart\]'\)/);
  assert.match(core, /classList\.toggle\('is-yielding'/);
  assert.match(read('public/site-b/reading-system.css'), /\.drawer-toggle\.is-yielding:not\(:focus-visible\) \{\s*opacity: 0;/);
});

test('on a phone the backbone note sits under the Bitcoin line, clear of its name', () => {
  const [note] = spec('p5-operating-system').notes;
  const btc = spec('p5-operating-system').series.find((s) => s.key === 'bitcoin').pts;
  for (const p of btc.filter((q) => q.x >= note.phone.x)) assert.ok(p.y - note.phone.y > 0.12, `line at x=${p.x} meets the note`);
  assert.match(BUNDLE, /phone:\{x:8\.12,y:\.13,anchor:"start"\}/);
});
