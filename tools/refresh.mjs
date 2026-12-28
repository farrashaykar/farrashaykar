#!/usr/bin/env node
// Regenerate the dynamic profile assets from public GitHub data and tools/now.json:
//   assets/stats.svg, assets/analytics.svg, assets/widget-now.svg, assets/calendar.svg (+ dark/ variants)
//
// No dependencies. Run locally with:
//   node tools/refresh.mjs
// Set GITHUB_TOKEN (a fine-grained or classic token with public read access) to use the
// official GraphQL contributions calendar and avoid low unauthenticated REST rate limits.
// In GitHub Actions the workflow provides secrets.GITHUB_TOKEN automatically.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const ASSETS = path.join(ROOT, 'assets');
const DARK_DIR = path.join(ASSETS, 'dark');
const NOW_FILE = path.join(__dirname, 'now.json');
const USER = 'farrashaykar';
const TOKEN = process.env.GITHUB_TOKEN || '';
const UA = 'farrashaykar-profile-refresh';

// ---------------------------------------------------------------------------
// Palettes + SVG helpers (keep in sync with tools/static/theme.mjs)
// ---------------------------------------------------------------------------

const LIGHT = {
  dark: false,
  canvas: '#F5F5F7', canvasStroke: '#E8E8ED',
  ink: '#1D1D1F', sub: '#6E6E73', tertiary: '#86868B',
  hair: '#E2E2E7',
  accent: '#0071E3', accentText: '#0066CC', accentSoft: '#E4EEFF', accentSoftStroke: '#CFE0FF',
  green: '#34C759', greenText: '#1D8A3E',
  tile: '#FFFFFF', tileStroke: '#E2E2E7', iconInk: '#1D1D1F', iconMuted: '#3A3A3C',
  cal: ['#E9E9ED', '#D3E4FF', '#9DC4FF', '#4D9BFF', '#0071E3'],
  nowIcon: '#0071E3'
};

const DARK = {
  dark: true,
  canvas: '#16171A', canvasStroke: '#2A2B30',
  ink: '#F5F5F7', sub: '#A1A1A6', tertiary: '#8E8E93',
  hair: '#2C2D32',
  accent: '#4DA3FF', accentText: '#6FB5FF', accentSoft: '#13294A', accentSoftStroke: '#1E3E6B',
  green: '#30D158', greenText: '#6EE7A0',
  tile: '#1F2024', tileStroke: '#34353B', iconInk: '#F5F5F7', iconMuted: '#C7C7CC',
  cal: ['#24252A', '#12305A', '#1C4C8F', '#2F7FE0', '#6FB8FF'],
  nowIcon: '#0A6BE0'
};

const FONT_STYLE = `<style>text{font-family:-apple-system,BlinkMacSystemFont,'SF Pro Display','SF Pro Text','Helvetica Neue','Segoe UI',Roboto,Arial,sans-serif}.mono{font-family:ui-monospace,'SF Mono',SFMono-Regular,Menlo,Consolas,'Liberation Mono',monospace}</style>`;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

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

function textW(s, size, weight = 400) {
  let w = 0;
  for (const ch of s) w += charW(ch);
  return w * size * (weight >= 600 ? 1.04 : 1.0);
}

function T(x, y, str, o = {}) {
  const { size = 16, weight = 400, fill = LIGHT.ink, anchor = 'start', cls = '', ls = 0 } = o;
  return `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}"${anchor !== 'start' ? ` text-anchor="${anchor}"` : ''}${cls ? ` class="${cls}"` : ''}${ls ? ` letter-spacing="${ls}"` : ''}>${esc(str)}</text>`;
}

function panel(W, H, P, o = {}) {
  const { rx = 24 } = o;
  return `<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="${rx - 0.5}" fill="${P.canvas}"/>\n<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="${rx - 1}" fill="none" stroke="${P.canvasStroke}" stroke-width="1"/>`;
}

function svgDoc(w, h, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img">\n${FONT_STYLE}\n${body}\n</svg>\n`;
}

const warnings = [];
function fit(label, avail, needed) {
  if (needed > avail + 0.5) warnings.push(`OVERFLOW ${label}: needs ${needed.toFixed(1)}px, has ${avail}px`);
}

