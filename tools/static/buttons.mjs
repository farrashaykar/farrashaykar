// CONTACT buttons — email (primary), LinkedIn (secondary), GitHub (secondary).
import { T, svgDoc, textW } from './theme.mjs';
import { iconAt } from './icons.mjs';

const ENVELOPE = `<rect x="3" y="5.2" width="18" height="13.6" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="m4.2 7.4 7.8 6 7.8-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;

function glyphSvg(kind, x, y, size) {
  if (kind === 'github') return iconAt('simple-icons__github.svg', x, y, size, { color: '#ffffff' });
  const s = size / 24;
  return `<g transform="translate(${x} ${y}) scale(${s})" color="#ffffff">${ENVELOPE}</g>`;
}

function button(P, o) {
  const { label, variant, icon, h = 54 } = o;
  const size = 15.6, weight = 620;
  const labelW = textW(label, size, weight);
  const W = Math.ceil(28 + labelW + 42 + 2);
  const H = h + 6;
  const cy = H / 2 + 1;
  const iconTop = cy - 12.5;
  const defs = `<filter id="btnShadow" x="-10%" y="-20%" width="120%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="${P.dark ? '#000000' : '#1B2A4A'}" flood-opacity="${P.dark ? 0.30 : 0.10}"/></filter>`;
  let b = '';
  if (variant === 'primary') {
    b += `<rect x="1" y="1" width="${W - 2}" height="${h - 2}" rx="14" fill="#0A7CFF" stroke="#0066D6" filter="url(#btnShadow)"/>`;
    b += `<rect x="1.5" y="1.5" width="${W - 3}" height="${h - 3}" rx="13.5" fill="none" stroke="#FFFFFF" stroke-opacity="0.24"/>`;
    b += `<rect x="17" y="${iconTop}" width="25" height="25" rx="7.5" fill="#FFFFFF" fill-opacity="0.20"/>`;
    b += glyphSvg(icon, 21, iconTop + 4, 17);
    b += T(51, cy + size * 0.35, label, { size, weight, fill: '#FFFFFF' });
  } else {
    b += `<rect x="1" y="1" width="${W - 2}" height="${h - 2}" rx="14" fill="${P.buttonSecondary}" stroke="${P.buttonSecondaryStroke}" filter="url(#btnShadow)"/>`;
    const bg = icon === 'linkedin' ? '#0A66C2' : '#24292F';
    b += `<rect x="17" y="${iconTop}" width="25" height="25" rx="7.5" fill="${bg}"/>`;
    if (icon === 'linkedin') b += T(29.5, iconTop + 17.4, 'in', { size: 14.5, weight: 700, fill: '#FFFFFF', anchor: 'middle' });
    else b += glyphSvg(icon, 21, iconTop + 4, 17);
    b += T(51, cy + size * 0.35, label, { size, weight, fill: P.ink });
  }
  return svgDoc(W, H, defs, b);
}

export function buildButtons(P) {
  return {
    'btn-email.svg': button(P, { label: 'contact.farrashaykar@gmail.com', variant: 'primary', icon: 'envelope' }),
    'btn-linkedin.svg': button(P, { label: 'Connect on LinkedIn', variant: 'secondary', icon: 'linkedin' }),
    'btn-github.svg': button(P, { label: 'Follow on GitHub', variant: 'secondary', icon: 'github' })
  };
}
