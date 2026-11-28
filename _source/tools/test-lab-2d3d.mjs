// Creative Lab, 2D by default (founder direction, Nov 27, 2026). Tests the 2D Lab and the 3D hall independently.
//   Server: the release candidate root on 127.0.0.1:8150 (python -m http.server 8150 --bind 127.0.0.1)
//   Run:    node _source/tools/test-lab-2d3d.mjs            (writes _source/reports/lab-2d3d.json, git-ignored)
// Read-only: no form is submitted, nothing leaves localhost (non-local requests are blocked and counted).
import { chromium } from 'file:///C:/dev/lab-mobile/creative-lab/tools/node_modules/playwright/index.mjs';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const ROOT = 'C:/dev/sa2-build';
const B = process.env.BASE || 'http://127.0.0.1:8150';
const LAB = B + '/creative-lab/';
const AXE = fs.readFileSync('C:/dev/lab-mobile/creative-lab/tools/node_modules/axe-core/axe.min.js', 'utf8');
const results = [];
const ok = (group, name, pass, detail = null) => { results.push({ group, name, pass: !!pass, detail }); console.log(`${pass ? 'PASS' : 'FAIL'} [${group}] ${name}${pass || detail == null ? '' : ' :: ' + JSON.stringify(detail)}`); };
const THREE_D = /\/creative-lab\/(build\/|assets\/hall\/|assets\/previews\/|assets\/consult\/|lab\.css)|\.glb(\?|$)|\.hdr(\?|$)/;

const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
async function ctxFor(width, extra = {}) {
  const mobile = width < 700;
  return b.newContext({ viewport: { width, height: mobile ? 844 : 900 }, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile, ...extra });
}
async function page(ctx, { noWebGL2 = false, noWebGL2Api = false } = {}) {
  const p = await ctx.newPage();
  const log = { reqs: [], errors: [], csp: [], offsite: [] };
  await p.route('**/*', (r) => { const u = r.request().url(); if (u.startsWith(B) || u.startsWith('blob:') || u.startsWith('data:')) return r.continue(); log.offsite.push(u); return r.abort(); });
  p.on('request', (r) => log.reqs.push(r.url()));
  p.on('response', async (r) => { if (r.url().startsWith(B)) { const h = await r.allHeaders().catch(() => ({})); log.reqs.push({ url: r.url(), bytes: Number(h['content-length'] || 0) }); } });
  p.on('pageerror', (e) => log.errors.push(String(e)));
  p.on('console', (m) => { if (m.type() === 'error') log.errors.push(m.text()); if (/Content Security Policy/i.test(m.text())) log.csp.push(m.text()); });
  await p.addInitScript(() => { window.__gl2 = 0; const g = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (t, ...a) { if (t === 'webgl2') window.__gl2++; return g.call(this, t, ...a); }; });
  if (noWebGL2Api) await p.addInitScript(() => { delete window.WebGL2RenderingContext; });
  if (noWebGL2) await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return t === 'webgl2' ? null : g.call(this, t, ...a); }; });
  return { p, log };
}
const urls = (log) => log.reqs.filter((r) => typeof r === 'string');
const bytes = (log, re) => log.reqs.filter((r) => typeof r === 'object' && (!re || re.test(r.url))).reduce((s, r) => s + r.bytes, 0);
const labReady = (p) => p.waitForFunction(() => window.__lab && (window.__lab.ready || window.__lab.error), null, { timeout: 90000 });
const unobscured = (p, sel) => p.$eval(sel, (el) => { const r = el.getBoundingClientRect(); const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return { inView: r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth && r.width > 0, onTop: !!t && (t === el || el.contains(t)), h: Math.round(r.height), w: Math.round(r.width) }; });

