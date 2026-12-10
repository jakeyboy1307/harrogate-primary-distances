// Checks the built site (dist/) the way a search engine reads it, for PLAYBOOK.md points 9, 10 and 13:
//  - every page's canonical is its own address, and every sitemap address is a page with that canonical
//  - every internal link goes straight to a page (no redirect for a missing slash, no 404)
//  - how many clicks each page is from the home page, and how many pages link to it
//  - which pages say noindex
// Run after a build: node scripts/audit-links.mjs   (add --list to print every problem, not just the first few)
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname;
const SITE = 'https://yorkshireschoolchecker.co.uk';
const LIST = process.argv.includes('--list');

// every built page, by its address: dist/foo/index.html is /foo/
const pages = new Map();
const ROOT = DIST.replace(/\/$/, '');
(function walk(dir) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (f === 'index.html') { const rel = relative(ROOT, dir).split('\\').join('/'); pages.set(rel ? `/${rel}/` : '/', p); }
  }
})(ROOT);
const files = new Set();
(function walk(dir) { for (const f of readdirSync(dir)) { const p = join(dir, f); statSync(p).isDirectory() ? walk(p) : files.add('/' + relative(DIST, p)); } })(ROOT);

const problems = { canonical: [], noCanonical: [], noindex: [], slashless: [], broken: [], absoluteOwnHost: [] };
const links = new Map();   // page -> Set of pages it links to
const inbound = new Map(); // page -> Set of pages linking in

for (const [path, file] of pages) {
  const html = readFileSync(file, 'utf8');
  const canon = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  const noindex = /<meta name="robots" content="[^"]*noindex/.test(html);
  if (noindex) problems.noindex.push(path);
  else if (!canon) problems.noCanonical.push(path);
  else if (canon !== SITE + path) problems.canonical.push(`${path} -> ${canon}`);

  const out = new Set();
  // links in <script> and <template> aren't links a crawler follows from the HTML: leave them out
  const body = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<template[\s\S]*?<\/template>/g, '');
  for (const [, href] of body.matchAll(/<a\b[^>]*?\shref="([^"]*)"/g)) {
    if (/^(mailto:|tel:|javascript:|#)/.test(href) || href === '') continue;
    let u;
    try { u = new URL(href.replace(/&amp;/g, '&'), SITE + path); } catch { continue; }
    if (u.origin !== SITE) continue;
    if (href.startsWith(SITE)) problems.absoluteOwnHost.push(`${path} : ${href}`);
    const p = decodeURIComponent(u.pathname);
    if (p.startsWith('/api/') || p.startsWith('/admin')) continue;
    if (pages.has(p)) out.add(p);
    else if (pages.has(p + '/')) { problems.slashless.push(`${path} : ${href}`); out.add(p + '/'); }
    else if (files.has(p)) continue;               // a file: a PDF, a picture, a calendar file
    else problems.broken.push(`${path} : ${href}`);
  }
  out.delete(path);
  links.set(path, out);
  for (const t of out) (inbound.get(t) ?? inbound.set(t, new Set()).get(t)).add(path);
}

// sitemaps: every address listed must be a page whose canonical is that address
const sitemapUrls = new Set();
for (const f of [...files].filter((f) => /^\/sitemap-.*\.xml$/.test(f))) {
  for (const [, loc] of readFileSync(join(DIST, f), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)) sitemapUrls.add(loc);
}
const sitemapProblems = [];
for (const loc of sitemapUrls) {
  const p = loc.slice(SITE.length);
  if (!pages.has(p)) sitemapProblems.push(`${loc} (no such page)`);
  else if (problems.noindex.includes(p)) sitemapProblems.push(`${loc} (says noindex)`);
}
const notInSitemap = [...pages.keys()].filter((p) => !sitemapUrls.has(SITE + p) && !problems.noindex.includes(p));

// clicks from the home page
const depth = new Map([['/', 0]]);
let frontier = ['/'];
while (frontier.length) {
  const next = [];
  for (const p of frontier) for (const t of links.get(p) ?? []) if (!depth.has(t)) { depth.set(t, depth.get(p) + 1); next.push(t); }
  frontier = next;
}
const indexable = [...pages.keys()].filter((p) => !problems.noindex.includes(p));
const byDepth = {};
for (const p of indexable) { const d = depth.get(p) ?? 'unreachable'; byDepth[d] = (byDepth[d] ?? 0) + 1; }
const deep = indexable.filter((p) => !depth.has(p) || depth.get(p) > 3);
const fewIn = indexable.filter((p) => p !== '/' && (inbound.get(p)?.size ?? 0) < 2);

const show = (title, arr) => {
  console.log(`\n${title}: ${arr.length}`);
  for (const x of LIST ? arr : arr.slice(0, 8)) console.log('  ' + x);
  if (!LIST && arr.length > 8) console.log(`  … and ${arr.length - 8} more (--list for all)`);
};
console.log(`${pages.size} pages built, ${sitemapUrls.size} addresses in the sitemaps`);
show('Canonical is not the page\'s own address', problems.canonical);
show('No canonical and no noindex', problems.noCanonical);
show('Says noindex (check each is meant)', problems.noindex);
show('Sitemap address that is not an indexable page', sitemapProblems);
show('Indexable page missing from the sitemaps', notInSitemap);
show('Link without the trailing slash (goes through a redirect)', [...new Set(problems.slashless)]);
show('Link to a page that does not exist', [...new Set(problems.broken)]);
show('Link written with the full https://yorkshireschoolchecker.co.uk address', [...new Set(problems.absoluteOwnHost)]);
console.log('\nClicks from the home page:', byDepth);
show('More than 3 clicks from home, or not reachable', deep.map((p) => `${p} (${depth.get(p) ?? 'unreachable'})`));
show('Fewer than 2 pages linking in', fewIn.map((p) => `${p} (${inbound.get(p)?.size ?? 0})`));
