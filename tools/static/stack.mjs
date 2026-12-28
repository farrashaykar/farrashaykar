// STACK & TECH — three quiet cards, ten rows each, real-colour logos on light tiles.
import { T, panel, svgDoc, fit, textW } from './theme.mjs';
import { iconAt } from './icons.mjs';

export function buildStack(P) {
  const W = 1000;
  const X0 = 56, Y0 = 24, CW = 286, GAP = 15, headerH = 58, rowH = 37;
  const iconInk = '#1D1D1F';
  const tileFill = '#FFFFFF';

  const cols = [
    {
      title: 'Business & Finance',
      rows: [
        ['Excel', 'vscode-icons__file-type-excel.svg'],
        ['Google Sheets', 'simple-icons__googlesheets.svg', '#0F9D58'],
        ['Financial Modelling', 'solar__chart-2-bold-duotone.svg', '#0071E3'],
        ['Market Research', 'solar__magnifer-bold-duotone.svg', '#7C3AED'],
        ['Strategic Planning', 'solar__target-bold-duotone.svg', '#2563EB'],
        ['Risk Analysis', 'solar__shield-warning-bold-duotone.svg', '#DC2626'],
        ['CRM & GTM', 'logos__salesforce.svg'],
        ['Decks & Visuals', 'vscode-icons__file-type-powerpoint.svg'],
        ['Canva', 'simple-icons__canva.svg', '#00C4CC'],
        ['Inventory & SCM', 'solar__database-bold-duotone.svg', '#0D9488']
      ]
    },
    {
      title: 'Data & Code',
      rows: [
        ['Python', 'logos__python.svg'],
        ['pandas · NumPy', 'logos__pandas-icon.svg'],
        ['scikit-learn · LightGBM', 'devicon__scikitlearn.svg'],
        ['DuckDB · Parquet', 'simple-icons__duckdb.svg', iconInk],
        ['PostgreSQL · Supabase', 'logos__postgresql.svg'],
        ['TypeScript · Next.js', 'logos__typescript-icon.svg'],
        ['Rust', 'logos__rust.svg'],
        ['MQL5 · MetaTrader 5', 'arcticons__metatrader-5.svg', '#0668E1'],
        ['FastAPI', 'simple-icons__fastapi.svg', '#009688'],
        ['API testing & scripting', 'solar__code-2-bold-duotone.svg', '#6E6E73']
      ]
    },
    {
      title: 'Automation & AI',
      rows: [
        ['n8n', 'logos__n8n-icon.svg'],
        ['Docker', 'simple-icons__docker.svg', '#2496ED'],
        ['Git · GitHub', 'simple-icons__git.svg', '#F05032'],
        ['GitHub Actions', 'simple-icons__githubactions.svg', '#2088FF'],
        ['MCP servers', 'simple-icons__modelcontextprotocol.svg', iconInk],
        ['RAG & embeddings', 'solar__layers-bold-duotone.svg', '#7C3AED'],
        ['LLM agents', 'solar__cpu-bolt-bold-duotone.svg', '#C026D3'],
        ['Agent skills & harnesses', 'solar__routing-2-bold-duotone.svg', '#0D9488'],
        ['Local models', 'simple-icons__ollama.svg', iconInk],
        ['Cloudflare Tunnel · R2', 'simple-icons__cloudflare.svg', '#F38020']
      ]
    }
  ];

  const maxRows = Math.max(...cols.map((c) => c.rows.length));
  const CH = headerH + maxRows * rowH + 14;
  const H = Y0 + CH + 24;
  let body = panel(W, H, P, { rx: 24 });
  cols.forEach((col, ci) => {
    const x = X0 + ci * (CW + GAP);
    body += `<rect x="${x}" y="${Y0}" width="${CW}" height="${CH}" rx="18" fill="${P.tile}" stroke="${P.tileStroke}"/>`;
    body += T(x + 20, Y0 + 35, col.title, { size: 15.5, weight: 700, fill: P.ink });
    fit(`stack title ${col.title}`, CW - 40, textW(col.title, 15.5, 700));
    body += `<line x1="${x + 20}" y1="${Y0 + 50}" x2="${x + CW - 20}" y2="${Y0 + 50}" stroke="${P.hair}" stroke-width="1"/>`;
    col.rows.forEach(([label, file, color], ri) => {
      const top = Y0 + headerH + ri * rowH;
      const isDarkTile = P.dark;
      body += `<rect x="${x + 20}" y="${top + 3.5}" width="28" height="28" rx="8" fill="${tileFill}" stroke="${isDarkTile ? '#E5E5EA' : P.tileStroke}" stroke-width="1"/>`;
      body += iconAt(file, x + 20 + 5.5, top + 9, 17, { color: color || null });
      body += T(x + 58, top + 22.5, label, { size: 14.4, weight: 500, fill: P.ink });
      fit(`stack label ${label}`, CW - 58 - 14, textW(label, 14.4, 500));
    });
  });
  return svgDoc(W, H, '', body);
}
