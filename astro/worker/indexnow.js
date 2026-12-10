// IndexNow (PLAYBOOK.md point 4): tells Bing, Yandex, Seznam, Naver and the AI assistants that search through Bing
// when pages are added, changed or removed, so they re-read them within a day instead of waiting to find out.
// Google doesn't take part; it has the sitemaps.
//
// Runs from the daily cron in index.js. The build writes dist/indexnow-urls.json (scripts/indexnow-list.mjs): every
// address in the sitemaps with a version (its lastmod, or a hash of its words). The job compares that with what it
// last sent, kept as one row in the indexnow table, and sends only the difference: new addresses, changed ones, and
// ones that have gone (the engines then find the 404). The first run sends every page. Nothing is recorded as sent
// unless IndexNow accepted it, so a failed day is simply retried the next day.
//
// The key is public by design: public/<key>.txt proves the site sent the list. To change it, rename that file
// (32 hex characters, the file holding the same text) and rebuild.

const SITE = 'https://yorkshireschoolchecker.co.uk';
const ENDPOINT = 'https://api.indexnow.org/indexnow';   // shared: one call reaches every IndexNow engine
const BATCH = 10000;                                    // the most URLs IndexNow takes in one call
const TABLE = `CREATE TABLE IF NOT EXISTS indexnow (
  id INTEGER PRIMARY KEY CHECK (id = 1), sent TEXT NOT NULL, count INTEGER NOT NULL DEFAULT 0, last_status INTEGER,
  sent_at TEXT NOT NULL DEFAULT (datetime('now')))`;

export async function indexNowCron(env) {
  // live site only: preview builds must not tell search engines about the live addresses. INDEXNOW_ENDPOINT points a
  // local test (wrangler dev with ENVIRONMENT "local") at a fake receiver instead of the real one.
  const local = env.ENVIRONMENT === 'local' && env.INDEXNOW_ENDPOINT;
  if (env.ENVIRONMENT !== 'production' && !local) return { skipped: env.ENVIRONMENT };
  const res = await env.ASSETS.fetch(new Request(`${SITE}/indexnow-urls.json`));
  if (!res.ok) throw new Error(`indexnow-urls.json: ${res.status}`);
  const { key, urls } = await res.json();

  await env.DB.prepare(TABLE).run();
  const row = await env.DB.prepare('SELECT sent FROM indexnow WHERE id = 1').first();
  const sent = row ? JSON.parse(row.sent) : {};
  const changed = Object.keys(urls).filter((u) => sent[u] !== urls[u]);
  const gone = Object.keys(sent).filter((u) => !(u in urls));
  const list = [...changed, ...gone];
  if (!list.length) return { sent: 0 };

  let status = 0;
  for (let i = 0; i < list.length; i += BATCH) {
    const r = await fetch(local ? env.INDEXNOW_ENDPOINT : ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: new URL(SITE).host, key, keyLocation: `${SITE}/${key}.txt`, urlList: list.slice(i, i + BATCH) }),
    });
    status = r.status;
    // 200 accepted; 202 accepted while the key file is checked (the first time). Anything else: try again tomorrow.
    if (status !== 200 && status !== 202) {
      console.error('indexnow', status, (await r.text()).slice(0, 300));
      await env.DB.prepare('UPDATE indexnow SET last_status = ? WHERE id = 1').bind(status).run();
      return { sent: 0, status };
    }
  }
  await env.DB.prepare(`INSERT INTO indexnow (id, sent, count, last_status, sent_at) VALUES (1, ?1, ?2, ?3, datetime('now'))
    ON CONFLICT (id) DO UPDATE SET sent = ?1, count = ?2, last_status = ?3, sent_at = datetime('now')`)
    .bind(JSON.stringify(urls), list.length, status).run();
  console.log(`indexnow: sent ${list.length} (${changed.length} new or changed, ${gone.length} gone), status ${status}`);
  return { sent: list.length, changed: changed.length, gone: gone.length, status };
}
