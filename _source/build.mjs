// Stacked Alchemist 2.0 production build (release 1). Run from anywhere: node _source/build.mjs
// _source/pages/*.html -> folder routes at the repository root (GitHub Pages, Jekyll on: `_source` and `_archive` are
// never published). Images are pre-processed AVIF/WebP in /assets/img; this script reads their real dimensions.
// Zero JavaScript on pages except the optional notice dismissal (/assets/js/notice.js).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
// sharp is only used to read image dimensions and make the social preview image. Dev dependency outside the repo.
const sharp = require(process.env.SHARP_PATH || 'C:/dev/lab-mobile/creative-lab/tools/node_modules/sharp');

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const CFG = JSON.parse(fs.readFileSync(path.join(HERE, 'site.config.json'), 'utf8'));
const PAGES = path.join(HERE, 'pages'), IMG = path.join(ROOT, 'assets/img');
const SITE = CFG.site;

// Mockup file name -> public route. Every internal link in the sources uses the mockup names.
const ROUTES = {
  'index.html': '/', 'services.html': '/services/', 'forge.html': '/forge/', 'forge-arcane-ledger.html': '/forge/arcane-ledger/',
  'crew.html': '/crew/', 'alchemist.html': '/alchemist/', 'credentials.html': '/alchemist/credentials/', 'mission.html': '/mission/',
  'grimoire.html': '/grimoire/', 'grimoire-evolution.html': '/grimoire/evolution/', 'evolution.html': '/grimoire/evolution/',
  'consult.html': '/consult/', 'sent.html': '/sent/', '404.html': '/404.html',
};
const outFile = (src, meta) => meta.out || (src === 'index.html' ? 'index.html' : ROUTES[src] === '/404.html' ? '404.html' : ROUTES[src].slice(1) + 'index.html');

