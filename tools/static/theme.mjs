// Shared palettes + SVG helpers for the profile asset generator (light + dark).
// Design language: quiet Apple-like panels — soft neutral canvas, hairlines, one blue accent.
export const LIGHT = {
  dark: false,
  canvas: '#F5F5F7', canvasStroke: '#E8E8ED',
  ink: '#1D1D1F', sub: '#6E6E73', tertiary: '#86868B',
  hair: '#E2E2E7',
  accent: '#0071E3', accentText: '#0066CC', accentSoft: '#E4EEFF', accentSoftStroke: '#CFE0FF',
  green: '#34C759', greenText: '#1D8A3E',
  tile: '#FFFFFF', tileStroke: '#E2E2E7', iconInk: '#1D1D1F', iconMuted: '#3A3A3C',
  cal: ['#E9E9ED', '#D3E4FF', '#9DC4FF', '#4D9BFF', '#0071E3'],
  proj: { mcp: ['#3B9CFF', '#0071E3'], porca: ['#FF7A59', '#FF3B30'], quant: ['#40C8E0', '#0A8FA8'] },
  buttonSecondary: '#F5F5F7', buttonSecondaryStroke: '#E2E2E7'
};

export const DARK = {
  dark: true,
  canvas: '#16171A', canvasStroke: '#2A2B30',
  ink: '#F5F5F7', sub: '#A1A1A6', tertiary: '#8E8E93',
  hair: '#2C2D32',
  accent: '#4DA3FF', accentText: '#6FB5FF', accentSoft: '#13294A', accentSoftStroke: '#1E3E6B',
  green: '#30D158', greenText: '#6EE7A0',
  tile: '#1F2024', tileStroke: '#34353B', iconInk: '#F5F5F7', iconMuted: '#C7C7CC',
  cal: ['#24252A', '#12305A', '#1C4C8F', '#2F7FE0', '#6FB8FF'],
  proj: { mcp: ['#4DA3FF', '#0A6BE0'], porca: ['#FF8A6B', '#FF453A'], quant: ['#4DD4EA', '#0A9DB8'] },
  buttonSecondary: '#1F2024', buttonSecondaryStroke: '#3A3B42'
};

export const FONT_STYLE = `<style>text{font-family:-apple-system,BlinkMacSystemFont,'SF Pro Display','SF Pro Text','Helvetica Neue','Segoe UI',Roboto,Arial,sans-serif}.mono{font-family:ui-monospace,'SF Mono',SFMono-Regular,Menlo,Consolas,'Liberation Mono',monospace}</style>`;

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function charW(ch) {
  if (ch === ' ') return 0.28;
  if ("iljtfI.,:;!|'`".includes(ch)) return 0.30;
  if ('mwMW'.includes(ch)) return 0.86;
  if (ch >= 'A' && ch <= 'Z') return 0.66;
  if (ch >= '0' && ch <= '9') return 0.58;
  if (ch === '·' || ch === '—' || ch === '–' || ch === '+' || ch === '→' || ch === '•') return 0.62;
  if (ch === '&') return 0.68;
  if (ch === '@') return 0.86;
  return 0.54;
}
export function textW(s, size, weight = 400) {
  let w = 0;
  for (const ch of s) w += charW(ch);
  return w * size * (weight >= 600 ? 1.04 : 1.0);
}

export function T(x, y, str, o = {}) {
  const { size = 16, weight = 400, fill = LIGHT.ink, anchor = 'start', cls = '', ls = 0, opacity = 1 } = o;
  return `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}"${anchor !== 'start' ? ` text-anchor="${anchor}"` : ''}${cls ? ` class="${cls}"` : ''}${ls ? ` letter-spacing="${ls}"` : ''}${opacity < 1 ? ` opacity="${opacity}"` : ''}>${esc(str)}</text>`;
}

// A soft, borderless-feeling canvas panel used by every section image.
export function panel(W, H, P, o = {}) {
  const { rx = 24 } = o;
  return `<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="${rx - 0.5}" fill="${P.canvas}"/>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="${rx - 1}" fill="none" stroke="${P.canvasStroke}" stroke-width="1"/>`;
}

export function svgDoc(w, h, defs, body) {
  const defsBlock = defs && defs.trim() ? `<defs>\n${defs}\n</defs>\n` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img">
${FONT_STYLE}
${defsBlock}${body}
</svg>
`;
}

export const warnings = [];
export function fit(label, avail, needed) {
  if (needed > avail + 0.5) warnings.push(`OVERFLOW ${label}: needs ${needed.toFixed(1)}px, has ${avail}px`);
}
