// Release-candidate screenshots for founder review (local server on 8150; non-local requests blocked).
import { chromium } from 'file:///C:/dev/lab-mobile/creative-lab/tools/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const O = 'C:/dev/sa2-build/_source/reports/shots/'; fs.mkdirSync(O, { recursive: true });
const b = await chromium.launch();
async function shot(w, u, name, opts = {}) {
  const c = await b.newContext({ viewport: { width: w, height: 900 }, deviceScaleFactor: w < 500 ? 2 : 1 }); const p = await c.newPage();
  await p.route('**/*', (r) => (new URL(r.request().url()).hostname === '127.0.0.1' ? r.continue() : r.abort()));
  await p.goto('http://127.0.0.1:8150' + u);
  await p.evaluate(async () => { document.querySelectorAll('img[loading=lazy]').forEach((i) => { i.loading = 'eager'; }); await Promise.all([...document.images].map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; })))); await document.fonts.ready; });
  await p.waitForTimeout(1200);
  if (opts.click) await p.click(opts.click);
  if (opts.el) { await p.addStyleTag({ content: '.site-header{position:static!important}' }); await (await p.$(opts.el)).screenshot({ path: O + name }); }
  else await p.screenshot({ path: O + name, fullPage: !!opts.full });
  await c.close();
}
await shot(1440, '/', 'home-top-1440.png');
await shot(390, '/', 'home-top-390.png');
await shot(1440, '/', 'home-evolving-1440.png', { el: '.evolving' });
await shot(390, '/grimoire/evolution/', 'evolution-390.png', { full: true });
await shot(1440, '/consult/', 'consult-1440.png', { full: true });
await shot(1440, '/mission/', 'mission-forms-1440.png', { el: '#initiatives', click: '#vault-early-access summary' });
await shot(390, '/forge/', 'forge-390.png', { full: true });
await shot(1440, '/404.html', '404-1440.png');
await shot(1440, '/services/', 'services-diy-1440.png', { el: '#do-it-yourself' });
await shot(390, '/services/', 'services-diy-390.png', { el: '#do-it-yourself' });
await shot(1440, '/grimoire/evolution/', 'evolution-log-1440.png', { el: '#log' });
await b.close(); console.log(fs.readdirSync(O).length, 'shots');
