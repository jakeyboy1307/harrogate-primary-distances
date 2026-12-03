// The site owner's own internet connections, so their visits stay out of the admin counts (migrations/0003).
// A browser that has opened /admin is already skipped (lib/track.ts); this also covers the owner's phone,
// private windows and any other device on the same connection. The address is only compared, never stored,
// for anyone else.

const TABLE = `CREATE TABLE IF NOT EXISTS own_networks (net TEXT PRIMARY KEY, label TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')))`;

// The connection a request came from: an IPv4 address as it is, an IPv6 address cut to its /64, which every
// device on one home connection shares (the rest changes every day or so). null if there isn't one.
export function network(request) {
  const ip = (request.headers.get('CF-Connecting-IP') ?? '').trim().toLowerCase();
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(ip)) return ip;
  const mapped = ip.match(/^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/);
  if (mapped) return mapped[1];
  if (!/^[0-9a-f:]+$/.test(ip) || !ip.includes(':')) return null;
  const [head, tail] = ip.split('::');
  const h = head ? head.split(':') : [], t = tail ? tail.split(':') : [];
  const groups = tail === undefined ? h : [...h, ...Array(Math.max(0, 8 - h.length - t.length)).fill('0'), ...t];
  if (groups.length !== 8) return null;
  return `${groups.slice(0, 4).map((g) => parseInt(g || '0', 16).toString(16)).join(':')}::/64`;
}

// The list, kept for a minute in each Worker instance so counting a visit rarely waits on the database
let cache = { at: 0, nets: new Set() };
export async function ownNetworks(env, fresh = false) {
  if (!fresh && Date.now() - cache.at < 60e3) return cache.nets;
  try {
    const { results } = await env.DB.prepare('SELECT net FROM own_networks').all();
    cache = { at: Date.now(), nets: new Set(results.map((r) => r.net)) };
  } catch {
    cache = { at: Date.now(), nets: new Set() };   // the table isn't there yet: nothing to skip
  }
  return cache.nets;
}

// GET  /api/admin/networks                         { current, counted, list: [{ net, label, created }] }
// POST /api/admin/networks { add: true, label }    stop counting the connection this request came from
// POST /api/admin/networks { remove: net }         count that connection again
export async function networksApi(request, env) {
  await env.DB.prepare(TABLE).run();
  const current = network(request);
  if (request.method === 'POST') {
    const b = await request.json();
    if (b.add) {
      if (!current) return { status: 400, body: { error: 'Couldn’t tell which connection you’re on.' } };
      const label = String(b.label ?? '').trim().slice(0, 60) || null;
      await env.DB.prepare('INSERT INTO own_networks (net, label) VALUES (?, ?) ON CONFLICT (net) DO UPDATE SET label = coalesce(excluded.label, label)').bind(current, label).run();
    } else if (typeof b.remove === 'string') {
      await env.DB.prepare('DELETE FROM own_networks WHERE net = ?').bind(b.remove).run();
    } else return { status: 400, body: { error: 'That request wasn’t valid.' } };
  } else if (request.method !== 'GET') return { status: 405, body: { error: 'Not allowed' } };
  const { results } = await env.DB.prepare('SELECT net, label, created_at FROM own_networks ORDER BY created_at').all();
  await ownNetworks(env, true);
  return { body: { current, counted: !results.some((r) => r.net === current), list: results.map((r) => ({ net: r.net, label: r.label, created: r.created_at })) } };
}
