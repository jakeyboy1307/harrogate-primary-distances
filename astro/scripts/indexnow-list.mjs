// Runs after every build (npm run build): writes dist/indexnow-urls.json, the list the Worker's daily job
// (worker/indexnow.js) compares with what it last sent to IndexNow, so only new and changed pages get sent.
// Each address gets a version: its sitemap lastmod where it has one (school, area, town and holiday pages), or
// else a short hash of the page's words, so an undated page (about, how places work...) counts as changed only when
// its text does, not when a build renames a stylesheet.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const DIST = new URL('../dist/', import.meta.url).pathname;
const SITE = 'https://yorkshireschoolchecker.co.uk';

// the key is the name of the key file in public/ (a 32-character hex name, holding the same text)
const key = readdirSync(new URL('../public/', import.meta.url)).find((f) => /^[0-9a-f]{32}\.txt$/.test(f))?.slice(0, 32);
if (!key) throw new Error('indexnow-list: no IndexNow key file (32 hex characters, .txt) in public/');

const urls = {};
for (const f of readdirSync(DIST).filter((f) => /^sitemap-.+\.xml$/.test(f))) {
  for (const [, body] of readFileSync(DIST + f, 'utf8').matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = body.match(/<loc>([^<]+)<\/loc>/)[1];
    const lastmod = body.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];
    if (lastmod) { urls[loc] = lastmod; continue; }
    const html = readFileSync(DIST + loc.slice(SITE.length + 1) + 'index.html', 'utf8');
    const words = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
    urls[loc] = 'h' + createHash('sha1').update(words).digest('hex').slice(0, 12);
  }
}
writeFileSync(DIST + 'indexnow-urls.json', JSON.stringify({ key, urls }));
console.log(`indexnow-list: ${Object.keys(urls).length} addresses written to dist/indexnow-urls.json`);