const monthShort = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmtShort = (iso) => `${monthShort[Number(iso.slice(5, 7)) - 1]} ${Number(iso.slice(8, 10))}`;
const fmtLong = (date) => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(date);

// ---------------------------------------------------------------------------
// Asset builders
// ---------------------------------------------------------------------------

function buildAnalytics(P, m) {
  const W = 1000, H = 224;
  const x = 56, y = 24, w = 888, h = 176;
  let body = panel(W, H, P, { rx: 24 });
  body += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="20" fill="${P.tile}" stroke="${P.tileStroke}"/>`;
  body += T(x + 28, y + 35, 'GitHub overview', { size: 16.5, weight: 700, fill: P.ink });
  body += T(x + 28, y + 54, `Last 12 months · updated ${m.updatedLabel}`, { size: 13, fill: P.sub });
  body += `<line x1="${x + 28}" y1="${y + 72}" x2="${x + w - 28}" y2="${y + 72}" stroke="${P.hair}" stroke-width="1"/>`;

  const stats = [
    [m.total.toLocaleString('en-US'), 'Contributions'],
    [String(m.activeDays), 'Active days'],
    [`${m.currentStreak} ${m.currentStreak === 1 ? 'day' : 'days'}`, 'Current streak'],
    [`${m.longestStreak} ${m.longestStreak === 1 ? 'day' : 'days'}`, 'Longest streak'],
    [String(m.publicRepos), 'Public repos'],
    [String(m.stars), 'Stars earned']
  ];
  const left = x + 28, right = x + w - 28;
  const colW = (right - left) / stats.length;
  stats.forEach(([value, label], i) => {
    const edge = left + i * colW;
    const cx = i ? edge + 16 : edge;
    if (i) body += `<line x1="${edge.toFixed(1)}" y1="${y + 92}" x2="${edge.toFixed(1)}" y2="${y + 148}" stroke="${P.hair}" stroke-width="1"/>`;
    body += T(cx, y + 126, value, { size: 22, weight: 700, fill: P.ink, ls: -0.2 });
    body += T(cx, y + 148, label, { size: 12.2, weight: 500, fill: P.sub });
    const avail = colW - (i ? 32 : 16);
    fit(`analytics value ${label}`, avail, textW(value, 22, 700));
    fit(`analytics label ${label}`, avail, textW(label, 12.2, 500));
  });
  return svgDoc(W, H, body);
}

// Top-anchored Figma text layers sit at 100% line height; 0.86 approximates the baseline offset.
const topBase = (top, size) => +(top + size * 0.86).toFixed(2);
const STAT_ICONS = {
  star: '<path d="M12 3.6l2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8L12 3.6Z"/>',
  user: '<circle cx="12" cy="8.2" r="3.6"/><path d="M4.8 19.4c.6-3.5 3.5-5.6 7.2-5.6s6.6 2.1 7.2 5.6"/>',
  eye: '<path d="M2.6 12s3.4-6 9.4-6 9.4 6 9.4 6-3.4 6-9.4 6-9.4-6-9.4-6Z"/><circle cx="12" cy="12" r="2.6"/>'
};

function buildStats(P, m) {
  const W = 1000, H = 76, GAP = 12;
  const tw = (W - GAP * 2) / 3;
  const f = (n) => Number(n.toFixed(2));
  const stats = [
    ['star', 'ANYWHEREMCP STARS', String(m.stars)],
    ['user', 'FOLLOWERS', String(m.followers)],
    ['eye', 'PROFILE VIEWS', String(m.profileViews)]
  ];
  let body = `<desc>profile-views ${m.profileViews}</desc>`;
  stats.forEach(([icon, label, value], i) => {
    const x = i * (tw + GAP);
    body += `<rect x="${f(x)}" y="0" width="${f(tw)}" height="${H}" rx="18" fill="${P.tile}" stroke="${P.tileStroke}" stroke-width="1"/>`;
    body += `<rect x="${f(x + 18)}" y="20" width="36" height="36" rx="11" fill="${P.accentSoft}"/>`;
    body += `<g transform="translate(${f(x + 27)} 29) scale(0.75)" fill="none" stroke="${P.accentText}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${STAT_ICONS[icon]}</g>`;
    body += T(x + 68, topBase(19, 10.5), label, { size: 10.5, weight: 650, fill: P.tertiary, ls: 1.1 });
    body += T(x + 68, topBase(35, 21), value, { size: 21, weight: 700, fill: P.ink });
    fit(`stats label ${label}`, tw - 68 - 18, textW(label, 10.5, 650) + label.length * 1.1);
    fit(`stats value ${label}`, tw - 68 - 18, textW(value, 21, 700));
  });
  return svgDoc(W, H, body);
}

