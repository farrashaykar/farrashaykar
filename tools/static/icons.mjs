// Inline real-colour logo renderer for SVGs (icons pulled from Iconify; see tools/static/icons/).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ICON_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'icons');
const cache = new Map();

export function loadIcon(file) {
  if (cache.has(file)) return cache.get(file);
  const raw = fs.readFileSync(path.join(ICON_DIR, file), 'utf8');
  const m = raw.match(/<svg([^>]*)>([\s\S]*)<\/svg>/);
  if (!m) throw new Error(`bad icon file: ${file}`);
  const attrs = m[1];
  const vb = (attrs.match(/viewBox="([^"]+)"/) || [])[1] || '0 0 24 24';
  const ic = { inner: m[2].trim(), vb: vb.trim().split(/\s+/).map(Number) };
  cache.set(file, ic);
  return ic;
}

// Draw an icon inside a square box (x, y, size). `color` replaces currentColor / sets inherited fill.
export function iconAt(file, x, y, size, o = {}) {
  const { color = null, vbOverride = null } = o;
  const ic = loadIcon(file);
  const [vx, vy, vw, vh] = vbOverride || ic.vb;
  const s = size / Math.max(vw, vh);
  const dx = x + (size - vw * s) / 2 - vx * s;
  const dy = y + (size - vh * s) / 2 - vy * s;
  let inner = ic.inner.replace(/currentColor/g, color || '#000000');
  return `<g transform="translate(${dx.toFixed(2)} ${dy.toFixed(2)}) scale(${s.toFixed(4)})"${color ? ` fill="${color}"` : ''}>${inner}</g>`;
}
