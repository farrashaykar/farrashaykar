// RESEARCH INTERESTS — ten rows in two quiet cards, duotone icons tinted per topic.
import { T, panel, svgDoc, fit, textW } from './theme.mjs';
import { iconAt } from './icons.mjs';

function rgba(hex, alpha) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}

const DARK_TINT = {
  '#0071E3': '#4DA3FF',
  '#7C3AED': '#A78BFA',
  '#0D9488': '#2DD4BF',
  '#E08600': '#F5A623',
  '#16A34A': '#4ADE80'
};

export function buildResearch(P) {
  const topics = [
    ['solar__cpu-bolt-bold-duotone.svg', 'Applied AI Projects', 'Practical LLM and agent builds for real workflows', '#0071E3'],
    ['solar__routing-2-bold-duotone.svg', 'AI Agents', 'Agent skills, tools, MCP servers, and harnesses', '#7C3AED'],
    ['solar__layers-bold-duotone.svg', 'Agent Infrastructure', 'Reusable tooling and evaluation for agent workflows', '#0D9488'],
    ['solar__settings-bold-duotone.svg', 'Operations', 'Workflow design, SOPs, and internal tools', '#E08600'],
    ['solar__users-group-rounded-bold-duotone.svg', 'HR', 'AI use in people operations and team workflows', '#7C3AED'],
    ['solar__document-text-bold-duotone.svg', 'AI in Content', 'Assisted research, writing, and media workflows', '#0D9488'],
    ['solar__flag-bold-duotone.svg', 'Optimizing Business Processes', 'Process mapping, efficiency, and working prototypes', '#16A34A'],
    ['solar__graph-up-bold-duotone.svg', 'Investment', 'Screening, market thesis, and evidence-first analysis', '#0071E3'],
    ['solar__atom-bold-duotone.svg', 'Neural Networks', 'Forecasting, retrieval, and embedding experiments', '#7C3AED'],
    ['solar__chart-candlestick-bold-duotone.svg', 'Quantitative Trading', 'Signals, backtests, and risk controls for CFDs', '#E08600']
  ];

  const W = 1000, Y0 = 24;
  const CW = 436, GAP = 16, X0 = 56;
  const rowH = 76, padTop = 6;
  const CH = padTop + 5 * rowH;
  const H = Y0 + CH + 24;
  let body = panel(W, H, P, { rx: 24 });
  [0, 1].forEach((col) => {
    const x = X0 + col * (CW + GAP);
    body += `<rect x="${x}" y="${Y0}" width="${CW}" height="${CH}" rx="18" fill="${P.tile}" stroke="${P.tileStroke}"/>`;
    for (let r = 0; r < 5; r++) {
      const i = col * 5 + r;
      const [icon, title, desc, accent] = topics[i];
      const tone = P.dark ? (DARK_TINT[accent] || accent) : accent;
      const top = Y0 + padTop + r * rowH;
      const ix = x + 18, iy = top + 19;
      body += `<rect x="${ix}" y="${iy}" width="38" height="38" rx="11" fill="${rgba(tone, P.dark ? 0.18 : 0.12)}"/>`;
      body += iconAt(icon, ix + 8, iy + 8, 22, { color: tone });
      body += T(x + 70, top + 38, title, { size: 15.5, weight: 650, fill: P.ink });
      body += T(x + 70, top + 57, desc, { size: 13, fill: P.sub });
      fit(`research title ${title}`, CW - 70 - 14, textW(title, 15.5, 650));
      fit(`research desc ${title}`, CW - 70 - 14, textW(desc, 13));
      if (r < 4) body += `<line x1="${x + 70}" y1="${top + rowH}" x2="${x + CW - 18}" y2="${top + rowH}" stroke="${P.hair}" stroke-width="1"/>`;
    }
  });
  return svgDoc(W, H, '', body);
}
