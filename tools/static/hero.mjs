// HERO — Spotlight bento: tinted canvas with a soft accent glow, a frosted hero card, and three bento tiles (theme-aware).
import { T, svgDoc, fit, textW } from './theme.mjs';

function chipWidth(label, o) {
  const { dot = null, size = 13.5, weight = 600, padX = 14 } = o;
  return Math.ceil(textW(label, size, weight) + padX * 2 + (dot ? 15 : 0));
}

function chip(x, y, label, o) {
  const { bg, fg, stroke, dot = null, size = 13.5, weight = 600, h = 32, padX = 14 } = o;
  const w = chipWidth(label, o);
  const dotW = dot ? 15 : 0;
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${bg}" stroke="${stroke}"/>`;
  if (dot) s += `<circle cx="${x + padX + 4}" cy="${y + h / 2}" r="3.6" fill="${dot}"/>`;
  s += T(x + padX + dotW, y + h / 2 + size * 0.35, label, { size, weight, fill: fg });
  return { svg: s, w };
}

// Text layers from the Figma concept are top-anchored at 100% line height; 0.86 approximates the baseline offset.
const base = (top, size) => +(top + size * 0.86).toFixed(2);

export function buildHero(P) {
  const W = 1000, H = 360;
  const defs = `<clipPath id="heroGlowClip"><rect x="0" y="0" width="${W}" height="${H}" rx="28"/></clipPath>`;

  let body = `<rect x="0" y="0" width="${W}" height="${H}" rx="28" fill="${P.canvas}"/>`;
  body += `<g clip-path="url(#heroGlowClip)">`;
  body += `<ellipse cx="880" cy="80" rx="230" ry="230" fill="${P.accent}" opacity="0.14"/>`;
  body += `<ellipse cx="40" cy="390" rx="180" ry="180" fill="${P.accent}" opacity="0.10"/>`;
  body += `</g>`;
  body += `<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="27.5" fill="none" stroke="${P.canvasStroke}" stroke-width="1"/>`;

  // frosted hero card
  const cx0 = 40, cy0 = 48, cw = 560, ch = 264;
  body += `<rect x="${cx0}" y="${cy0}" width="${cw}" height="${ch}" rx="20" fill="${P.tile}" fill-opacity="0.86" stroke="${P.tileStroke}" stroke-width="1"/>`;
  const tx = cx0 + 28;
  body += T(tx, base(cy0 + 28, 12.5), 'BUSINESS OPERATIONS · SYSTEMS BUILDER', { size: 12.5, weight: 650, fill: P.accentText, ls: 1.3 });
  body += T(tx, base(cy0 + 50, 52), 'Farras Haykar', { size: 52, weight: 700, fill: P.ink, ls: -1.4 });
  body += T(tx, base(cy0 + 116, 18), 'Business Operations Associate at Ruangguru', { size: 18, weight: 600, fill: P.ink });
  const tagline1 = 'I turn business and finance questions into working systems,';
  const tagline2 = 'through research, structured data, and automation.';
  body += T(tx, base(cy0 + 148, 16), tagline1, { size: 16, fill: P.sub });
  body += T(tx, base(cy0 + 170, 16), tagline2, { size: 16, fill: P.sub });

  const chips = [
    { label: 'AI agents & MCP', bg: P.accentSoft, fg: P.accentText, stroke: P.accentSoftStroke },
    { label: 'Open source · Rust', bg: P.tile, fg: P.iconMuted, stroke: P.tileStroke },
    { label: 'Open to collaboration', bg: P.tile, fg: P.iconMuted, stroke: P.tileStroke, dot: P.green }
  ];
  const gap = 8;
  const widths = chips.map((c) => chipWidth(c.label, c));
  let px = tx;
  const pillY = cy0 + 212;
  chips.forEach((c, i) => {
    body += chip(px, pillY, c.label, c).svg;
    px += widths[i] + gap;
  });
  fit('hero pills', cx0 + cw - 28 - tx, px - gap - tx);

  fit('hero eyebrow', cw - 56, textW('BUSINESS OPERATIONS · SYSTEMS BUILDER', 12.5, 650) + 26 * 1.3);
  fit('hero name', cw - 56, textW('Farras Haykar', 52, 700) - 4);
  fit('hero role', cw - 56, textW('Business Operations Associate at Ruangguru', 18, 600));
  fit('hero tagline 1', cw - 56, textW(tagline1, 16));
  fit('hero tagline 2', cw - 56, textW(tagline2, 16));

  // three bento tiles on the right
  const tiles = [
    ['NOW', 'Ruangguru', 'Business Operations Associate'],
    ['BUILDING NOW', 'AnywhereMCP', 'MCP gateway in Rust · 100+ stars'],
    ['FOCUSED ON', 'AI agents and quant systems', 'Agent skills, tools, MCP servers']
  ];
  const bx = 624, bw = 336, bh = 76;
  tiles.forEach(([label, value, note], i) => {
    const by = 48 + i * 94;
    body += `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="18" fill="${P.tile}" stroke="${P.tileStroke}" stroke-width="1"/>`;
    body += T(bx + 20, base(by + 14, 10.5), label, { size: 10.5, weight: 650, fill: P.tertiary, ls: 1.2 });
    body += T(bx + 20, base(by + 30, 16), value, { size: 16, weight: 650, fill: P.ink });
    body += T(bx + 20, base(by + 51, 12.5), note, { size: 12.5, fill: P.sub });
    fit(`hero tile value ${label}`, bw - 40, textW(value, 16, 650));
    fit(`hero tile note ${label}`, bw - 40, textW(note, 12.5));
  });

  return svgDoc(W, H, defs, body);
}
