// Release 1 verification against a local static server rooted at the repository (http://127.0.0.1:8150).
// NO live submissions: every request to formspree.io (and any other non-local host) is intercepted and aborted.
// Usage: node _source/tools/verify-release.mjs  -> prints a summary, writes _source/reports/verify-release.json
import { chromium } from 'file:///C:/dev/lab-mobile/creative-lab/tools/node_modules/playwright/index.mjs';
import fs from 'node:fs';
import path from 'node:path';
const ROOT = 'C:/dev/sa2-build', B = 'http://127.0.0.1:8150';
const R = { checks: [] }; let fail = 0;
const ok = (group, name, pass, detail) => { R.checks.push({ group, name, pass: !!pass, detail }); if (!pass) { fail++; console.log('FAIL', group, name, JSON.stringify(detail).slice(0, 400)); } };

const PAGES = ['/', '/services/', '/forge/', '/forge/arcane-ledger/', '/crew/', '/alchemist/', '/alchemist/credentials/', '/mission/', '/grimoire/', '/grimoire/evolution/', '/consult/', '/sent/', '/404.html'];
const fileFor = (u) => { const p = u.split('#')[0].split('?')[0]; return path.join(ROOT, p.endsWith('/') ? p + 'index.html' : p); };

// ---------- 1. Static checks on built HTML ----------
const LABPUB = JSON.parse(fs.readFileSync(path.join(ROOT, '_source/site.config.json'), 'utf8')).creativeLabPublic === true;
const html = Object.fromEntries(PAGES.map((u) => [u, fs.readFileSync(fileFor(u), 'utf8')]));
for (const [u, h] of Object.entries(html)) {
  // "Concept 4" and "design mockups" are legitimate Blueprint wording on Services; these markers are mockup-only.
  const leftovers = ['class="rn', 'release-hold', 'mock-bar', 'Concept 4.2 ·', 'static design mockup', 'in this mockup', 'Mockup only', 'REVIEW NOTE', 'aria-disabled', 'href="#"', '{{pic'].filter((x) => h.includes(x));
  ok('content', `no mockup leftovers ${u}`, !leftovers.length, leftovers);
  if (!LABPUB) ok('content', `no hidden Creative Lab links ${u}`, !/href="\/creative-lab\//.test(h), null);
  else ok('content', `Creative Lab nav link present ${u}`, /class="nav-lab" href="\/creative-lab\/"/.test(h), null);
  ok('content', `no unverified Axiom Production label ${u}`, !/Axiom Writer[\s\S]{0,400}c-prod">Production/.test(h), null);
  ok('content', `no _source/_archive links ${u}`, !/(href|src)="\/?_(source|archive)/.test(h), null);
  ok('content', `CSP meta ${u}`, h.includes('Content-Security-Policy'), null);
  // internal links resolve, and anchors exist on the target page
  for (const m of h.matchAll(/(?:href|src|action)="(\/[^"]*)"/g)) {
    const url = m[1]; if (url.startsWith('//')) continue;
    const f = fileFor(url);
    if (!fs.existsSync(f)) { ok('links', `${u} -> ${url}`, false, 'missing file'); continue; }
    const frag = url.split('#')[1];
    if (frag && f.endsWith('.html')) { const t = fs.readFileSync(f, 'utf8'); ok('links', `${u} -> ${url}`, t.includes(`id="${frag}"`), 'anchor'); }
  }
  for (const m of h.matchAll(/href="#([^"]+)"/g)) ok('links', `${u} in-page #${m[1]}`, h.includes(`id="${m[1]}"`), null);
}
// Round 2 content checks
for (const [u, h] of Object.entries(html)) {
  ok('round2', `no look-alike Alchemy domain ${u}`, !/alchemyai\.dev/i.test(h), null);
  const alc = [...h.matchAll(/href="(https?:\/\/[^"]*alchemy[^"]*)"/gi)].map((m) => m[1]);
  ok('round2', `Alchemy AI links all https://alchemy-ai.dev/ ${u}`, alc.every((x) => x === 'https://alchemy-ai.dev/'), alc);
  ok('round2', `no "always free" promise ${u}`, !/always (be |remain )?free|free forever/i.test(h), null);
}
{ const s = html['/services/'];
  const i = s.indexOf('id="do-it-yourself"'), sec = s.slice(i, s.indexOf('</section>', i));
  ok('round2', 'Services: honest-question section present', i > 0 && /You're absolutely right\. You don't need to hire me\./.test(sec), null);
  ok('round2', 'Services: both paths (Alchemy AI, Consult)', sec.includes('href="https://alchemy-ai.dev/"') && sec.includes('href="/consult/"'), null);
  ok('round2', 'Services: ownership qualifier kept', sec.includes('subject to applicable third-party software licenses and our agreed project terms'), null);
  ok('round2', 'Services: no em dash in new copy', !sec.includes('—'), null); }
{ const e = html['/grimoire/evolution/'];
  const entries = [...e.matchAll(/<li class="evo-entry">([\s\S]*?)<\/li>/g)].map((m) => m[1]);
  ok('round2', 'Evolution Log: every entry typed', entries.length > 0 && entries.every((x) => /chip c-(prod|beta|demo|concept)">(Production release|Development build|Experiment|Concept)</.test(x)), entries.length); }
ok('round2', 'Notice uses the new workshop wording', html['/'].includes('Enter at your own curiosity.') && html['/'].includes('data-notice-id="active-alchemy-2026-11b"'), null);
const skip = R.checks.filter((c) => c.group === 'links').length;
console.log('internal link checks:', skip);

// Kept public paths and hotlinks
for (const p of ['/images/the-grimoire.png', '/images/favicon.ico', '/resume-coverletter/softwaredev-resume.pdf', '/resume-coverletter/softwaredev-coverletter.pdf', '/intake.html', '/sanctum.html', '/shared.css', '/creative-lab/index.html', '/creative-lab/hall.html', '/creative-lab/portal.js', '/creative-lab/gallery.html', '/robots.txt', '/sitemap.xml', '/CNAME'])
  ok('kept', p, fs.existsSync(path.join(ROOT, p)), null);
for (const f of fs.readdirSync(path.join(ROOT, 'images'))) ok('kept', '/images/' + f, true, null);

// ---------- 2. Browser checks ----------
const b = await chromium.launch();
const ctxOpts = (w) => ({ viewport: { width: w, height: 900 } });
async function newPage(ctx, consoleErrs) {
  const p = await ctx.newPage();
  await p.route('**/*', (r) => { const u = new URL(r.request().url()); return u.hostname === '127.0.0.1' ? r.continue() : r.abort(); });
  if (consoleErrs) { p.on('console', (m) => { if (m.type() === 'error') consoleErrs.push(m.text()); }); p.on('pageerror', (e) => consoleErrs.push(String(e))); }
  return p;
}

// 2a. Redirect stubs (old URLs and deep links)
{ const ctx = await b.newContext(ctxOpts(1280));
  const cases = [['/about.html', '/alchemist/'], ['/lab.html', '/forge/'], ['/mission.html', '/mission/'], ['/mission.html#vault', '/mission/#vault'],
    ['/mission.html#compound', '/mission/#vision'], ['/mission.html#get-involved', '/mission/#get-involved'], ['/contact.html', '/consult/'],
    ['/contact.html#client', '/consult/#quick'], ['/contact.html#early-access', '/mission/#vault-early-access'], ['/contact.html#veteran', '/mission/#vault-early-access'],
    ['/contact.html#supporter', '/mission/#get-involved']];
  for (const [from, to] of cases) { const p = await newPage(ctx); await p.goto(B + from); await p.waitForURL((u) => !u.pathname.endsWith('.html') || u.pathname === '/intake.html', { timeout: 5000 }).catch(() => {});
    const u = new URL(p.url()); ok('redirects', `${from} -> ${to}`, u.pathname + u.hash === to, u.pathname + u.hash); await p.close(); }
  // The Creative Lab's own links back into the site
  // (the 2D Lab is /creative-lab/; the 3D hall is hall.html, read here without starting it: its module script is blocked)
  const labLinks = [];
  for (const page of ['/creative-lab/', '/creative-lab/hall.html']) { const p = await newPage(ctx); await p.route('**/build/**', (r) => r.abort());
    await p.goto(B + page, { waitUntil: 'domcontentloaded' });
    labLinks.push(...await p.$$eval('a[href*="contact.html"], a[href*="index.html"]', (as) => as.map((a) => a.href).filter((h) => !h.includes('/creative-lab/'))));
    await p.close(); }
  for (const l of [...new Set(labLinks)]) { const q = await newPage(ctx); const res = await q.goto(l); ok('redirects', `Creative Lab link ${new URL(l).pathname}`, res.ok(), res.status()); await q.close(); }
  for (const [from, to] of [['/creative-lab/gallery.html', '/creative-lab/'], ['/creative-lab/gallery.html#saas', '/creative-lab/#saas']]) {
    const q = await newPage(ctx); await q.goto(B + from); await q.waitForURL((u) => !u.pathname.endsWith('gallery.html'), { timeout: 5000 }).catch(() => {});
    const u = new URL(q.url()); ok('redirects', `${from} -> ${to}`, u.pathname + u.hash === to, u.pathname + u.hash); await q.close(); }
  await ctx.close(); }

// 2b. Forms: capture the would-be submission, compare with the production form, abort the request.
const ARCH = fs.readFileSync(path.join(ROOT, '_archive/pre-2.0/pages/contact.html'), 'utf8');
function prodForm(id) { const i = ARCH.indexOf(`id="${id}"`); const s = ARCH.lastIndexOf('<form', i); const e = ARCH.indexOf('</form>', i);
  const f = ARCH.slice(s, e); const fields = {};
  for (const m of f.matchAll(/<(input|textarea|select)\b([^>]*)>/g)) { const a = m[2]; const name = (a.match(/name="([^"]+)"/) || [])[1]; if (!name) continue;
    fields[name] = { tag: m[1], type: (a.match(/type="([^"]+)"/) || [])[1] || null, required: /\brequired\b/.test(a), maxlength: (a.match(/maxlength="(\d+)"/) || [])[1] || null, value: (a.match(/value="([^"]*)"/) || [])[1] ?? null }; }
  for (const m of f.matchAll(/<select[^>]*name="([^"]+)"[^>]*>([\s\S]*?)<\/select>/g)) fields[m[1]].options = [...m[2].matchAll(/<option([^>]*)>([^<]*)<\/option>/g)].map((o) => ((o[1].match(/value="([^"]*)"/) || [])[1] ?? o[2]).trim());
  return { action: (f.match(/action="([^"]+)"/) || [])[1], method: (f.match(/method="([^"]+)"/) || [])[1], fields }; }
async function newForm(p, sel) { return p.$eval(sel, (f) => { const fields = {};
  for (const el of f.querySelectorAll('input[name],textarea[name],select[name]')) fields[el.name] = { tag: el.tagName.toLowerCase(), type: el.tagName === 'INPUT' ? el.getAttribute('type') : null, required: el.required, maxlength: el.getAttribute('maxlength'), value: el.tagName === 'INPUT' ? el.getAttribute('value') : null,
    ...(el.tagName === 'SELECT' ? { options: [...el.options].map((o) => o.getAttribute('value') ?? o.textContent.trim()) } : {}) };
  return { action: f.getAttribute('action'), method: f.getAttribute('method'), fields }; }); }
const FORMS = [['/consult/', '#quick', 'client-form'], ['/mission/', '#supporter', 'supporter-form'], ['/mission/', '#vault-early-access form', 'ea-form']];
{ const ctx = await b.newContext(ctxOpts(1280));
  for (const [page, sel, prodId] of FORMS) {
    const p = await newPage(ctx); await p.goto(B + page);
    const a = prodForm(prodId), n = await newForm(p, sel);
    // Owner-confirmed option renames (site.config.json) are the only allowed difference from production.
    const CF = JSON.parse(fs.readFileSync(path.join(ROOT, '_source/site.config.json'), 'utf8')), REN = CF.supporterOptionRenames || {}, DROP = CF.supporterOptionRemove || [];
    for (const f of Object.values(a.fields)) if (f.options) f.options = f.options.filter((o) => !DROP.includes(o)).map((o) => REN[o] ?? o);
    ok('forms', `${page}${sel} same endpoint and method`, a.action === n.action && a.method.toUpperCase() === n.method.toUpperCase(), { prodMethod: a.method, newMethod: n.method, sameEndpoint: a.action === n.action });
    const names = (o) => Object.keys(o.fields).sort().join(',');
    ok('forms', `${page}${sel} same field names`, names(a) === names(n), { prod: names(a), new: names(n) });
    for (const k of Object.keys(a.fields)) { const x = a.fields[k], y = n.fields[k] || {};
      const same = x.tag === y.tag && (x.type || null) === (y.type || null) && x.required === y.required && (x.maxlength || null) === (y.maxlength || null) && (k === '_next' || (x.value ?? null) === (y.value ?? null)) && JSON.stringify(x.options || null) === JSON.stringify(y.options || null);
      ok('forms', `${page}${sel} field ${k}`, same, { prod: x, new: y }); }
    // Submit with synthetic data and capture the request without letting it leave the machine.
    if (sel.includes('vault')) await p.click('#vault-early-access summary');
    const form = await p.$(sel);
    for (const el of await form.$$('input[type=text]:not([name=_gotcha]), input[type=email], textarea')) { const t = await el.getAttribute('type'); await el.fill(t === 'email' ? 'test@example.invalid' : 'VERIFY-ONLY'); }
    for (const s of await form.$$('select')) { const v = await s.$$eval('option:not([disabled])', (o) => o[0].value || o[0].textContent); await s.selectOption(v); }
    let got; const gotIt = new Promise((res) => { got = res; });
    await p.unroute('**/*'); await p.route('**/*', (r) => { const u = new URL(r.request().url()); if (u.hostname === 'formspree.io') { got({ url: 'formspree.io/f/<id>', method: r.request().method(), body: r.request().postData() }); return r.abort(); } return u.hostname === '127.0.0.1' ? r.continue() : r.abort(); });
    await form.$eval('button[type=submit]', (btn) => btn.click());
    const captured = await Promise.race([gotIt, new Promise((res) => setTimeout(() => res(null), 5000))]);
    const sent = captured ? [...new URLSearchParams(captured.body).keys()].sort().join(',') : null;
    ok('forms', `${page}${sel} submit payload keys = production (request aborted)`, sent === names(a), { sent, prod: names(a), method: captured?.method });
    const nextVal = captured ? new URLSearchParams(captured.body).get('_next') : null;
    ok('forms', `${page}${sel} _next -> /sent/`, nextVal === 'https://stackedalchemist.dev/sent/', nextVal);
    ok('forms', `${page}${sel} honeypot empty and hidden`, captured && new URLSearchParams(captured.body).get('_gotcha') === '', null);
    await p.close();
  }
  await ctx.close(); }

// 2c. Notice: present, below the header, dismissible, persistent, keyboard, absent where disabled, no-JS fallback
{ const ctx = await b.newContext(ctxOpts(1280)); const p = await newPage(ctx); await p.goto(B + '/forge/');
  const g = await p.evaluate(() => { const n = document.querySelector('.notice'), h = document.querySelector('.site-header'); const btn = n && n.querySelector('.notice-x');
    return n && { below: n.getBoundingClientRect().top >= h.getBoundingClientRect().bottom - 1, landmark: n.tagName, label: document.getElementById(n.getAttribute('aria-labelledby'))?.textContent, btnVisible: btn && !btn.hidden }; });
  ok('notice', 'shown below header, labelled, dismiss visible with JS', g && g.below && g.landmark === 'ASIDE' && /Active Alchemy/i.test(g.label) && g.btnVisible, g);
  await p.focus('.notice-x'); await p.keyboard.press('Enter');
  const after = await p.evaluate(() => ({ gone: !document.querySelector('.notice'), focus: document.activeElement.id }));
  ok('notice', 'dismiss by keyboard removes it and moves focus to main', after.gone && after.focus === 'main', after);
  await p.goto(B + '/crew/'); ok('notice', 'stays dismissed on other pages (same browser)', !(await p.$('.notice')), null);
  await ctx.close();
  const c2 = await b.newContext({ ...ctxOpts(390), javaScriptEnabled: false }); const q = await c2.newPage(); await q.goto(B + '/');
  const nj = await q.evaluate(() => { const n = document.querySelector('.notice'); return n && { btnHidden: n.querySelector('.notice-x').hidden, visible: n.getBoundingClientRect().height > 0 }; });
  ok('notice', 'without JavaScript: shown, no dead dismiss button', nj && nj.visible && nj.btnHidden, nj);
  for (const u of ['/sent/', '/404.html']) { await q.goto(B + u); ok('notice', `disabled on ${u}`, !(await q.$('.notice')), null); }
  await c2.close();
  // The dismiss button must not overlap the notice text at any width.
  for (const w of [1440, 820, 390, 360, 320]) { const c3 = await b.newContext(ctxOpts(w)); const r = await newPage(c3); await r.goto(B + '/');
    const hit = await r.evaluate(() => { const x = document.querySelector('.notice-x').getBoundingClientRect();
      return [...document.querySelectorAll('.notice-txt p')].some((p) => { const range = document.createRange(); range.selectNodeContents(p);
        return [...range.getClientRects()].some((t) => t.left < x.right && t.right > x.left && t.top < x.bottom && t.bottom > x.top); }); });
    ok('notice', `dismiss button clear of text at ${w}px`, !hit, null); await c3.close(); } }

// 2d. Console errors (incl. CSP violations), nav state, overflow, at desktop and phone
const EXPECT = { '/': ['/', 'page'], '/services/': ['/services/', 'page'], '/forge/': ['/forge/', 'page'], '/forge/arcane-ledger/': ['/forge/', 'true'], '/crew/': ['/crew/', 'page'], '/alchemist/': ['/alchemist/', 'page'],
  '/alchemist/credentials/': ['/alchemist/', 'true'], '/mission/': ['/mission/', 'page'], '/grimoire/': ['/grimoire/', 'page'], '/grimoire/evolution/': ['/grimoire/', 'true'], '/consult/': null, '/sent/': null, '/404.html': null };
for (const w of [1440, 820, 390, 360]) {
  const ctx = await b.newContext(ctxOpts(w));
  for (const u of PAGES) {
    const errs = []; const p = await newPage(ctx, errs); await p.goto(B + u, { waitUntil: 'load' });
    const o = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok('layout', `no overflow ${w} ${u}`, o <= 0, o);
    if (w === 1440 || w === 390) {
      ok('console', `no console/CSP errors ${w} ${u}`, errs.length === 0, errs);
      if (w === 390) await p.click('.menu summary');
      const sel = w === 1440 ? '.nav-links a' : '.menu-panel a:not(.btn-gold)';
      const cur = await p.$$eval(sel, (as) => as.filter((a) => a.getAttribute('aria-current')).map((a) => [a.getAttribute('href'), a.getAttribute('aria-current')]));
      const e = EXPECT[u]; ok('nav', `${w} ${u}`, e ? cur.length === 1 && cur[0][0] === e[0] && cur[0][1] === e[1] : cur.length === 0, cur);
    }
    await p.close();
  }
  await ctx.close();
}
// 2e. Grimoire filter still works in production
{ const ctx = await b.newContext(ctxOpts(390)); const p = await newPage(ctx); await p.goto(B + '/grimoire/');
  for (const [k, n] of [['all', 6], ['fiction', 1], ['poetry', 1], ['reflection', 3], ['devjournal', 1], ['mission', 0]]) { await p.click(`label[for=gf-${k}]`);
    const v = await p.$$eval('.post', (ps) => ps.filter((x) => x.offsetParent !== null).length); ok('grimoire', `filter ${k}`, v === n, v); }
  // G-03: the Mission Journal shows its empty state, and /grimoire/#gf-mission (linked from Mission) opens with it selected
  ok('grimoire', 'Mission Journal empty state visible', await p.$eval('.grim-empty[data-for=mission]', (e) => e.offsetParent !== null && /No Mission Journal entries yet/.test(e.textContent)));
  { const q = await newPage(ctx); await q.goto(B + '/mission/'); const href = await q.$eval('a[href*="gf-mission"]', (a) => a.getAttribute('href'));
    await q.goto(B + href); await q.waitForTimeout(300);
    const s = await q.evaluate(() => ({ checked: document.getElementById('gf-mission').checked, empty: document.querySelector('.grim-empty[data-for=mission]').offsetParent !== null, shown: [...document.querySelectorAll('.post')].filter((x) => x.offsetParent !== null).length }));
    ok('grimoire', `Mission link ${href} opens the Mission Journal filter`, href === '/grimoire/#gf-mission' && s.checked && s.empty && s.shown === 0, s); await q.close(); }
  const cwTitleLinks = await p.$$eval('.post', (ps) => ps.filter((x) => x.querySelector('details.cw') && x.querySelector('h3 a')).length);
  ok('grimoire', 'content-note posts reachable only through the note', cwTitleLinks === 0, cwTitleLinks); await ctx.close(); }
// 2f. G-02: without JavaScript, each redirect stub names every mapped destination as a real link
{ const ctx = await b.newContext({ ...ctxOpts(390), javaScriptEnabled: false }); const p = await ctx.newPage();
  for (const [file, targets] of [['/contact.html', ['/consult/', '/consult/#quick', '/mission/#vault-early-access', '/mission/#get-involved']], ['/mission.html', ['/mission/', '/mission/#vision']], ['/about.html', ['/alchemist/']], ['/lab.html', ['/forge/']]]) {
    // the meta refresh still fires without JS, so read the served HTML rather than the rendered page
    const html = await (await ctx.request.get(B + file)).text();
    const links = [...html.split('<body>')[1].matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    ok('redirects', `no-JS stub ${file} links to ${targets.join(', ')}`, targets.every((t) => links.includes(t)), links); }
  await ctx.close(); }
await b.close();

// 2g. G-07: Intake and Sanctum are byte-identical to production (pre-2.0) except Sanctum's one robots line
{ const { execFileSync } = await import('node:child_process');
  for (const [f, allowed] of [['intake.html', []], ['sanctum.html', ['+<meta name="robots" content="noindex, nofollow">']]]) {
    const d = execFileSync('git', ['-C', ROOT, 'diff', '--no-color', '-U0', 'pre-2.0', '--', f], { encoding: 'utf8' }).split('\n')
      .filter((l) => /^[-+]/.test(l) && !/^(---|\+\+\+) /.test(l)).map((l) => l.replace(/\r$/, ''));
    ok('kept', `${f} unchanged from production except approved lines`, JSON.stringify(d) === JSON.stringify(allowed), d); } }

fs.mkdirSync(path.join(ROOT, '_source/reports'), { recursive: true });
fs.writeFileSync(path.join(ROOT, '_source/reports/verify-release.json'), JSON.stringify(R, null, 1));
const groups = {}; for (const c of R.checks) { groups[c.group] ??= [0, 0]; groups[c.group][1]++; if (c.pass) groups[c.group][0]++; }
console.log(Object.entries(groups).map(([g, [a, t]]) => `${g} ${a}/${t}`).join(' | '));
console.log(`${R.checks.length - fail}/${R.checks.length} checks passed`);
