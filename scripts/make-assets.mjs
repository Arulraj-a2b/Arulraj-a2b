// Draws the README graphics in assets/ in the style of the portfolio's "bold" design: paper and ink,
// bright stickers with hard shadows, Bricolage Grotesque for display type. PNGs are rendered with
// headless Chrome; the typed line is a hand-built SVG (system font, SMIL animation, which GitHub allows).
//
// Usage: PLAYWRIGHT_CORE=/absolute/path/to/node_modules/playwright-core node scripts/make-assets.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const assets = path.join(root, 'assets');
// Pages are loaded with setContent, which cannot fetch files, so fonts and images are inlined.
const mime = { woff2: 'font/woff2', png: 'image/png' };
const dataUrl = (file) => `data:${mime[file.split('.').pop()]};base64,${fs.readFileSync(path.join(assets, file)).toString('base64')}`;

// The bold design's colours.
const C = { paper: '#fff8ee', ink: '#111111', blue: '#2b4bff', coral: '#ff5b2e', yellow: '#ffd23f', mint: '#27d3a2', pink: '#ff7bb0' };
// On GitHub's dark page a sticker's ink shadow would vanish, so there it is drawn in paper.
const T = {
  light: { bg: C.paper, fg: C.ink, shadow: C.ink, dots: 'rgba(17,17,17,.13)', soft: '#4a4a4a' },
  dark: { bg: C.ink, fg: C.paper, shadow: C.paper, dots: 'rgba(255,248,238,.12)', soft: '#cfc8bd' },
};

const baseCss = `
@font-face{font-family:"Bricolage Grotesque";src:url("${dataUrl('fonts/bricolage-grotesque.woff2')}") format("woff2");font-weight:200 800;font-stretch:75% 100%}
@font-face{font-family:"DM Sans";src:url("${dataUrl('fonts/dm-sans.woff2')}") format("woff2");font-weight:100 1000}
*{box-sizing:border-box;margin:0}
body{background:transparent;font-family:"DM Sans",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
.display{font-family:"Bricolage Grotesque","Arial Narrow",sans-serif;font-stretch:75%;font-weight:800;letter-spacing:-.01em}
`;
const star = (size, fill, points = 4, inner = 0.34) => {
  const pts = [];
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 ? inner : 1;
    const a = (Math.PI * i) / points - Math.PI / 2;
    pts.push(`${(50 + 50 * r * Math.cos(a)).toFixed(2)},${(50 + 50 * r * Math.sin(a)).toFixed(2)}`);
  }
  return `<svg width="${size}" height="${size}" viewBox="-4 -4 108 108"><polygon points="${pts.join(' ')}" fill="${fill}" stroke="${C.ink}" stroke-width="4" stroke-linejoin="round"/></svg>`;
};

