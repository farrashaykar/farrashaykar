// HERO — quiet two-column profile card on a soft neutral canvas (no photo, theme-aware).
import { T, panel, svgDoc, fit, textW } from './theme.mjs';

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

export function buildHero(P) {
  const W = 1000, H = 420;
  const leftX = 64;
  const tagline1 = 'I turn business and finance questions into working systems,';
  const tagline2 = 'through research, structured data, and automation.';

  let body = panel(W, H, P, { rx: 24 });

  // left: identity + positioning
  body += T(leftX, 98, 'Business Operations · Systems Builder', { size: 14, weight: 650, fill: P.accentText, ls: 0.1 });
  body += T(leftX, 168, 'Farras Haykar', { size: 56, weight: 700, fill: P.ink, ls: -1.4 });
  body += T(leftX, 206, 'Business Operations Associate at Ruangguru', { size: 20, weight: 600, fill: P.ink });
  body += T(leftX, 242, tagline1, { size: 17.5, fill: P.sub });
  body += T(leftX, 265, tagline2, { size: 17.5, fill: P.sub });

  const chips = [
    { label: 'AI agents & MCP', bg: P.accentSoft, fg: P.accentText, stroke: P.accentSoftStroke },
    { label: 'Open source · Rust', bg: P.tile, fg: P.iconMuted, stroke: P.tileStroke },
    { label: 'Open to collaboration', bg: P.tile, fg: P.iconMuted, stroke: P.tileStroke, dot: P.green }
  ];
  const widths = chips.map((c) => chipWidth(c.label, c));
  const gap = 9;
  const totalW = widths.reduce((s, w) => s + w, 0) + gap * (chips.length - 1);
  let cx = leftX;
  chips.forEach((c, i) => {
    body += chip(cx, 300, c.label, c).svg;
    cx += widths[i] + gap;
  });

  // right: compact "at a glance" panel
  const px = 660, py = 60, pw = 276, ph = 300, ix = px + 24, iw = pw - 46;
  body += `<rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="20" fill="${P.tile}" stroke="${P.tileStroke}"/>`;
  body += T(ix, py + 34, 'At a glance', { size: 12.5, weight: 650, fill: P.tertiary, ls: 0.4 });

  const rows = [
    ['Now', 'Ruangguru', 'Business Operations Associate'],
    ['Building now', 'AnywhereMCP', 'MCP gateway in Rust · 100+ stars'],
    ['Focused on', 'AI agents and quant systems', 'Agent skills, tools, MCP servers']
  ];
  rows.forEach(([label, value, note], i) => {
    const top = py + 62 + i * 78;
    body += T(ix, top, label, { size: 12, weight: 500, fill: P.tertiary });
    body += T(ix, top + 22, value, { size: 16, weight: 650, fill: P.ink });
    body += T(ix, top + 41, note, { size: 13, fill: P.sub });
    fit(`hero glance value ${label}`, iw, textW(value, 16, 650));
    fit(`hero glance note ${label}`, iw, textW(note, 13));
    if (i < rows.length - 1) body += `<line x1="${ix}" y1="${top + 58}" x2="${px + pw - 24}" y2="${top + 58}" stroke="${P.hair}" stroke-width="1"/>`;
  });

  fit('hero tagline 1', px - leftX - 36, textW(tagline1, 17.5));
  fit('hero tagline 2', px - leftX - 36, textW(tagline2, 17.5));
  fit('hero role', px - leftX - 36, textW('Business Operations Associate at Ruangguru', 20, 600));
  fit('hero name', px - leftX - 36, textW('Farras Haykar', 56, 700) - 6);
  fit('hero chips', px - leftX - 20, totalW);
  return svgDoc(W, H, '', body);
}
