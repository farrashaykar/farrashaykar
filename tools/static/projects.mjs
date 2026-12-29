// SELECTED PROJECTS — two featured open-source cards on top, two compact cards below.
import { T, panel, svgDoc, fit, textW } from './theme.mjs';

const TERMINAL = `<path d="M5 8.2 9.6 12 5 15.8M12.2 15.8h6.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
const GAMEPAD = `<path d="M7.6 8h8.8a4.6 4.6 0 0 1 4.5 5.5l-.6 3a2.2 2.2 0 0 1-4 1l-1.2-1.7H8.9l-1.2 1.7a2.2 2.2 0 0 1-4-1l-.6-3A4.6 4.6 0 0 1 7.6 8Z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M8 10.9v3M6.5 12.4h3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="15.3" cy="12.5" r="1.1" fill="currentColor"/><circle cx="17.5" cy="10.7" r="1.1" fill="currentColor"/>`;
const SHIELD = `<path d="M12 3.2 5 5.6v5.2c0 4.2 2.8 7.4 7 9 4.2-1.6 7-4.8 7-9V5.6L12 3.2Z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="m8.8 11.8 2.2 2.2 4.3-4.4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>`;
const PEN = `<path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5Z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M14 6l4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>`;
const LAYERS = `<path d="M12 3.4 3.6 7.8 12 12.2l8.4-4.4L12 3.4Z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M3.6 12 12 16.4 20.4 12" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M3.6 16.2 12 20.6l8.4-4.4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>`;

function glyph(kind, x, y, size, color) {
  const map = { terminal: TERMINAL, gamepad: GAMEPAD, shield: SHIELD, pen: PEN, layers: LAYERS };
  const s = size / 24;
  return `<g transform="translate(${x} ${y}) scale(${s})" color="${color}">${map[kind]}</g>`;
}

function chip(x, y, label, P, o = {}) {
  const { size = 12.4, weight = 600, h = 27, padX = 11, bg = P.canvas, fg = P.iconMuted, stroke = P.tileStroke } = o;
  const w = Math.ceil(textW(label, size, weight) + padX * 2);
  const svg = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${bg}" stroke="${stroke}"/>` +
    T(x + padX, y + h / 2 + size * 0.35, label, { size, weight, fill: fg });
  return { svg, w };
}

function featuredCard(P, c) {
  const { fx, fy, fw, fh, icon, name, tag, tagline, desc, meta } = c;
  let body = `<rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" rx="20" fill="${P.tile}" stroke="${P.tileStroke}"/>`;
  body += `<rect x="${fx + 28}" y="${fy + 28}" width="52" height="52" rx="14" fill="${P.tile}" stroke="${P.tileStroke}"/>`;
  body += glyph(icon, fx + 42, fy + 42, 24, P.accent);
  body += T(fx + 98, fy + 46, name, { size: 26, weight: 700, fill: P.ink, ls: -0.4 });
  fit(`project ${name} title`, 480, textW(name, 26, 700));
  const ox = fx + 98 + textW(name, 26, 700) + 14;
  body += T(ox, fy + 44, tag, { size: 13.5, weight: 600, fill: P.accentText });
  body += T(fx + 98, fy + 71, tagline, { size: 15.5, weight: 600, fill: P.ink });
  body += T(fx + 98, fy + 96, desc[0], { size: 14.3, fill: P.sub });
  body += T(fx + 98, fy + 117, desc[1], { size: 14.3, fill: P.sub });
  fit(`project ${name} desc1`, fw - 98 - 28, textW(desc[0], 14.3));
  fit(`project ${name} desc2`, fw - 98 - 28, textW(desc[1], 14.3));
  body += `<rect x="${fx + 26}" y="${fy + 138}" width="${fw - 52}" height="1" fill="${P.hair}"/>`;
  meta.forEach(([value, label], i) => {
    const mx = fx + 30 + i * 214;
    body += T(mx, fy + 172, value, { size: 19, weight: 700, fill: P.ink });
    body += T(mx, fy + 191, label, { size: 12.5, fill: P.sub });
    fit(`project ${name} meta ${label}`, 200, textW(value, 19, 700));
    fit(`project ${name} meta label ${label}`, 200, textW(label, 12.5));
  });
  return body;
}