function bannerHtml(theme) {
  const t = T[theme];
  return `<!doctype html><meta charset="utf-8"><style>${baseCss}
#stage{position:relative;width:1600px;height:460px;overflow:hidden;border-radius:36px;border:5px solid ${C.ink};background-color:${t.bg};
  background-image:radial-gradient(${t.dots} 2px,transparent 2.4px);background-size:26px 26px;color:${t.fg}}
.copy{position:absolute;left:84px;top:66px}
.plate{display:inline-block;padding:8px 20px 10px;border-radius:12px;background:${theme === 'dark' ? C.paper : C.ink};color:${theme === 'dark' ? C.ink : C.paper};font-size:30px;box-shadow:6px 6px 0 ${C.coral};rotate:-2deg}
.name{margin-top:26px;font-size:112px;line-height:.98;white-space:nowrap}
.hl{display:inline-block;padding:0 .14em .05em;margin-left:.08em;background:${C.yellow};color:${C.ink};border:5px solid ${C.ink};border-radius:.13em;box-shadow:.06em .06em 0 ${t.shadow};rotate:-2deg}
.roles{margin-top:34px;display:flex;align-items:center;gap:14px;font-weight:700;font-size:22px;letter-spacing:.11em;text-transform:uppercase}
.meta{margin-top:14px;font-size:23px;color:${t.soft};font-weight:500}
.art{position:absolute;right:70px;top:18px;width:430px;height:430px}
.burst{position:absolute;inset:-6px}
.disc{position:absolute;left:58px;top:62px;width:314px;height:314px;border-radius:50%;background:${C.yellow};border:5px solid ${C.ink}}
.face{position:absolute;left:38px;top:44px;width:354px;height:354px;object-fit:contain;object-position:50% 100%;
  -webkit-mask-image:radial-gradient(circle at 50% 47%,#000 0 166px,transparent 167px)}
.tag{position:absolute;left:-74px;bottom:54px;display:flex;align-items:center;gap:10px;padding:9px 18px;border-radius:12px;background:${C.mint};color:${C.ink};border:4px solid ${C.ink};box-shadow:5px 5px 0 ${C.ink};font-weight:700;font-size:21px;rotate:-4deg;white-space:nowrap}
.tag i{width:13px;height:13px;border-radius:50%;background:${C.paper};border:3px solid ${C.ink}}
.round{position:absolute;right:-26px;top:22px;width:150px;height:150px;border-radius:50%;background:${C.pink};color:${C.ink};border:4px solid ${C.ink};box-shadow:6px 6px 0 ${C.ink};display:grid;place-items:center;text-align:center;font-size:29px;line-height:.95;rotate:8deg}
.spark{position:absolute}
</style>
<div id="stage">
  <div class="copy">
    <div class="plate display">Hello, I'm</div>
    <div class="name display">Arulraj<span class="hl">Venkadachalam</span></div>
    <div class="roles">${star(26, C.coral)}<span>Senior Frontend Engineer</span>${star(20, C.yellow)}<span>Frontend Architect</span></div>
    <div class="meta">6+ years · React, TypeScript, micro-frontends, design systems, React Native</div>
  </div>
  <div class="art">
    <div class="burst">${star(442, C.coral, 14, 0.8)}</div>
    <div class="disc"></div>
    <img class="face" src="${dataUrl('src-avatar-cut.png')}">
    <div class="tag"><i></i>Salem, India · UTC+5:30</div>
    <div class="round display"><span>Frontend<br>Architect</span></div>
    <div class="spark" style="left:-58px;top:44px">${star(60, C.ink)}</div>
    <div class="spark" style="left:16px;top:8px">${star(34, C.mint)}</div>
  </div>
</div>`;
}

const SECTION_COLOURS = [C.yellow, C.pink, C.mint, C.coral, C.blue];
function dividerHtml(theme, number, title, i) {
  const t = T[theme];
  const fill = SECTION_COLOURS[i % SECTION_COLOURS.length];
  return `<!doctype html><meta charset="utf-8"><style>${baseCss}
#stage{position:relative;width:1600px;height:132px;display:flex;align-items:center;gap:30px;padding:8px 12px;color:${t.fg}}
.no{flex:none;width:86px;height:86px;border-radius:22px;display:grid;place-items:center;background:${fill};color:${fill === C.blue ? '#fff' : C.ink};border:4px solid ${C.ink};box-shadow:7px 7px 0 ${t.shadow};font-size:46px;rotate:-6deg}
.title{font-size:78px;line-height:1;white-space:nowrap}
.wave{flex:none;margin-top:16px}
</style><div id="stage"><div class="no display">${Number(number)}</div><div class="title display">${title}</div>
<svg class="wave" width="150" height="34" viewBox="0 0 150 34" fill="none"><path d="M4 22c12-22 24-22 36 0s24 22 36 0 24-22 36 0 22 18 34 4" stroke="${t.fg}" stroke-width="7" stroke-linecap="round"/></svg></div>`;
}

const CHIPS = ['React 19', 'TypeScript', 'Next.js', 'Vite', 'Redux Toolkit', 'Tailwind CSS v4', 'Radix UI', 'Module Federation', 'Rspack', 'Playwright', 'Vitest', 'Storybook', 'Capacitor', 'React Native', 'AWS Amplify', 'GraphQL', 'Apollo Client', 'Go', 'PostgreSQL', 'Kafka', 'Claude Code'];
const CHIP_COLOURS = [C.yellow, C.pink, C.mint, C.paper, C.coral, C.blue];
function chipsHtml(theme) {
  const t = T[theme];
  const chips = CHIPS.map((label, i) => {
    const fill = CHIP_COLOURS[i % CHIP_COLOURS.length];
    return `<span class="chip" style="background:${fill};color:${fill === C.blue ? '#fff' : C.ink};rotate:${[-1.6, 1.2, 0, -0.8, 1.6][i % 5]}deg">${label}</span>`;
  }).join('');
  return `<!doctype html><meta charset="utf-8"><style>${baseCss}
#stage{width:1600px;display:flex;flex-wrap:wrap;gap:22px 20px;padding:10px 12px 20px}
.chip{padding:13px 26px 15px;border-radius:16px;border:4px solid ${C.ink};box-shadow:6px 6px 0 ${t.shadow};font-weight:700;font-size:31px;white-space:nowrap}
</style><div id="stage">${chips}</div>`;
}

