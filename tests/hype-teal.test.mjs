/**
 * Hype is teal, never pink (owner ruling 2026-12-31)
 *
 * Run: node --test tests/hype-teal.test.mjs
 *
 * One hue on every surface that draws Hype: the tokens, the two exhibits, and
 * the built chart bundle the pages load. On paper the teal is too pale to read
 * as small text, so type gets a darker shade of the same hue.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const TOKENS = read('public/site-b/tokens.css');
const CSS = read('public/site-b/reading-system.css');
const BUNDLE = read('public/site-b/site-b-charts.js');
const { PALETTES } = await import(pathToFileURL(path.join(ROOT, 'components/framework-charts/palette.js')).href);

const TEAL = '#3f9fab';
const values = (name) => [...TOKENS.matchAll(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`, 'g'))].map((m) => m[1].toLowerCase());
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lum = (h) => {
  const [r, g, b] = rgb(h).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const hue = (h) => {
  const [r, g, b] = rgb(h); const mx = Math.max(r, g, b), d = mx - Math.min(r, g, b);
  return 60 * (mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4);
};

test('the Hype tokens are the app\'s teal, and paper type is a darker shade of it', () => {
  assert.deepEqual(values('posture-hype'), [TEAL], 'one mark colour, inherited by dark');
  const [light, dark] = values('posture-hype-fg');
  assert.equal(dark, TEAL);
  assert.ok(Math.abs(hue(light) - hue(TEAL)) < 8, `${light} left the teal hue`);
  for (const bg of ['#f7f4ec', '#fbf8f1', '#f3efe6']) assert.ok(contrast(light, bg) >= 4.5, `${light} on ${bg}`);
  for (const bg of ['#14171a', '#1b2129']) assert.ok(contrast(dark, bg) >= 4.5, `${dark} on ${bg}`);
});

test('both exhibits that draw Hype use it, in the source and in the built bundle', () => {
  assert.equal(PALETTES.light.postureHype.toLowerCase(), TEAL);
  assert.equal(PALETTES.dark.postureHype.toLowerCase(), TEAL);
  assert.equal(PALETTES.dark.postureHypeLine.toLowerCase(), TEAL);
  assert.equal(PALETTES.light.postureHypeLine.toLowerCase(), values('posture-hype-fg')[0], 'the thin line on paper takes the darker shade');
  assert.match(BUNDLE, /bandStressText:"#D29C92",postureHype:"#3F9FAB",postureHypeLine:"#3F9FAB"/);
  assert.match(BUNDLE, /bandStressText:"#834A41",postureHype:"#3F9FAB",postureHypeLine:"#0F7580"/);
  assert.match(BUNDLE, /tier==="hype"\?\w+\.postureHypeLine:/);
  const specs = read('components/framework-charts/chart-specs.mjs');
  assert.match(specs, /key: 'hype', tier: 'hype'/);
  assert.match(specs, /id: 'h-band', from: 2, to: 5, tier: 'hype'/);
  assert.equal(BUNDLE.split('postureHype:"#3F9FAB"').length - 1, 2);
  assert.match(BUNDLE, /key:"hype",tier:"hype"/);
  assert.match(BUNDLE, /id:"h-band",from:2,to:5,tier:"hype"/);
});

test('no pink is left on the reading surface', () => {
  for (const [name, src] of [['tokens.css', TOKENS], ['reading-system.css', CSS]]) {
    assert.doesNotMatch(src, /#be185d|#f472b6|\bpink\b/i, name);
  }
});