function buildNow(P, rows, monthLabel) {
  const W = 1000, H = 184;
  const x = 56, y = 24, w = 888, h = 136;
  let body = panel(W, H, P, { rx: 24 });
  body += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="20" fill="${P.tile}" stroke="${P.tileStroke}"/>`;
  const ix = x + 28, top = y + 24;
  body += `<rect x="${ix}" y="${top}" width="24" height="24" rx="7" fill="${P.nowIcon}"/>`;
  body += `<g transform="translate(${ix + 5.5} ${top + 5.5}) scale(0.54)" color="#ffffff"><path d="M12 2.4 14.1 9.9 21.6 12l-7.5 2.1L12 21.6l-2.1-7.5L2.4 12l7.5-2.1L12 2.4Z" fill="currentColor"/></g>`;
  body += T(ix + 34, top + 17, 'Now', { size: 15.5, weight: 700, fill: P.ink });
  body += T(x + w - 28, top + 16.5, monthLabel, { size: 11.5, weight: 500, fill: P.sub, anchor: 'end', cls: 'mono' });
  body += `<line x1="${ix}" y1="${top + 38}" x2="${x + w - 28}" y2="${top + 38}" stroke="${P.hair}" stroke-width="1"/>`;

  const left = ix, right = x + w - 28;
  const colW = (right - left) / rows.length;
  rows.forEach(([label, value], i) => {
    const cx = left + i * colW;
    body += T(cx, top + 64, label, { size: 12.2, weight: 600, fill: P.sub });
    body += T(cx, top + 88, value, { size: 14.8, weight: 600, fill: P.ink });
    fit(`now value ${label}`, colW - 18, textW(value, 14.8, 600));
  });
  return svgDoc(W, H, body);
}

function buildCalendar(P, days) {
  const total = days.reduce((s, x) => s + x.count, 0);
  const weeks = [];
  for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7));

  const W = 1000;
  const leftPad = 56;
  const cell = 12, gap = 3, step = cell + gap;
  const weekLabelW = 28;
  const gridTop = 158;
  const gridH = 7 * step - gap;
  const gridW = weeks.length * step - gap;
  const blockW = weekLabelW + gridW;
  const gx = leftPad + weekLabelW + Math.max(0, Math.round((W - leftPad * 2 - blockW) / 2));
  const H = gridTop + gridH + 38;

  const level = (count) => {
    if (!count) return 0;
    if (count <= 10) return 1;
    if (count <= 40) return 2;
    if (count <= 120) return 3;
    return 4;
  };

  let body = panel(W, H, P, { rx: 24 });
  body += T(leftPad, 62, 'Contribution calendar', { size: 13.5, weight: 700, fill: P.sub });
  const totalStr = total.toLocaleString('en-US');
  body += T(leftPad, 104, totalStr, { size: 40, weight: 700, fill: P.ink, ls: -0.8 });
  body += T(leftPad + textW(totalStr, 40, 700) + 14, 104, 'contributions in the last year', { size: 17, weight: 500, fill: P.sub });

  // legend (right aligned): Less [][][][][] More
  const legendW = textW('Less', 12) + 8 + 5 * step - gap + 8 + textW('More', 12);
  let lx = W - leftPad - legendW;
  const ly = 54;
  body += T(lx, ly + 11, 'Less', { size: 12, fill: P.tertiary });
  lx += textW('Less', 12) + 8;
  for (let l = 0; l < 5; l++) {
    body += `<rect x="${lx}" y="${ly}" width="${cell}" height="${cell}" rx="3" fill="${P.cal[l]}"/>`;
    lx += step;
  }
  lx += 5;
  body += T(lx, ly + 11, 'More', { size: 12, fill: P.tertiary });

  // month labels: first column where the month changes
  let lastMonth = -1;
  const maxRight = gx + weeks.length * step;
  const monthLabels = [];
  weeks.forEach((w, wi) => {
    const first = w.find((d) => d);
    if (!first) return;
    const m = Number(first.date.slice(5, 7)) - 1;
    if (m !== lastMonth) {
      const x = gx + wi * step;
      const labelW = textW(monthShort[m], 11.5, 500);
      if (x + labelW <= maxRight - 2) monthLabels.push([x, m]);
      lastMonth = m;
    }
  });
  let lastX = -999;
  for (const [x, m] of monthLabels) {
    if (x - lastX < 30) continue;
    body += T(x, gridTop - 14, monthShort[m], { size: 11.5, weight: 500, fill: P.tertiary });
    lastX = x;
  }

  // cells + active range
  let firstNz = null, lastNz = null;
  weeks.forEach((w, wi) => {
    w.forEach((d, di) => {
      if (!d) return;
      body += `<rect x="${gx + wi * step}" y="${gridTop + di * step}" width="${cell}" height="${cell}" rx="3" fill="${P.cal[level(d.count)]}"/>`;
      if (d.count > 0) { if (!firstNz) firstNz = d.date; lastNz = d.date; }
    });
  });
  for (const [name, di] of [['Mon', 1], ['Wed', 3], ['Fri', 5]]) {
    body += T(gx - 10, gridTop + di * step + cell - 2.5, name, { size: 11, fill: P.tertiary, anchor: 'end' });
  }
  if (firstNz && lastNz) {
    body += T(W - leftPad, 100, `Active ${fmtShort(firstNz)} – ${fmtShort(lastNz)}`, { size: 13, weight: 500, fill: P.sub, anchor: 'end' });
  }

  fit('calendar grid width', W - leftPad * 2 - weekLabelW, gridW);
  return svgDoc(W, H, body);
}

// ---------------------------------------------------------------------------
// Data fetching
// ---------------------------------------------------------------------------

async function fetchJson(url, options = {}) {
  let lastErr;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const r = await fetch(url, options);
      if (!r.ok) throw new Error(`${r.status} ${r.statusText}`);
      return await r.json();
    } catch (e) {
      lastErr = e;
      if (attempt < 3) await new Promise((res) => setTimeout(res, 800 * attempt));
    }
  }
  throw new Error(`GET ${url} failed: ${lastErr.message}`);
}

async function fetchContributions() {
  if (TOKEN) {
    const query = `query($login: String!) { user(login: $login) { contributionsCollection { contributionCalendar { weeks { contributionDays { date contributionCount } } } } } }`;
    try {
      const j = await fetchJson('https://api.github.com/graphql', {
        method: 'POST',
        headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json', 'User-Agent': UA },
        body: JSON.stringify({ query, variables: { login: USER } })
      });
      const weeks = j?.data?.user?.contributionsCollection?.contributionCalendar?.weeks;
      if (Array.isArray(weeks) && weeks.length) {
        return weeks.flatMap((w) => w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount })));
      }
      console.warn('GraphQL contributions unavailable; falling back to the public contributions API.');
    } catch (e) {
      console.warn(`GraphQL contributions failed (${e.message}); falling back to the public contributions API.`);
    }
  }
  const j = await fetchJson(`https://github-contributions-api.jogruber.de/v4/${USER}?y=last`, { headers: { 'User-Agent': UA } });
  return (j.contributions || []).map((d) => ({ date: d.date, count: d.count }));
}