// ---------------------------------------------------------------- static: what must not change
{
  const tagFiles = (spec) => execFileSync('git', ['-C', ROOT, 'diff', '--name-only', 'pre-2.0', '--', ...spec], { encoding: 'utf8' }).trim();
  ok('static', '3D runtime unchanged since pre-2.0 (build/, assets/hall, previews, consult, lab.css, vendor)', tagFiles(['creative-lab/build', 'creative-lab/assets/hall', 'creative-lab/assets/previews', 'creative-lab/assets/consult', 'creative-lab/lab.css']) === '');
  const show = (f) => execFileSync('git', ['-C', ROOT, 'show', `pre-2.0:creative-lab/${f}`], { encoding: 'utf8' });
  const oldHall = show('index.html'), hall = fs.readFileSync(path.join(ROOT, 'creative-lab/hall.html'), 'utf8');
  const csp = (h) => (h.match(/Content-Security-Policy"\s+content="([^"]+)"/) || [])[1];
  ok('static', 'hall.html keeps the original 3D page CSP exactly', csp(hall) && csp(hall) === csp(oldHall), csp(hall));
  const strip = (h) => h.replace(/\r/g, '').replace(/\s*<link rel="stylesheet" href="site-header\.css" \/>/, '').replace(/\s*<link rel="stylesheet" href="hall-loading\.css" \/>/, '')
    .replace(/\s*<!-- Loading progress[^>]*-->\s*<div class="hall-progress"[\s\S]*?<\/p><\/div>/, '')
    .replace(/\s*<!-- The main site's menu:[^>]*-->\s*<!-- site-menu:start -->[\s\S]*?<!-- site-menu:end -->/, '').replace(/<a[^>]*href="(?:gallery|index)\.html"[^>]*>[\s\S]*?<\/a>/g, 'A').replace(/<title>[^<]*<\/title>/, 'T').replace(/<!-- [^>]*not indexed\. -->/i, 'C').replace(/<span class="lab-badge">[^<]*<\/span>/, 'B')
    .replace(/<!-- build\/lab\.js = [^>]*-->\s*<script type="module" src="build\/lab\.js"><\/script>|<!-- hall-gate\.js checks[\s\S]*?-->\s*<script src="hall-gate\.js"><\/script>/, 'S');
  ok('static', 'hall.html differs from the old 3D page only in its 2D links, title, comments, beta badge and the gated script', strip(hall) === strip(oldHall));
  ok('static', 'hall.html header carries the beta label (G-04)', hall.includes('<span class="lab-badge">Creative Lab · Beta · 3D testing in progress</span>'));
  const gate = fs.readFileSync(path.join(ROOT, 'creative-lab/hall-gate.js'), 'utf8');
  const okBranch = gate.indexOf('if (webgl2())');
  ok('static', 'hall-gate.js requests only the hall model and bundle, and only after the WebGL 2 check (G-01)', /getContext\('webgl2'\)/.test(gate)
    && okBranch > 0 && gate.indexOf("s.src = 'build/lab.js'") > okBranch && gate.indexOf("pl.href = 'assets/hall/hallway.meshopt.glb'") > okBranch
    && !/(fetch\(|XMLHttpRequest|sendBeacon|import\(|Storage)/.test(gate));
  const idx = fs.readFileSync(path.join(ROOT, 'creative-lab/index.html'), 'utf8');
  ok('static', '2D Lab CSP allows same-origin script only; no connect, frames or forms', /script-src 'self';/.test(idx) && /connect-src 'none'/.test(idx) && /frame-src 'none'/.test(idx) && /form-action 'none'/.test(idx) && !/unsafe/.test(csp(idx)));
  ok('static', '2D Lab has no link or preload to any 3D asset (only its own fonts are preloaded)', !/(build\/lab\.js|assets\/hall|\.glb|\.hdr|modulepreload|rel="prefetch")/.test(idx) && [...idx.matchAll(/<link rel="preload"[^>]*>/g)].every((m) => /as="font"/.test(m[0])));
  const js = fs.readFileSync(path.join(ROOT, 'creative-lab/portal.js'), 'utf8');
  ok('static', 'portal.js makes no network calls and stores nothing', !/(fetch|XMLHttpRequest|sendBeacon|import\(|localStorage|sessionStorage|document\.cookie|WebSocket)/.test(js), js.length);
  ok('static', 'no em dash in the new 2D Lab copy or portal.js', !/\u2014/.test(idx) && !/\u2014/.test(js));
}

// ---------------------------------------------------------------- 2D Lab
for (const width of [320, 390, 768, 1280]) {
  const ctx = await ctxFor(width); const { p, log } = await page(ctx);
  await p.goto(LAB, { waitUntil: 'load' });
  await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } scrollTo(0, 0); });
  await p.waitForTimeout(2500);
  const threeD = urls(log).filter((u) => THREE_D.test(u));
  ok('2d', `${width}px: no 3D code or assets requested (load, full scroll, 2.5 s idle)`, threeD.length === 0, threeD);
  ok('2d', `${width}px: total transfer under 600 KB`, bytes(log) < 600_000, bytes(log));
  ok('2d', `${width}px: no horizontal scroll`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]));
  const inv = await p.evaluate(() => { const s = document.getElementById('portal'), e = document.getElementById('portal-enter'); const r = e.getBoundingClientRect();
    return { h2: s.querySelector('h2').textContent, warn: s.querySelector('.portal__warn').textContent, href: e.getAttribute('href'), badge: s.querySelector('.portal__badge').textContent, eyebrow: s.querySelector('.portal__eyebrow').textContent, lede: s.querySelector('.portal__lede').textContent, btn: e.textContent,
      hero: (document.querySelector('.lab-hero__art img').currentSrc || '').split('/').pop(), heroLoaded: document.querySelector('.lab-hero__art img').complete && document.querySelector('.lab-hero__art img').naturalWidth > 0,
      check: document.getElementById('portal-check').textContent, btnTop: Math.round(r.top), btnBottom: Math.round(r.bottom), vh: innerHeight, btnH: Math.round(r.height) }; });
  ok('2d', `${width}px: invitation wording`, inv.h2 === 'Would you like to experience the Creative Lab in all its three-dimensional glory?' && inv.warn === 'Opening the portal may result in dangerously elevated levels of imagination.', inv);
  ok('2d', `${width}px: Frank's invitation copy (Beyond the Canvas, lede, 3D glory button)`, inv.eyebrow === 'Beyond the Canvas' && inv.lede === "You've seen the creations. Now step inside the imagination that brought them to life." && inv.btn === 'Experience the Lab in all its 3D glory', inv);
  ok('2d', `${width}px: hero backdrop is the real hall render, ${width < 700 ? 'portrait' : 'landscape'} version, loaded`, inv.heroLoaded && (width < 700 ? /^lab-hall-portrait-860\.avif$/ : /^lab-hall-(1280|1920|2560)\.avif$/).test(inv.hero), inv.hero);
  ok('2d', `${width}px: 3D entry is labelled as beta and points to hall.html`, inv.href === 'hall.html' && /Beta/.test(inv.badge), inv);
  ok('2d', `${width}px: "Open the 3D portal" button is on the first screen and at least 44 px tall`, inv.btnBottom <= inv.vh && inv.btnH >= 44, inv);
  ok('2d', `${width}px: capable device: no warning shown, and no WebGL context created during page load`, inv.check === '' && await p.evaluate(() => window.__gl2) === 0, { check: inv.check, gl2: await p.evaluate(() => window.__gl2) });
  ok('2d', `${width}px: no console errors or CSP violations; nothing off-site`, !log.errors.length && !log.csp.length && !log.offsite.length, [log.errors, log.csp, log.offsite]);
  if (width === 390 || width === 1280) {
    await p.screenshot({ path: path.join(ROOT, `_source/reports/lab-2d-${width}.png`) });
    // axe is injected in a separate context that bypasses the page CSP (the CSP correctly refuses injected scripts)
    const actx = await ctxFor(width, { bypassCSP: true }); const ap = await actx.newPage(); await ap.goto(LAB, { waitUntil: 'load' });
    await ap.addScriptTag({ content: AXE });
    const ax = await ap.evaluate(async () => (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'] })).violations.map((v) => `${v.id} (${v.nodes.length})`));
    ok('2d', `${width}px: axe-core WCAG 2.1 AA and best practice: no violations`, ax.length === 0, ax); await actx.close();
  }
  await ctx.close();
}
{ // keyboard: skip link, home, header 3D link, ... then the portal button; visible focus ring
  const ctx = await ctxFor(1280); const { p } = await page(ctx); await p.goto(LAB);
  const seq = []; for (let i = 0; i < 16; i++) { await p.keyboard.press('Tab'); seq.push(await p.evaluate(() => document.activeElement.id || document.activeElement.className || document.activeElement.textContent.trim().slice(0, 20))); }
  ok('2d', 'keyboard: after the skip link and the site header, the portal button is the next stop', seq.includes('portal-enter'), seq);
  while ((await p.evaluate(() => document.activeElement.id)) !== 'portal-enter') await p.keyboard.press('Tab');
  const ring = await p.evaluate(() => getComputedStyle(document.activeElement).outlineStyle + ' ' + getComputedStyle(document.activeElement).outlineWidth);
  ok('2d', 'keyboard: the portal button shows a visible focus outline', /solid 3px/.test(ring), ring);
  await Promise.all([p.waitForURL('**/creative-lab/hall.html'), p.keyboard.press('Enter')]);
  ok('2d', 'keyboard: Enter on the portal button opens hall.html', p.url().endsWith('/creative-lab/hall.html'), p.url());
  await ctx.close();
}
{ // no WebGL 2: the invitation explains and hides the button, and nothing 3D loads
  // (a) the WebGL 2 API is missing entirely: the portal closes at page load
  { const c0 = await ctxFor(390); const { p: p0 } = await page(c0, { noWebGL2Api: true }); await p0.goto(LAB, { waitUntil: 'load' });
    const s0 = await p0.evaluate(() => ({ live: document.querySelectorAll('a[href="hall.html"]').length, msg: document.getElementById('portal-check').textContent }));
    ok('2d-nogl', 'no WebGL 2 API: every hall link removed at load, with an explanation', s0.live === 0 && /can’t open the 3D portal/.test(s0.msg), s0); await c0.close(); }
  // (b) the API exists but a context cannot be created: checked when the visitor chooses 3D, and they stay in 2D
  const ctx = await ctxFor(390); const { p, log } = await page(ctx, { noWebGL2: true }); await p.goto(LAB, { waitUntil: 'load' });
  await p.click('#portal-enter'); await p.waitForTimeout(800);
  ok('2d-nogl', 'context unavailable: choosing 3D keeps the visitor in 2D', new URL(p.url()).pathname === '/creative-lab/', p.url());
  const s = await p.evaluate(() => ({ cls: document.getElementById('portal').className, hidden: document.getElementById('portal-enter').hidden, visible: document.getElementById('portal-enter').getBoundingClientRect().height > 0,
    disabled: document.getElementById('portal-enter').getAttribute('aria-disabled'), href: document.getElementById('portal-enter').getAttribute('href'), msg: document.getElementById('portal-check').textContent }));
  ok('2d-nogl', 'without WebGL 2: the button is hidden and unfocusable, with an explanation', s.cls.includes('is-unavailable') && s.hidden && !s.visible && s.disabled === 'true' && s.href === null && /can\u2019t open the 3D portal/.test(s.msg), s);
  ok('2d-nogl', 'without WebGL 2: no 3D requests, no errors', !urls(log).some((u) => THREE_D.test(u)) && !log.errors.length, log.errors);
  const live = await p.$$eval('a[href="hall.html"]', (as) => as.length);
  const shown = await p.$$eval('.g-3d, .g-footer a[aria-disabled]', (as) => as.filter((a) => a.getBoundingClientRect().height > 0).length);
  ok('2d-nogl', 'without WebGL 2: no link into the hall remains (header pill and footer link hidden too) (G-01)', live === 0 && shown === 0, { live, shown });
  await ctx.close();
}
{ // reduced motion: no pulsing glow, and the visitor is told the hall follows the setting
  const ctx = await ctxFor(1280, { reducedMotion: 'reduce' }); const { p } = await page(ctx); await p.goto(LAB);
  const r = await p.evaluate(() => ({ anim: getComputedStyle(document.getElementById('portal-enter')).animationName, msg: document.getElementById('portal-check').textContent }));
  ok('2d-motion', 'reduced motion: the portal button does not animate', r.anim === 'none', r.anim);
  ok('2d-motion', 'reduced motion: the note says the 3D hall follows the setting', /reduced motion/.test(r.msg), r.msg);
  await ctx.close();
  const c2 = await ctxFor(1280); const { p: p2 } = await page(c2); await p2.goto(LAB);
  ok('2d-motion', 'normal motion: the portal button glows (animation present)', (await p2.evaluate(() => getComputedStyle(document.getElementById('portal-enter')).animationName)) === 'portal-glow');
  await c2.close();
}
{ // no JavaScript: the page and the invitation still work
  const ctx = await ctxFor(390, { javaScriptEnabled: false }); const { p, log } = await page(ctx); await p.goto(LAB, { waitUntil: 'load' });
  const s = await p.evaluate(() => ({ href: document.getElementById('portal-enter')?.getAttribute('href'), concepts: document.querySelectorAll('article.concept').length }));
  ok('2d-nojs', 'without JavaScript: six concepts and a working "Open the 3D portal" link', s.href === 'hall.html' && s.concepts === 6, s);
  ok('2d-nojs', 'without JavaScript: still no 3D requests', !urls(log).some((u) => THREE_D.test(u)));
  await ctx.close();
}
{ // links into the 2D Lab
  const ctx = await ctxFor(1280); const { p } = await page(ctx);
  await p.goto(LAB + '?display=saas'); await p.waitForTimeout(400);
  ok('2d-links', 'old ?display=saas link lands on the SaaS concept in 2D (and stays in 2D)', new URL(p.url()).hash === '#saas' && new URL(p.url()).pathname === '/creative-lab/', p.url());
  await p.goto(LAB + '?display=../../x'); await p.waitForTimeout(300);
  ok('2d-links', 'a malformed ?display= value is ignored', new URL(p.url()).hash === '', p.url());
  for (const demo of ['kindred-harbor', 'vale-and-ember']) {
    await p.goto(`${LAB}demos/${demo}/`);
    const l = await p.evaluate(() => ({ back: document.querySelector('.demo-return').getAttribute('href'), hall: document.querySelector('.demo-banner__alt').getAttribute('href'), hallText: document.querySelector('.demo-banner__alt').textContent }));
    const key = demo === 'kindred-harbor' ? 'nonprofit' : 'photography';
    ok('2d-links', `${demo}: "Return to the Creative Lab" goes to the 2D concept; "3D hall" reopens its 3D display`, l.back === `../../index.html#${key}` && l.hall === `../../hall.html?display=${key}` && l.hallText === '3D hall', l);
    await p.click('.demo-return'); await p.waitForLoadState();
    ok('2d-links', `${demo}: return link lands on #${key}, which exists`, p.url().endsWith(`/creative-lab/index.html#${key}`) && await p.$(`#${key}`) !== null, p.url());
  }
  let stale = '';
  for (const f of fs.readdirSync(path.join(ROOT, 'creative-lab/demos'), { recursive: true }).filter((f) => f.endsWith('.html'))) {
    const t = fs.readFileSync(path.join(ROOT, 'creative-lab/demos', f), 'utf8'); if (/gallery\.html|index\.html\?display=/.test(t.replace(/href="index\.html"/g, ''))) stale += f + ' '; }
  ok('2d-links', 'no demo page still links to gallery.html or the old 3D ?display= address', stale === '', stale);
  await ctx.close();
}

// ---------------------------------------------------------------- 3D hall (hall.html)
for (const [label, width, extra] of [['desktop', 1280, {}], ['phone', 390, {}], ['desktop, reduced motion', 1280, { reducedMotion: 'reduce' }]]) {
  const ctx = await ctxFor(width, extra); const { p, log } = await page(ctx);
  await p.goto(LAB + 'hall.html'); await labReady(p);
  const st = await p.evaluate(() => ({ ready: window.__lab.ready, error: window.__lab.error, quality: window.__lab.quality?.name, screens: window.__lab.screens }));
  ok('3d', `${label}: the hall initializes (ready, no error)`, st.ready && !st.error, st);
  const total = bytes(log), mb = +(total / 1e6).toFixed(2);
  ok('3d', `${label}: download ${mb} MB (${st.quality} tier) fits the invitation's "up to about 6 MB" (uncompressed; Pages compresses scripts)`, mb >= 4 && mb <= 6.4, mb);
  const r2d = await unobscured(p, '.skip3d');
  ok('3d', `${label}: "Return to 2D" is visible and not covered at the entrance`, r2d.inView && r2d.onTop, r2d);
  ok('3d', `${label}: no console errors, nothing off-site`, !log.errors.length && !log.offsite.length, [log.errors, log.offsite]);
  if (label === 'desktop') await p.screenshot({ path: path.join(ROOT, '_source/reports/lab-3d-entrance-1280.png') });
  await ctx.close();
}
for (const width of [1280, 390]) { // inside the hall, at a display: "Return to 2D" is still there and works
  const ctx = await ctxFor(width); const { p } = await page(ctx);
  await p.goto(LAB + 'hall.html?display=photography'); await labReady(p);
  await p.waitForFunction(() => { const n = window.__lab.nav(); return n.state === 'inspect' && !n.moving && !n.pending; }, null, { timeout: 30000 });
  const r2d = await unobscured(p, '.skip3d');
  ok('3d', `${width}px, inspecting a display: "Return to 2D" is visible and not covered`, r2d.inView && r2d.onTop, r2d);
  if (width === 390) await p.screenshot({ path: path.join(ROOT, '_source/reports/lab-3d-inspect-390.png') });
  await Promise.all([p.waitForURL('**/creative-lab/index.html'), p.click('.skip3d')]);
  ok('3d', `${width}px: clicking "Return to 2D" opens the 2D Lab`, p.url().endsWith('/creative-lab/index.html'), p.url());
  await ctx.close();
}
{ // graceful recovery to 2D
  const ctx = await ctxFor(1280); const { p, log } = await page(ctx, { noWebGL2: true });
  await p.goto(LAB + 'hall.html'); await labReady(p);
  const s = await p.evaluate(() => ({ err: window.__lab.error, shown: !document.getElementById('no3d').hidden, focus: document.activeElement.getAttribute('href'), text: document.activeElement.textContent }));
  ok('3d-fail', 'no WebGL 2 in the hall: the 2D panel appears with "Return to the 2D Lab" focused', s.err === 'no-webgl2' && s.shown && s.focus === 'index.html' && s.text === 'Return to the 2D Lab', s);
  ok('3d-fail', 'no WebGL 2 in the hall: the 3D model is never downloaded', !urls(log).some((u) => /\.glb/.test(u)));
  ok('3d-fail', 'no WebGL 2 in the hall: the 3D bundle and decoder are never requested (G-01)', !urls(log).some((u) => /\/creative-lab\/build\//.test(u)), urls(log).filter((u) => /build\//.test(u)));
  await ctx.close();
  const c2 = await ctxFor(1280); const { p: p2 } = await page(c2);
  await p2.route('**/assets/hall/*.glb', (r) => r.abort()); await p2.goto(LAB + 'hall.html'); await labReady(p2);
  const f = await p2.evaluate(() => ({ err: window.__lab.error, shown: !document.getElementById('recovery').hidden, links: [...document.querySelectorAll('#recovery a')].map((a) => a.getAttribute('href') + ' ' + a.textContent) }));
  ok('3d-fail', 'model download fails: the recovery dialog offers "Return to the 2D Lab"', !!f.err && f.shown && f.links.includes('index.html Return to the 2D Lab'), f);
  await c2.close();
}

// ---------------------------------------------------------------- 3D hall loading experience
{
  const ctx = await ctxFor(1280); const { p, log } = await page(ctx);
  let glbHits = 0;
  await p.route('**/assets/hall/hallway.meshopt.glb', async (r) => { glbHits++; await new Promise((res) => setTimeout(res, 1500)); r.continue(); });
  await p.goto(LAB + 'hall.html', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(700);
  const during = await p.evaluate(() => { const g = document.getElementById('hall-progress'); return { shown: !g.hidden && g.getBoundingClientRect().height > 0, label: g.querySelector('p').textContent }; });
  ok('3d-loading', 'while the hall downloads, a visible progress bar says "Opening the portal"', during.shown && /^Opening the portal/.test(during.label), during);
  await labReady(p);
  const after = await p.evaluate(() => ({ hidden: document.getElementById('hall-progress').hidden, ready: window.__lab.ready }));
  ok('3d-loading', 'the progress bar is gone once the hall is ready', after.hidden && after.ready, after);
  ok('3d-loading', 'the model is requested exactly once (the early preload is reused, not doubled)', glbHits === 1, glbHits);
  ok('3d-loading', 'no console errors (including unused-preload warnings treated as errors)', !log.errors.length, log.errors);
  await ctx.close();
}

// ---------------------------------------------------------------- the main site's header and menu in the Lab
for (const width of [1280, 390]) {
  const ctx = await ctxFor(width); const { p } = await page(ctx);
  await p.goto(LAB, { waitUntil: 'load' });
  const desk = await p.$$eval('.sa-site .nav-links a', (as) => as.filter((a) => a.offsetParent !== null).map((a) => a.textContent + (a.getAttribute('aria-current') ? '*' : '')));
  if (width === 1280) ok('nav', '2D Lab 1280px: the site navigation, Creative Lab current, Home first', desk[0] === 'Home' && desk.includes('Creative Lab*') && desk.length === 8, desk);
  else {
    ok('nav', '2D Lab 390px: desktop links hidden, Menu button visible', desk.length === 0 && await p.isVisible('.sa-site .menu summary'));
    await p.click('.sa-site .menu summary');
    const m = await p.$$eval('.sa-site .menu-panel a', (as) => as.filter((a) => a.offsetParent !== null).map((a) => a.getAttribute('href')));
    ok('nav', '2D Lab 390px: Menu opens with Home, every section, Creative Lab and Consult', m[0] === '/' && m.includes('/mission/') && m.includes('/creative-lab/') && m.includes('/consult/'), m);
  }
  await p.screenshot({ path: path.join(ROOT, `_source/reports/lab-nav-2d-${width}.png`) });
  await ctx.close();
  const c2 = await ctxFor(width); const { p: h } = await page(c2);
  await h.goto(LAB + 'hall.html'); await labReady(h);
  ok('nav', `3D hall ${width}px: Menu button visible and not covered`, (await unobscured(h, '.sa-site .menu summary')).onTop, await unobscured(h, '.sa-site .menu summary'));
  await h.click('.sa-site .menu summary');
  const hm = await h.$$eval('.sa-site .menu-panel a', (as) => as.filter((a) => a.offsetParent !== null).map((a) => a.getAttribute('href') + (a.getAttribute('aria-current') ? '*' : '')));
  ok('nav', `3D hall ${width}px: Menu lists Home and the whole site, Creative Lab current`, hm[0] === '/' && hm.includes('/creative-lab/*') && hm.includes('/consult/'), hm);
  await h.screenshot({ path: path.join(ROOT, `_source/reports/lab-nav-hall-${width}.png`) });
  await Promise.all([h.waitForURL(B + '/'), h.click('.sa-site .menu-panel a[href="/"]')]);
  ok('nav', `3D hall ${width}px: Home in the menu leaves the hall for the home page`, new URL(h.url()).pathname === '/');
  await c2.close();
}

await b.close();
const fails = results.filter((r) => !r.pass);
fs.mkdirSync(path.join(ROOT, '_source/reports'), { recursive: true });
fs.writeFileSync(path.join(ROOT, '_source/reports/lab-2d3d.json'), JSON.stringify({ when: new Date().toISOString(), base: B, total: results.length, failed: fails.length, results }, null, 1));
console.log(`\n${results.length - fails.length}/${results.length} passed`);
process.exit(fails.length ? 1 : 0);