const LINKS = [['portfolio', 'Portfolio', C.blue, '#fff'], ['linkedin', 'LinkedIn', C.paper, C.ink], ['email', 'Email', C.yellow, C.ink]];
function pillHtml(theme, label, fill, fg) {
  const t = T[theme];
  return `<!doctype html><meta charset="utf-8"><style>${baseCss}
body{padding:0}
#stage{display:inline-flex;align-items:center;gap:12px;height:66px;margin:0 8px 8px 0;padding:0 24px 2px;border-radius:16px;background:${fill};color:${fg};border:4px solid ${C.ink};box-shadow:6px 6px 0 ${t.shadow};font-weight:700;font-size:25px}
#wrap{display:inline-block;padding:0 8px 8px 0}
</style><div id="wrap"><div id="stage" style="margin:0">${label}<svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M5 15 15 5M7 5h8v8" stroke="${fg}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></div></div>`;
}

// Typed line: four phrases revealed left to right by a clip rectangle, a caret riding its edge.
function typingSvg(theme) {
  const t = T[theme];
  const phrases = ['Senior Frontend Engineer', 'Frontend Architect', 'Micro-frontend & design-system builder', 'AI agents, under written rules and review'];
  const cw = 13.2;
  const slot = 3.8;
  const total = slot * phrases.length;
  const startX = 24;
  const parts = phrases.map((p, i) => {
    const w = Math.ceil(p.length * cw) + 6;
    const b = i * slot;
    const type = Math.min(1.6, p.length * 0.045);
    const kt = (s) => (s / total).toFixed(4);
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
    <rect class="caret" x="${startX}" y="11" width="3" height="26">
      <animate attributeName="x" values="${startX};${startX + w};${startX + w};${startX}" keyTimes="0;${(type / slot).toFixed(3)};${((slot - 0.35) / slot).toFixed(3)};1" begin="${b}s" dur="${slot}s" repeatCount="indefinite"/>
    </rect>
  </g>`;
  }).join('');
  const accent = theme === 'dark' ? C.yellow : C.blue;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="48" viewBox="0 0 640 48" role="img" aria-label="${phrases.join(', ').replace(/&/g, '&amp;')}">
  <style>text{font:700 22px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;fill:${t.fg};letter-spacing:.02em}.caret{fill:${C.coral};animation:blink 1s steps(2,start) infinite}@keyframes blink{to{opacity:0}}</style>
  <text x="0" y="32" style="fill:${accent};font-size:20px">&gt;</text>${parts}
</svg>
`;
}

const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const page = await browser.newPage({ viewport: { width: 1640, height: 600 }, deviceScaleFactor: 1.25 });
async function shoot(html, file, selector = '#stage') {
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(120);
  await (await page.$(selector)).screenshot({ path: path.join(assets, file), type: 'png', omitBackground: true });
  console.log('wrote', file);
}

// GitHub caches images by address, so a file gets a new name when its look changes.
const SECTIONS = [['01', 'About me', 'about'], ['02', 'How I work with AI', 'ai'], ['03', 'Selected work', 'work'], ['04', 'Tech stack', 'stack'], ['05', 'Experience', 'experience']];
for (const theme of ['dark', 'light']) {
  await shoot(bannerHtml(theme), `bold-banner-${theme}.png`);
  for (const [key, label, fill, fg] of LINKS) await shoot(pillHtml(theme, label, fill, fg), `bold-link-${key}-${theme}.png`, '#wrap');
  await shoot(chipsHtml(theme), `bold-chips-${theme}.png`);
  for (const [i, [n, title, key]] of SECTIONS.entries()) await shoot(dividerHtml(theme, n, title, i), `bold-section-${key}-${theme}.png`);
  fs.writeFileSync(path.join(assets, `bold-typed-${theme}.svg`), typingSvg(theme));
}
await browser.close();