async function fetchProfile() {
  const headers = { 'User-Agent': UA, Accept: 'application/vnd.github+json' };
  if (TOKEN) headers.Authorization = `Bearer ${TOKEN}`;
  const [user, repos] = await Promise.all([
    fetchJson(`https://api.github.com/users/${USER}`, { headers }),
    fetchJson(`https://api.github.com/users/${USER}/repos?per_page=100&type=owner`, { headers })
  ]);
  return { user, repos };
}

function readPrevViews() {
  try {
    const m = fs.readFileSync(path.join(ASSETS, 'stats.svg'), 'utf8').match(/profile-views (\d+)/);
    return m ? Number(m[1]) : 0;
  } catch {
    return 0;
  }
}

// Profile views live in the invisibly embedded komarev pixel; this badge fetch reads the current count
// (and counts once per refresh, which is negligible next to daily views).
async function fetchProfileViews(fallback) {
  const url = `https://komarev.com/ghpvc/?username=${USER}&label=Profile%20views&color=0071E3&style=flat-square`;
  try {
    const r = await fetch(url, { headers: { 'User-Agent': UA } });
    if (!r.ok) throw new Error(`${r.status} ${r.statusText}`);
    const svg = await r.text();
    const texts = [...svg.matchAll(/<text[^>]*>([^<]+)<\/text>/g)].map((m) => m[1].trim());
    const num = Number(texts.at(-1));
    if (Number.isFinite(num) && num >= 0) return num;
    throw new Error('count not found in badge');
  } catch (e) {
    console.warn(`Profile views fetch failed (${e.message}); keeping ${fallback}.`);
    return fallback;
  }
}

