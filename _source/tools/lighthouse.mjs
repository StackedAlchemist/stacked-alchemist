// Preliminary Lighthouse runs against the static mockup served locally. Lab data only; not real-user measurements.
// node tools/lighthouse.mjs <outJson>
// LH_NODE_MODULES: file:// URL of a node_modules folder with lighthouse and chrome-launcher installed (trailing slash).
const T = process.env.LH_NODE_MODULES; if (!T) { console.error('Set LH_NODE_MODULES (and CHROME_PATH) first.'); process.exit(2); }
const { default: lighthouse } = await import(T + 'lighthouse/core/index.js');
const chromeLauncher = await import(T + 'chrome-launcher/dist/index.js');
const { default: desktopConfig } = await import(T + 'lighthouse/core/config/desktop-config.js');
import fs from 'node:fs';
// Path to a Chromium/Chrome binary, e.g. Playwright's. Set CHROME_PATH before running.
const CHROME = process.env.CHROME_PATH;
if (!CHROME) throw new Error('Set CHROME_PATH to a Chrome or Chromium executable');
const BASE = 'http://127.0.0.1:8150';
const plan = process.env.LH_PLAN ? JSON.parse(process.env.LH_PLAN) : [['/','mobile',3],['/services/','mobile',3],['/grimoire/evolution/','mobile',3],['/mission/','mobile',3]];
const rows = [];
for (const [page, ff, n] of plan) {
  for (let i = 1; i <= n; i++) {
    const chrome = await chromeLauncher.launch({ chromePath: CHROME, chromeFlags: ['--headless=new', '--no-first-run', '--disable-extensions'] });
    const r = await lighthouse(BASE + page, { port: chrome.port, output: 'json', logLevel: 'error', onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'] }, ff === 'desktop' ? desktopConfig : undefined);
    const a = r.lhr.audits, c = r.lhr.categories;
    const fails = c.accessibility.auditRefs.map((x) => a[x.id]).filter((x) => x.score !== null && x.score < 1 && x.scoreDisplayMode === 'binary').map((x) => x.id);
    const row = { page, formFactor: ff, run: i, perf: Math.round(c.performance.score * 100), a11y: Math.round(c.accessibility.score * 100), bp: Math.round(c['best-practices'].score * 100),
      fcp: Math.round(a['first-contentful-paint'].numericValue), lcp: Math.round(a['largest-contentful-paint'].numericValue), cls: +a['cumulative-layout-shift'].numericValue.toFixed(3),
      tbt: Math.round(a['total-blocking-time'].numericValue), si: Math.round(a['speed-index'].numericValue), kb: Math.round(a['total-byte-weight'].numericValue / 1024),
      lcpEl: (a['largest-contentful-paint-element']?.details?.items?.[0]?.items?.[0]?.node?.snippet || '').slice(0, 90), a11yFails: fails, lhVersion: r.lhr.lighthouseVersion };
    rows.push(row); console.log(JSON.stringify(row));
    try { await chrome.kill(); } catch {}
  }
}
fs.writeFileSync(process.argv[2], JSON.stringify(rows, null, 1));