// ---------- images ----------
const imgFiles = fs.readdirSync(IMG);
const dimCache = new Map();
async function variants(name) {
  const re = new RegExp('^' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '-(\\d+)\\.webp$');
  const list = imgFiles.map((f) => f.match(re)).filter(Boolean).map((m) => +m[1]).sort((a, b) => a - b);
  if (!list.length) throw new Error('No image variants for ' + name);
  const out = [];
  for (const w of list) {
    const f = path.join(IMG, `${name}-${w}.webp`);
    if (!dimCache.has(f)) { const m = await sharp(f).metadata(); dimCache.set(f, { width: m.width, height: m.height }); }
    out.push({ w, ...dimCache.get(f) });
  }
  return out;
}
async function pic(attrs) {
  const a = {}; attrs.replace(/(\w+)(?:="([^"]*)")?/g, (_, k, v) => { a[k] = v === undefined ? true : v; });
  const v = await variants(a.name), big = v[v.length - 1];
  const set = (ext) => v.map((x) => `/assets/img/${a.name}-${x.w}.${ext} ${x.width}w`).join(', ');
  const hasAvif = v.every((x) => imgFiles.includes(`${a.name}-${x.w}.avif`));
  const sizes = a.sizes || '100vw';
  return `<picture${a.pcls ? ` class="${a.pcls}"` : ''}>` + (hasAvif ? `<source type="image/avif" srcset="${set('avif')}" sizes="${sizes}">` : '') +
    `<source type="image/webp" srcset="${set('webp')}" sizes="${sizes}">` +
    `<img src="/assets/img/${a.name}-${big.w}.webp" width="${big.width}" height="${big.height}" alt="${a.alt || ''}"` +
    (a.eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"') + (a.cls ? ` class="${a.cls}"` : '') + '></picture>';
}

// ---------- HTML helpers ----------
// Removes every element whose class list contains `cls`, with its whole subtree (balanced same-name tags).
function removeByClass(html, cls) {
  const re = new RegExp(`<([a-z0-9]+)\\b[^>]*\\bclass="[^"]*\\b${cls}\\b[^"]*"[^>]*>`, 'i');
  let m, guard = 0;
  while ((m = re.exec(html)) && guard++ < 500) {
    const tag = m[1].toLowerCase(), start = m.index;
    const tok = new RegExp(`<(/?)${tag}\\b[^>]*>`, 'gi'); tok.lastIndex = start + m[0].length;
    let depth = 1, t;
    if (/^(img|input|br|hr|source|meta|link)$/.test(tag)) depth = 0;
    let end = start + m[0].length;
    while (depth > 0 && (t = tok.exec(html))) { depth += t[1] ? -1 : 1; end = tok.lastIndex; }
    if (depth !== 0) throw new Error('Unbalanced <' + tag + '> while removing .' + cls);
    let s = start; while (s > 0 && html[s - 1] === ' ') s--; if (html[s - 1] === '\n') s--;
    html = html.slice(0, s) + html.slice(end);
  }
  return html;
}
function rewriteLinks(html) {
  html = html.replace(/(href|action)="([a-z0-9-]+\.html)(#[^"]*)?"/gi, (all, attr, file, frag) => {
    if (!(file in ROUTES)) return all;
    return `${attr}="${ROUTES[file]}${frag || ''}"`;
  });
  html = html.replace(/(src|srcset)="assets\//g, '$1="/assets/img/');
  html = html.replace(/https:\/\/stackedalchemist\.dev\/creative-lab\//g, '/creative-lab/');
  return html;
}

// ---------- shared chrome ----------
const MARK = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18.5" fill="none" stroke="#DFBF75" stroke-width="1.2"/><path d="M15 9h10M17 9v8l-6 11a3 3 0 0 0 2.6 4.4h12.8A3 3 0 0 0 29 28l-6-11V9" fill="none" stroke="#DFBF75" stroke-width="1.6" stroke-linejoin="round"/><path d="M13.5 25h13" stroke="#B596EC" stroke-width="1.6"/></svg>';
const LAB = '/creative-lab/', ALCHEMY = 'https://alchemy-ai.dev/';
const NAV = [
  ['home', 'index.html', 'Home', 'Start here'],
  ['services', 'services.html', 'Services', 'Websites, apps, automation, AI'],
  ['forge', 'forge.html', 'Forge', 'Products and case studies'],
  ['crew', 'crew.html', 'Crew', 'How we build with AI'],
  ['alchemist', 'alchemist.html', 'Alchemist', 'Founder and credentials'],
  ['mission', 'mission.html', 'Mission', 'The vision and its initiatives'],
  ['grimoire', 'grimoire.html', 'Grimoire', 'Writing archive'],
];
function header(active, file) {
  const cur = (k, href) => (k !== active ? '' : href === file ? ' aria-current="page"' : ' aria-current="true"');
  const here = (href) => (href === file ? ' aria-current="page"' : '');
  const lab = CFG.creativeLabPublic;
  const links = NAV.map(([k, href, label]) => `<li><a href="${href}"${cur(k, href)}>${label}</a></li>`).join('') +
    (lab ? `<li><a class="nav-lab" href="${LAB}">Creative Lab</a></li>` : '');
  const mlinks = NAV.map(([k, href, label, sub]) => `<a href="${href}"${cur(k, href)}>${label}<small>${sub}</small></a>`).join('') +
    (lab ? `<a href="${LAB}" class="nav-lab">Creative Lab<small>2D showroom, optional 3D</small></a>` : '') +
    `<a href="${ALCHEMY}" class="nav-ext">Alchemy AI<small>Free AI learning site ↗</small></a>`;
  return `<a class="skip" href="#main">Skip to content</a>
<header class="site-header"><div class="wrap nav">
<a class="brand" href="index.html"${here('index.html')}>${MARK}<span><b>STACKED ALCHEMIST</b><small>Never Finished. Always Evolving.</small></span></a>
<nav aria-label="Primary"><ul class="nav-links" role="list">${links}</ul></nav>
<a class="btn btn-gold btn-sm nav-consult" href="consult.html"${here('consult.html')}>Consult the Alchemist</a>
<details class="menu"><summary><span class="bars" aria-hidden="true"></span><span class="lbl">Menu</span></summary>
<nav class="menu-panel" aria-label="Mobile">${mlinks}<a class="btn btn-gold" href="consult.html"${here('consult.html')}>Consult the Alchemist</a></nav></details>
</div></header>`;
}
function notice(meta) {
  let n = null;
  if (meta.notice && typeof meta.notice === 'object') n = meta.notice;            // page-specific notice
  else if (meta.notice === true || (CFG.notice.global && meta.notice !== false)) n = CFG.notice;  // global notice
  if (!n) return '';
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return `<aside class="notice" data-notice-id="${n.id}" aria-labelledby="notice-h"><div class="wrap notice-in">
<span class="notice-ic" aria-hidden="true">${MARK}</span>
<div class="notice-txt"><p class="notice-h" id="notice-h">${esc(n.title)}</p>${n.body.map((b) => `<p>${esc(b)}</p>`).join('')}</div>
<button type="button" class="notice-x" hidden aria-label="Dismiss the notice: ${esc(n.title)}">Dismiss</button>
</div></aside>
<script src="/assets/js/notice.js"></script>`;
}
const FOOTER = () => `<footer class="site-footer"><div class="wrap">
<div class="foot-grid">
<div><a class="brand" href="index.html">${MARK}<span><b>STACKED ALCHEMIST</b><small>Est. 2026 · Mesa, Arizona</small></span></a>
<p>Human vision. Artificial intelligence. Real engineering. Built for the little guy, building toward something bigger.</p></div>
<div><h2>Work</h2><ul role="list"><li><a href="services.html">Services</a></li><li><a href="services.html#blueprint">The Blueprint (Services)</a></li><li><a href="forge.html">The Forge</a></li><li><a href="consult.html">Consult the Alchemist</a></li></ul></div>
<div><h2>People</h2><ul role="list"><li><a href="crew.html">The Crew</a></li><li><a href="alchemist.html">The Alchemist</a></li><li><a href="credentials.html">Scholar's Archive</a></li><li><a href="grimoire.html">The Grimoire</a></li><li><a href="mission.html">The Mission</a></li></ul></div>
<div><h2>Explore</h2><ul role="list"><li><a href="evolution.html">Evolution Log</a></li><li><a href="${ALCHEMY}">Alchemy AI ↗</a></li>${CFG.creativeLabPublic ? `<li><a href="${LAB}">Creative Lab</a></li>` : ''}<li><a href="mission.html#get-involved">Get Involved</a></li><li><a href="${CFG.social.github}">GitHub</a></li><li><a href="${CFG.social.linkedin}">LinkedIn</a></li></ul></div>
</div>
<div class="foot-base"><span>© 2026 Stacked Alchemist LLC</span><span>Built with AI assistance and human review. Frank, Claude and Grok are AI systems, not employees.</span></div>
</div></footer>`;

const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; form-action https://formspree.io; base-uri 'self'; object-src 'none'";
function head(meta, route) {
  const url = SITE + route, esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>${meta.title}</title>
<meta name="description" content="${esc(meta.desc)}">
${meta.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
<meta property="og:type" content="website">
<meta property="og:site_name" content="Stacked Alchemist">
<meta property="og:title" content="${esc(meta.title)}">
<meta property="og:description" content="${esc(meta.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/assets/img/og-default.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/images/favicon.ico" sizes="any">
<link rel="preload" href="/assets/fonts/outfit.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/cinzel.woff2" as="font" type="font/woff2" crossorigin>
${meta.grim ? '<link rel="preload" href="/assets/fonts/cormorant-garamond.woff2" as="font" type="font/woff2" crossorigin>\n' : ''}<link rel="stylesheet" href="/assets/css/site.min.css">
</head>
<body${meta.body ? ` class="${meta.body}"` : ''}>
`;
}

// ---------- build ----------
{ const css = fs.readFileSync(path.join(HERE, 'styles/site.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/\s*([{}:;,>])\s*/g, '$1').replace(/;}/g, '}').trim();
  fs.mkdirSync(path.join(ROOT, 'assets/css'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'assets/css/site.min.css'), css); console.log('css', css.length, 'bytes'); }
// Social preview image (1200x630 JPEG; JPEG is the most widely supported format for link previews).
await sharp(path.join(IMG, 'hall-1600.webp')).resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(IMG, 'og-default.jpg'));

const built = [];
for (const f of fs.readdirSync(PAGES).filter((x) => x.endsWith('.html'))) {
  let s = fs.readFileSync(path.join(PAGES, f), 'utf8');
  const m = s.match(/^<!--\s*(\{[\s\S]*?\})\s*-->\s*/);
  if (!m) throw new Error('Missing front matter in ' + f);
  const meta = JSON.parse(m[1]); s = s.slice(m[0].length);
  const jobs = []; s.replace(/\{\{pic ([^}]*)\}\}/g, (all, at) => { jobs.push(pic(at).then((h) => [all, h])); return all; });
  for (const [all, h] of await Promise.all(jobs)) s = s.replace(all, h);
  // Production content rules: review notes never ship; held content is removed, not hidden.
  s = removeByClass(s, 'rn');
  s = removeByClass(s, 'release-hold');
  if (!CFG.creativeLabPublic) s = removeByClass(s, 'lab-only');
  const pre = s.match(/<source type="image\/avif" srcset="([^"]+)" sizes="([^"]+)"><source[^>]*><img[^>]*fetchpriority="high"/);
  const preload = pre ? `<link rel="preload" as="image" type="image/avif" imagesrcset="${pre[1]}" imagesizes="${pre[2]}" fetchpriority="high">\n` : '';
  const route = ROUTES[f];
  let html = head(meta, route).replace('<link rel="stylesheet"', preload + '<link rel="stylesheet"') + header(meta.active, f) + '\n' + notice(meta) +
    '\n<main id="main">\n' + s.trim() + '\n</main>\n' + FOOTER() + '\n</body>\n</html>\n';
  html = rewriteLinks(html);
  if (/—/.test(html) && !/grimoire/.test(f)) console.warn('EM DASH in', f);
  const out = path.join(ROOT, outFile(f, meta));
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  built.push({ src: f, out: outFile(f, meta), route, noindex: !!meta.noindex });
  console.log('built', f, '->', outFile(f, meta));
}

// ---------- Creative Lab: the site header (2D Lab) and the site menu (3D hall), from the same NAV ----------
// The Lab pages carry marked slots; this fills them so the Lab never drifts from the rest of the site.
{
  const markLab = (s) => s.replace(/<a class="nav-lab" href="\/creative-lab\/">/g, '<a class="nav-lab" href="/creative-lab/" aria-current="page">')
    .replace(/<a href="\/creative-lab\/" class="nav-lab">/g, '<a href="/creative-lab/" class="nav-lab" aria-current="page">');
  const full = markLab(rewriteLinks(header('lab', 'creative-lab/index.html')).replace(/^<a class="skip"[^\n]*\n/, ''));
  const menu = full.match(/<details class="menu">[\s\S]*?<\/details>/)[0];
  for (const [file, slot, html] of [['creative-lab/index.html', 'site-header', `<div class="sa-site">${full}</div>`],
                                     ['creative-lab/hall.html', 'site-menu', `<div class="sa-site sa-menu-only">${menu}</div>`]]) {
    const p = path.join(ROOT, file), t = fs.readFileSync(p, 'utf8');
    const re = new RegExp(`<!-- ${slot}:start -->[\\s\\S]*?<!-- ${slot}:end -->`);
    if (!re.test(t)) throw new Error(`${file}: missing <!-- ${slot}:start/end --> slot`);
    fs.writeFileSync(p, t.replace(re, `<!-- ${slot}:start -->${html}<!-- ${slot}:end -->`));
    console.log('lab chrome', file);
  }
  // The 2D Lab gets the header styles inside gallery.css (one render-blocking request instead of two; LCP budget).
  const g = path.join(ROOT, 'creative-lab/gallery.css'), sh = fs.readFileSync(path.join(ROOT, 'creative-lab/site-header.css'), 'utf8');
  const NL = String.fromCharCode(10);
  const START = '/* site-header:start */', END = '/* site-header:end */';
  let gt = fs.readFileSync(g, 'utf8');
  const a = gt.indexOf(START), z = gt.indexOf(END);
  if (a !== -1 && z !== -1) gt = gt.slice(0, a) + gt.slice(z + END.length);
  gt = gt.replace(/\s*$/, '') + NL;
  fs.writeFileSync(g, gt + START + ' /* copied from site-header.css by _source/build.mjs; edit that file */' + NL + sh + END + NL);
}

// ---------- redirect stubs for retired URLs (GitHub Pages has no server redirects) ----------
const STUBS = {
  'about.html': { to: '/alchemist/' },
  'lab.html': { to: '/forge/' },
  'mission.html': { to: '/mission/', keepHash: true, hash: { '#compound': '#vision' } },
  'contact.html': { to: '/consult/', hash: { '#client': '/consult/#quick', '#early-access': '/mission/#vault-early-access', '#veteran': '/mission/#vault-early-access', '#supporter': '/mission/#get-involved' } },
};
// Without JavaScript the meta refresh always goes to r.to, so the body names every mapped destination too (review G-02).
const STUB_LABELS = { '/consult/#quick': 'Consult the Alchemist: the quick project form', '/mission/#vault-early-access': 'Vault early access',
  '/mission/#get-involved': 'Get involved with the Mission', '/mission/#vision': 'The Mission: the vision' };
function stubLinks(r) {
  const targets = [...new Set(Object.values(r.hash || {}).map((t) => (t.charAt(0) === '#' ? r.to + t : t)))];
  if (!targets.length) return '';
  return '<p>Looking for a specific section?</p><ul>' + targets.map((t) => `<li><a href="${t}">${STUB_LABELS[t] || SITE + t}</a></li>`).join('') + '</ul>';
}
for (const [file, r] of Object.entries(STUBS)) {
  const map = JSON.stringify(r.hash || {});
  const js = `(function(){var m=${map},h=location.hash,t=m[h];location.replace(t?(t.charAt(0)==='#'?'${r.to}'+t:t):'${r.to}'${r.keepHash ? '+h' : ''});})();`;
  fs.writeFileSync(path.join(ROOT, file), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Moved · Stacked Alchemist</title>
<meta name="robots" content="noindex"><link rel="canonical" href="${SITE}${r.to}">
<meta http-equiv="refresh" content="0; url=${r.to}">
<script>${js}</script>
</head><body><p>This page moved to <a href="${r.to}">${SITE}${r.to}</a>.</p>${stubLinks(r)}</body></html>
`);
  console.log('stub', file, '->', r.to);
}

// ---------- sitemap and robots ----------
const urls = built.filter((b) => !b.noindex).map((b) => b.route).concat(['/intake.html']);
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls.sort().map((u) => `  <url><loc>${SITE}${u}</loc></url>`).join('\n') + '\n</urlset>\n');
fs.writeFileSync(path.join(ROOT, 'robots.txt'), `User-agent: *\nDisallow: /sanctum.html\nDisallow: /sent/\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log('sitemap', urls.length, 'urls; notice.js sha256', crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, 'assets/js/notice.js'))).digest('hex').slice(0, 12));