function computeMetrics(days, user, repos) {
  const total = days.reduce((s, d) => s + d.count, 0);
  const activeDays = days.filter((d) => d.count > 0).length;
  let currentStreak = 0;
  for (let i = days.length - 1; i >= 0 && days[i].count > 0; i--) currentStreak++;
  let longestStreak = 0, run = 0;
  for (const d of days) {
    if (d.count > 0) { run++; if (run > longestStreak) longestStreak = run; } else run = 0;
  }
  const stars = repos.filter((r) => !r.fork).reduce((s, r) => s + (r.stargazers_count || 0), 0);
  return {
    total, activeDays, currentStreak, longestStreak,
    publicRepos: user.public_repos ?? repos.length,
    stars,
    followers: user.followers ?? 0,
    updatedLabel: fmtLong(new Date())
  };
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

const now = JSON.parse(fs.readFileSync(NOW_FILE, 'utf8'));
if (!Array.isArray(now.rows) || now.rows.length < 1 || now.rows.length > 4 || !now.rows.every((r) => Array.isArray(r) && r.length === 2 && r.every((s) => typeof s === 'string' && s.trim()))) {
  throw new Error('tools/now.json must contain 1-4 rows of ["Label", "Value"] strings');
}

const prevViews = readPrevViews();
const [days, { user, repos }, profileViews] = await Promise.all([fetchContributions(), fetchProfile(), fetchProfileViews(prevViews)]);
if (!days.length) throw new Error('No contribution days returned');
if (days.some((d) => !d.date || typeof d.count !== 'number')) throw new Error('Unexpected contribution data shape');

const metrics = computeMetrics(days, user, repos);
metrics.profileViews = profileViews;
const monthLabel = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date());

fs.mkdirSync(DARK_DIR, { recursive: true });
for (const [dir, P] of [[ASSETS, LIGHT], [DARK_DIR, DARK]]) {
  fs.writeFileSync(path.join(dir, 'stats.svg'), buildStats(P, metrics), 'utf8');
  fs.writeFileSync(path.join(dir, 'analytics.svg'), buildAnalytics(P, metrics), 'utf8');
  fs.writeFileSync(path.join(dir, 'widget-now.svg'), buildNow(P, now.rows, monthLabel), 'utf8');
  fs.writeFileSync(path.join(dir, 'calendar.svg'), buildCalendar(P, days), 'utf8');
}

console.log('contributions:', `${days[0].date} -> ${days.at(-1).date}`, `(${days.length} days)`);
console.log('metrics:', JSON.stringify({ ...metrics, followers: metrics.followers }));
console.log('now:', monthLabel, '|', now.rows.map(([k]) => k).join(' / '));

if (warnings.length) {
  console.error('\nWARNINGS:\n' + warnings.join('\n'));
  process.exitCode = 1;
} else {
  console.log('no width warnings');
}