export function buildProjects(P) {
  const W = 1000, X0 = 56, Y0 = 28, FH = 212, GAP = 16, CH = 232;
  const H = Y0 + 3 * (FH + GAP) + CH + 28;
  let body = panel(W, H, P, { rx: 24 });

  const featured = [
    {
      fx: X0, fy: Y0, fw: 888, fh: FH,
      icon: 'terminal', name: 'AnywhereMCP', tag: 'Open source · Rust · MIT',
      tagline: 'Self-hosted MCP gateway in Rust',
      desc: ['Connect AI agents from web or desktop clients to your machines, servers, and VPS', 'through secure tunnels, with scoped permissions, human approvals, shared memory, and jobs.'],
      meta: [['100+', 'GitHub stars'], ['15', 'Forks'], ['v1.0.1', 'Latest release'], ['18', 'Topics and integrations']]
    },
    {
      fx: X0, fy: Y0 + FH + GAP, fw: 888, fh: FH,
      icon: 'pen', name: 'not-just-x', tag: 'Open source · MIT · v0.21.0',
      tagline: 'Anti-slop and humanizer skill for every medium',
      desc: ['Flags the habits that make English, Indonesian, and Mandarin text sound machine-made,', "then rewrites them while keeping facts, numbers, and the writer's voice. Zero dependencies."],
      meta: [['600+', 'GitHub stars'], ['v0.21.0', 'Latest release'], ['11', 'Writing mediums'], ['3', 'Languages · EN ID ZH']]
    },
    {
      fx: X0, fy: Y0 + 2 * (FH + GAP), fw: 888, fh: FH,
      icon: 'layers', name: 'content-agent-kit', tag: 'Open source · MIT · v0.1.0',
      tagline: 'Content workflow kit for AI agents',
      desc: ['Carries one idea from brief and research to draft, humanizing, fact-check, QA, and repurposing', 'across 16 formats and 11 channels in English and Indonesian, plus a Chinese pack. Zero-dependency CLI.'],
      meta: [['v0.1.0', 'Latest release'], ['16', 'Formats'], ['11', 'Channels'], ['EN · ID · ZH', 'Languages']]
    }
  ];
  featured.forEach((c) => { body += featuredCard(P, c); });

  // two compact cards
  const cards = [
    {
      x: X0, y: Y0 + 3 * FH + 3 * GAP, w: 436, h: CH,
      kind: 'shield', name: 'Quantitative Trading System', tag: 'Personal system',
      tagline: 'Research and paper-trading system for CFDs',
      desc: ['FX, gold, and index strategies with backtests,', 'hard risk controls, and live monitoring.'],
      chips: ['Financial Systems', 'Risk', 'Research']
    },
    {
      x: X0 + 436 + GAP, y: Y0 + 3 * FH + 3 * GAP, w: 436, h: CH,
      kind: 'gamepad', name: 'PorcaGames', tag: 'Venture · P2MW 2024',
      tagline: 'Funded esports commerce venture',
      desc: ['Built acquisition funnels, monetization, and partnerships,', 'plus cross-functional operations for post-funding growth.'],
      chips: ['Venture Building', 'GTM', 'Operations']
    }
  ];
  cards.forEach((c) => {
    body += `<rect x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" rx="20" fill="${P.tile}" stroke="${P.tileStroke}"/>`;
    body += `<rect x="${c.x + 24}" y="${c.y + 24}" width="44" height="44" rx="12" fill="${P.canvas}" stroke="${P.tileStroke}"/>`;
    body += glyph(c.kind, c.x + 35, c.y + 35, 22, P.accent);
    body += T(c.x + 80, c.y + 46, c.name, { size: 19.5, weight: 700, fill: P.ink, ls: -0.2 });
    body += T(c.x + 80, c.y + 64, c.tag, { size: 12.8, weight: 600, fill: P.accentText });
    fit(`project title ${c.name}`, c.w - 80 - 20, textW(c.name, 19.5, 700));
    fit(`project tag ${c.name}`, c.w - 80 - 20, textW(c.tag, 12.8, 600));
    body += T(c.x + 24, c.y + 106, c.tagline, { size: 14.8, weight: 600, fill: P.ink });
    fit(`project tagline ${c.name}`, c.w - 48, textW(c.tagline, 14.8, 600));
    body += T(c.x + 24, c.y + 131, c.desc[0], { size: 14.2, fill: P.sub });
    body += T(c.x + 24, c.y + 151, c.desc[1], { size: 14.2, fill: P.sub });
    fit(`project desc ${c.name} l1`, c.w - 48, textW(c.desc[0], 14.2));
    fit(`project desc ${c.name} l2`, c.w - 48, textW(c.desc[1], 14.2));
    let px = c.x + 24;
    for (const ch of c.chips) {
      const p = chip(px, c.y + 176, ch, P, { bg: P.canvas });
      body += p.svg;
      px += p.w + 7;
    }
    fit(`project chips ${c.name}`, c.w - 48, px - c.x - 24);
  });
  return svgDoc(W, H, '', body);
}
