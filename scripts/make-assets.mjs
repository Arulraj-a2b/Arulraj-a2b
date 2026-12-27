// Generates the README graphics in assets/: banners, section dividers and skill tiles as PNG (rendered with
// headless Chrome so the portfolio fonts apply), plus the typed-roles and status SVGs (hand-built, system fonts,
// SMIL animation, which GitHub's image proxy allows).
//
// Usage: PLAYWRIGHT_CORE=../arulraj-resume/node_modules/playwright-core \
//        SIMPLE_ICONS=../portfolio/node_modules/simple-icons node scripts/make-assets.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
// Only the tech tiles and the link pills need the icon set; without it they are left as they are.
let si = null;
try {
  si = require(process.env.SIMPLE_ICONS || 'simple-icons');
} catch {
  console.log('simple-icons not found: tiles and link pills are not redrawn');
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const assets = path.join(root, 'assets');
// Pages are loaded with setContent (about:blank origin), which cannot fetch file:// resources, so fonts and
// images are inlined as data URIs.
const mime = { woff2: 'font/woff2', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' };
const dataUrl = (file) => `data:${mime[file.split('.').pop()]};base64,${fs.readFileSync(file).toString('base64')}`;
const fontUrl = (f) => dataUrl(path.join(assets, 'fonts', f));
const srcUrl = (f) => dataUrl(path.join(assets, f));

// Portfolio tokens (design/tokens.css).
const T = {
  dark: { bg: '#0a0a12', text: '#f8fafc', muted: '#94a3b8', accent: '#c7d2fe', accent2: '#818cf8', glass: 'rgba(255,255,255,0.08)', border: 'rgba(255,255,255,0.14)', shapes: ['#312e81', '#1e3a8a', '#065f46', '#7c2d12', '#9d174d'] },
  light: { bg: '#eef0fa', text: '#0f172a', muted: '#475569', accent: '#4f46e5', accent2: '#4338ca', glass: 'rgba(255,255,255,0.55)', border: 'rgba(15,23,42,0.1)', shapes: ['#a5b4fc', '#93c5fd', '#6ee7b7', '#fdba74', '#f9a8d4'] },
};

const baseCss = (t) => `
@font-face{font-family:"Space Grotesk";src:url("${fontUrl('space-grotesk.woff2')}") format("woff2");font-weight:300 700}
@font-face{font-family:"Inter";src:url("${fontUrl('inter.woff2')}") format("woff2");font-weight:100 900}
@font-face{font-family:"JetBrains Mono";src:url("${fontUrl('jetbrains-mono.woff2')}") format("woff2")}
*{box-sizing:border-box;margin:0}
body{background:${t.bg};color:${t.text};font-family:Inter,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
.display{font-family:"Space Grotesk",Inter,sans-serif}
.mono{font-family:"JetBrains Mono",ui-monospace,monospace}
.glass{background:${t.glass};border:1px solid ${t.border};border-radius:28px;box-shadow:0 1px 0 rgba(255,255,255,0.06) inset,0 30px 80px -40px rgba(0,0,0,0.6)}
`;

const glow = (color, x, y, size) => `<div style="position:absolute;left:${x}px;top:${y}px;width:${size}px;height:${size}px;border-radius:50%;background:${color};opacity:.55;filter:blur(${size / 4}px)"></div>`;

function bannerHtml(theme) {
  const t = T[theme];
  const lockup = theme === 'dark' ? srcUrl('src-lockup-dark.webp') : srcUrl('src-lockup-light.webp');
  return `<!doctype html><meta charset="utf-8"><style>${baseCss(t)}
#stage{position:relative;width:1600px;height:440px;overflow:hidden;background:${t.bg}}
.card{position:absolute;left:60px;top:50px;width:1480px;height:340px;display:flex;align-items:center;gap:56px;padding:0 72px}
.name{font-size:62px;font-weight:700;letter-spacing:-.5px;line-height:1.05}
.title{margin-top:14px;font-size:24px;color:${t.accent2};font-weight:500}
.eyebrow{font-size:15px;letter-spacing:.22em;text-transform:uppercase;color:${t.accent2};margin-bottom:18px}
.meta{margin-top:18px;font-size:18px;color:${t.muted}}
.avatar{width:220px;height:220px;border-radius:50%;padding:4px;background:conic-gradient(from 180deg,${t.accent2},${t.accent},${t.accent2});flex:none}
.avatar img{width:100%;height:100%;border-radius:50%;object-fit:cover;display:block}
.lockup{position:absolute;right:84px;top:34px;height:44px}
</style>
<div id="stage">
  ${glow(t.shapes[0], -120, -80, 520)}${glow(t.shapes[2], 1180, -160, 460)}${glow(t.shapes[4], 1000, 300, 380)}${glow(t.shapes[1], 420, 320, 420)}
  <div class="card glass">
    <div class="avatar"><img src="${srcUrl('src-avatar.jpg')}"></div>
    <div>
      <div class="eyebrow mono">Hello, I'm</div>
      <div class="name display">Arulraj Venkadachalam</div>
      <div class="title display">Senior Frontend Engineer&nbsp;|&nbsp;Frontend Architect</div>
      <div class="meta">Salem, India (UTC+5:30) · 6+ years · React, TypeScript, micro-frontends, design systems, React Native</div>
    </div>
    <img class="lockup" src="${lockup}">
  </div>
</div>`;
}

function dividerHtml(theme, number, title) {
  const t = T[theme];
  return `<!doctype html><meta charset="utf-8"><style>${baseCss(t)}
#stage{position:relative;width:1600px;height:124px;background:transparent;padding:20px 0 0 4px}
.eyebrow{font-size:16px;letter-spacing:.24em;text-transform:uppercase;color:${t.accent2}}
.title{font-size:46px;font-weight:700;letter-spacing:-.3px;margin-top:4px;line-height:1.1}
.bar{width:64px;height:4px;border-radius:3px;background:${t.accent2};margin-top:10px}
body{background:transparent}</style><div id="stage"><div class="eyebrow mono">${number} · ${title}</div><div class="title display">${title}</div><div class="bar"></div></div>`;
}

const TILES = [
  ['siReact', 'React 19'], ['siTypescript', 'TypeScript'], ['siNextdotjs', 'Next.js'], ['siVite', 'Vite'],
  ['siRedux', 'Redux Toolkit'], ['siTailwindcss', 'Tailwind CSS v4'], ['siRadixui', 'Radix UI'], ['siWebpack', 'Module Federation'],
  [null, 'Rspack', 'RS'], [null, 'Playwright', 'PW'], ['siVitest', 'Vitest'], ['siStorybook', 'Storybook'],
  ['siCapacitor', 'Capacitor'], ['siReact', 'React Native'], [null, 'AWS Amplify', 'AWS'], ['siGraphql', 'GraphQL'],
  ['siApollographql', 'Apollo Client'], ['siGo', 'Go'], ['siPostgresql', 'PostgreSQL'], ['siApachekafka', 'Kafka'],
  ['siClaude', 'Claude Code'],
];

function tilesHtml(theme) {
  const t = T[theme];
  const cells = TILES.map(([slug, label, mono], i) => {
    const bg = t.shapes[i % t.shapes.length];
    const icon = slug ? si[slug] : null;
    const fg = theme === 'dark' ? '#f8fafc' : '#0f172a';
    const brand = icon ? `#${icon.hex}` : fg;
    const lum = icon ? (parseInt(icon.hex.slice(0, 2), 16) * 0.2126 + parseInt(icon.hex.slice(2, 4), 16) * 0.7152 + parseInt(icon.hex.slice(4, 6), 16) * 0.0722) : 0;
    const iconColor = theme === 'dark' && lum > 90 ? brand : fg;
    const glyph = icon
      ? `<svg viewBox="0 0 24 24" width="54" height="54" fill="${iconColor}"><path d="${icon.path}"/></svg>`
      : `<div class="mono" style="font-size:26px;font-weight:600;color:${fg}">${mono}</div>`;
    return `<div class="tile" style="background:${bg}"><div class="face">${glyph}<div class="label">${label}</div></div></div>`;
  }).join('');
  return `<!doctype html><meta charset="utf-8"><style>${baseCss(t)}
#stage{width:1600px;background:transparent;padding:8px 0;display:grid;grid-template-columns:repeat(7,1fr);gap:16px}
.tile{aspect-ratio:1;border-radius:18px;position:relative;box-shadow:0 18px 30px -18px rgba(0,0,0,.8),inset 0 1px 0 rgba(255,255,255,.18);transform:perspective(600px) rotateX(6deg) rotateY(-8deg)}
.tile::before{content:"";position:absolute;inset:0;border-radius:18px;background:linear-gradient(135deg,rgba(255,255,255,.22),rgba(255,255,255,0) 50%,rgba(0,0,0,.2))}
.face{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px}
.label{font-family:"Space Grotesk",Inter,sans-serif;font-weight:600;font-size:13px;letter-spacing:.01em;color:${t.text};text-align:center;padding:0 6px}
body{background:transparent}</style><div id="stage">${cells}</div>`;
}

// Typed roles: four phrases revealed left-to-right by a clip rectangle, caret riding its edge, then wiped.
function typingSvg(theme) {
  const t = T[theme];
  const phrases = ['Senior Frontend Engineer', 'Frontend Architect', 'Micro-frontend & design-system builder', 'AI agents, under written rules and review'];
  const cw = 13.2; // monospace advance at 22px
  const slot = 3.8; // seconds per phrase
  const total = slot * phrases.length;
  const startX = 24;
  const parts = phrases.map((p, i) => {
    const w = Math.ceil(p.length * cw) + 6;
    const b = i * slot;
    const type = Math.min(1.6, p.length * 0.045);
    const kt = (s) => (s / total).toFixed(4);
    // width: 0 -> w during typing, hold, snap to 0 at slot end
    // Visible only during this phrase's slot of the full cycle (discrete steps, so no cross-fade).
    const gate = i === 0
      ? `<animate attributeName="opacity" calcMode="discrete" values="1;0" keyTimes="0;${kt(slot)}" dur="${total}s" repeatCount="indefinite"/>`
      : `<animate attributeName="opacity" calcMode="discrete" values="0;1;0" keyTimes="0;${kt(b)};${kt(b + slot)}" dur="${total}s" repeatCount="indefinite"/>`;
    return `
  <g opacity="0">
    ${gate}
    <clipPath id="c${i}"><rect x="${startX}" y="0" height="48" width="0">
      <animate attributeName="width" values="0;${w};${w};0" keyTimes="0;${(type / slot).toFixed(3)};${((slot - 0.35) / slot).toFixed(3)};1" begin="${b}s" dur="${slot}s" repeatCount="indefinite"/>
    </rect></clipPath>
    <text x="${startX}" y="32" clip-path="url(#c${i})">${p.replace('&', '&amp;')}</text>
    <rect class="caret" x="${startX}" y="11" width="2.5" height="26">
      <animate attributeName="x" values="${startX};${startX + w};${startX + w};${startX}" keyTimes="0;${(type / slot).toFixed(3)};${((slot - 0.35) / slot).toFixed(3)};1" begin="${b}s" dur="${slot}s" repeatCount="indefinite"/>
    </rect>
  </g>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="48" viewBox="0 0 640 48" role="img" aria-label="${phrases.join(', ').replace(/&/g, '&amp;')}">
  <style>text{font:500 22px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;fill:${t.accent};letter-spacing:.02em}.caret{fill:${t.accent2}}.caret{animation:blink 1s steps(2,start) infinite}@keyframes blink{to{opacity:0}}</style>
  <text x="0" y="32" style="fill:${t.accent2};font-size:18px">&gt;</text>${parts}
</svg>
`;
}


// Link pills, rendered individually so each can be wrapped in its own <a> in the README.
const LINKS = [
  ['portfolio', 'Portfolio', 'siNetlify'],
  ['linkedin', 'LinkedIn', null, 'in'],
  ['email', 'Email', 'siGmail'],
  ['cv', 'Download CV', 'siReaddotcv'],
];
function pillHtml(theme, label, slug, mono) {
  const t = T[theme];
  const icon = slug ? si[slug] : null;
  const glyph = icon
    ? `<svg viewBox="0 0 24 24" width="22" height="22" fill="${t.accent}"><path d="${icon.path}"/></svg>`
    : `<span class="display" style="font-weight:700;font-size:20px;color:${t.accent};line-height:1">${mono}</span>`;
  return `<!doctype html><meta charset="utf-8"><style>${baseCss(t)}
body{background:transparent}
#stage{display:inline-flex;align-items:center;gap:12px;height:56px;padding:0 26px 0 20px;border-radius:999px;background:${theme === 'dark' ? 'rgba(99,102,241,0.14)' : 'rgba(79,70,229,0.08)'};border:1.5px solid ${theme === 'dark' ? 'rgba(165,180,252,0.45)' : 'rgba(79,70,229,0.4)'}}
.label{font-family:"Space Grotesk",Inter,sans-serif;font-weight:600;font-size:20px;color:${t.text};letter-spacing:.1px}
</style><div id="stage">${glyph}<span class="label">${label}</span></div>`;
}

const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const page = await browser.newPage({ viewport: { width: 1600, height: 500 }, deviceScaleFactor: 1.25 });
async function shoot(html, file, transparent = false) {
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(120);
  const el = await page.$('#stage');
  await el.screenshot({ path: path.join(assets, file), type: 'png', omitBackground: transparent });
  console.log('wrote', file);
}

// GitHub caches images by address, so a file gets a new name when its content changes.
const SECTIONS = [
  ['01', 'About me', 'about'],
  ['02', 'How I work with AI', 'ai'],
  ['03', 'Selected work', 'work'],
  ['04', 'Tech stack', 'stack'],
  ['05', 'Experience', 'experience'],
];
for (const theme of ['dark', 'light']) {
  await shoot(bannerHtml(theme), `banner-v2-${theme}.png`);
  if (si) {
    for (const [key, label, slug, mono] of LINKS) await shoot(pillHtml(theme, label, slug, mono), `link-${key}-${theme}.png`, true);
    await shoot(tilesHtml(theme), `tiles-v3-${theme}.png`, true);
  }
  for (const [n, title, key] of SECTIONS) await shoot(dividerHtml(theme, n, title), `section-${key}-${theme}.png`, true);
  fs.writeFileSync(path.join(assets, `typed-lines-${theme}.svg`), typingSvg(theme));
  console.log('wrote typed-lines', theme);
}
await browser.close();
