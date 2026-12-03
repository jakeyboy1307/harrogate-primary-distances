// Strategy reports for parents (the form on /plan/): saved to the reports table, emailed with the PDF attached
// through Resend (resend.com: the RESEND_API_KEY secret and the REPORTS_FROM var), and the two reminders sent by
// the daily cron in index.js. Without the key the report still downloads straight away; it just isn't emailed.
//   GET  /api/report/status       { on }: whether the form is shown. REPORTS_ON must be "yes" in wrangler.jsonc
//   POST /api/report               { email, reminders, mode, district, area, schools } -> { ok, token, emailed }
//   GET  /api/report/<token>.pdf   the report again, as a PDF
//   GET  /api/report/stop?t=<token>  a page to stop the reminders or delete everything we hold
//   POST /api/report/stop?t=<token>  stop the reminders (also the one-click unsubscribe from Gmail and others)
//   POST /api/report/delete?t=<token>  delete every report for that email address
// What's kept: the email address, the outward half of the postcode (HG2), the council, the schools and distances
// the report was made from, and whether reminders were asked for. Everything is deleted on 1 August 2027.

import { buildReport, cleanInput, reminderEmail, reportEmail, ReportInputError, SITE } from './report.js';
import { reportPdf } from './pdf.js';
import { council as councilFor } from '../src/lib/engine.ts';

const FROM = 'Yorkshire School Checker <reports@mail.yorkshireschoolchecker.co.uk>';   // REPORTS_FROM overrides it
const DELETE_FROM = '2027-08-01';                      // the day everything is deleted
const REMIND = { close: ['2027-01-08', '2027-01-14'], offer: ['2027-04-16', '2027-04-20'] };   // first and last day each can go
const PER_DAY = 90;                                    // Resend's free plan sends 100 emails a day: keep a few spare
const TABLE = `CREATE TABLE IF NOT EXISTS reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT, token TEXT NOT NULL UNIQUE, email TEXT NOT NULL,
  reminders INTEGER NOT NULL DEFAULT 0, area TEXT, council TEXT, input TEXT NOT NULL, schools INTEGER NOT NULL DEFAULT 0,
  emailed INTEGER NOT NULL DEFAULT 0, sent_close TEXT, sent_offer TEXT, stopped_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')))`;

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
// REPORTS_TODAY (YYYY-MM-DD) pretends it's another day, only for testing the reminders with wrangler dev
const today = (env) => (/^\d{4}-\d\d-\d\d$/.test(env?.REPORTS_TODAY ?? '') && env.ENVIRONMENT === 'local' ? env.REPORTS_TODAY : null) ?? new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London' }).format(new Date());
const token = () => [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');
const TOKEN_RE = /^[0-9a-f]{32}$/;
const on = (env) => env.REPORTS_ON === 'yes';
const linksFor = (site, t, reminders) => ({ pdf: `${site}/api/report/${t}.pdf`, stop: `${site}/api/report/stop?t=${t}`, reminders });
const b64 = (bytes) => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); return btoa(s); };
let tableReady = false;
export async function ensureTable(env) { if (!tableReady) { await env.DB.prepare(TABLE).run(); tableReady = true; } }

export async function reportsApi(request, env, pathname) {
  const url = new URL(request.url), site = env.SITE_URL || url.origin;
  if (pathname === '/api/report/status') return json({ on: on(env) });
  if (!env.DB) return json({ error: 'The report service isn’t set up.' }, 503);
  await ensureTable(env);

  if (pathname === '/api/report' && request.method === 'POST') {
    if (request.headers.get('Origin') !== url.origin) return json({ error: 'origin' }, 403);
    if (!on(env)) return json({ error: 'Reports aren’t switched on yet.' }, 503);
    let b;
    try { b = await request.json(); } catch { return json({ error: 'That request wasn’t valid.' }, 400); }
    if (b.website) return json({ ok: true, token: null, emailed: true });   // the hidden field: a bot
    let input;
    try { input = cleanInput(b); } catch (e) { if (e instanceof ReportInputError) return json({ error: e.message }, 400); throw e; }
    const day = today(env);
    if (day >= DELETE_FROM) return json({ error: 'Reports for 2027 have closed.' }, 410);
    const counts = await env.DB.prepare(`SELECT
        (SELECT count(*) FROM reports WHERE created_at >= datetime('now', '-1 day')) AS day,
        (SELECT count(*) FROM reports WHERE email = ?1 COLLATE NOCASE AND created_at >= datetime('now', '-1 day')) AS mine`).bind(input.email).first();
    if (counts.mine >= 5) return json({ error: 'We’ve sent a few reports to that address today. Try again tomorrow.' }, 429);
    if (counts.day >= PER_DAY) return json({ error: 'We’re very busy today. Please try again tomorrow.' }, 429);

    const report = await buildReport(env, input);
    if (!report.listed.length) return json({ error: 'We couldn’t find the schools on your list. Refresh the page and try again.' }, 400);
    const t = token();
    await env.DB.prepare('INSERT INTO reports (token, email, reminders, area, council, input, schools) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .bind(t, input.email, input.reminders ? 1 : 0, input.area, report.council.name, JSON.stringify(input), report.listed.length).run();
    // a newer report with reminders turned off stops them for the address too
    if (!input.reminders) await env.DB.prepare('UPDATE reports SET reminders = 0 WHERE email = ? COLLATE NOCASE').bind(input.email).run();
    await env.DB.prepare(`INSERT INTO daily_counts (day, kind, key, n) VALUES (?, 'report', 'requested', 1) ON CONFLICT (day, kind, key) DO UPDATE SET n = n + 1`).bind(day).run().catch(() => {});

    let emailed = false;
    try {
      const pdf = await reportPdf(report);
      const links = linksFor(site, t, input.reminders);
      const m = reportEmail(report, links);
      if (env.RESEND_API_KEY) {
        await send(env, { to: input.email, ...m, stop: links.stop,
          attachments: [{ content: b64(pdf), filename: 'school-strategy-report.pdf', content_type: 'application/pdf' }] });
        emailed = true;
      }
      await env.DB.prepare('UPDATE reports SET emailed = 1 WHERE token = ?').bind(t).run();
    } catch (e) {
      console.error('report email failed', e?.code ?? '', e);
    }
    // saved either way: the page offers the PDF straight away, so nothing is lost if the email didn't go
    return json({ ok: true, token: t, emailed });
  }

  const pdfMatch = pathname.match(/^\/api\/report\/([0-9a-f]{32})\.pdf$/);
  if (pdfMatch && request.method === 'GET') {
    const row = await env.DB.prepare('SELECT input, created_at FROM reports WHERE token = ?').bind(pdfMatch[1]).first();
    if (!row) return page('Report not found', '<p>This report has been deleted, or the link isn’t complete. You can make a new one from your plan.</p>', site, 404);
    const report = await buildReport(env, JSON.parse(row.input));
    report.created = row.created_at.slice(0, 10);
    // ?view opens it in the browser (the admin's View report); otherwise it downloads
    const how = url.searchParams.has('view') ? 'inline' : 'attachment';
    return new Response(await reportPdf(report), { headers: {
      'Content-Type': 'application/pdf', 'Content-Disposition': `${how}; filename="school-strategy-report.pdf"`,
      'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex',
    } });
  }

  const t = url.searchParams.get('t') ?? '';
  if ((pathname === '/api/report/stop' || pathname === '/api/report/delete') && TOKEN_RE.test(t)) {
    const row = await env.DB.prepare('SELECT email FROM reports WHERE token = ?').bind(t).first();
    if (!row) return page('Nothing to stop', '<p>We don’t hold anything for this link any more: it has been deleted.</p>', site);
    if (request.method === 'POST' && pathname === '/api/report/delete') {
      await env.DB.prepare('DELETE FROM reports WHERE email = ? COLLATE NOCASE').bind(row.email).run();
      return page('Deleted', `<p>Everything we held for ${esc(mask(row.email))} has been deleted, including your reports. We won’t email you again.</p>`, site);
    }
    if (request.method === 'POST') {
      await env.DB.prepare(`UPDATE reports SET reminders = 0, stopped_at = coalesce(stopped_at, datetime('now')) WHERE email = ? COLLATE NOCASE`).bind(row.email).run();
      return page('Reminders stopped', `<p>We won’t email ${esc(mask(row.email))} again. Your report still works from the link in your email until we delete it on 1 August 2027.</p>
        <form method="post" action="/api/report/delete?t=${t}"><button class="btn">Delete my details now</button></form>`, site);
    }
    if (request.method === 'GET') {
      return page('Your emails from us', `<p>We hold your email address (${esc(mask(row.email))}) and the schools your report was made from, and delete them on 1 August 2027.</p>
        <form method="post" action="/api/report/stop?t=${t}"><button class="btn btn-dark">Stop the reminders</button></form>
        <form method="post" action="/api/report/delete?t=${t}"><button class="btn">Delete my details now</button></form>`, site);
    }
  }
  return json({ error: 'not found' }, 404);
}

// The daily cron: the reminder for the week before forms close, the one on offer day, and the deletion after
// appeals. Each reminder goes once per address, to people who asked for it and haven't stopped it.
export async function reportsCron(env) {
  if (!env.DB) return;
  await ensureTable(env);
  const day = today(env);
  if (day >= DELETE_FROM) { await env.DB.prepare('DELETE FROM reports').run(); return; }
  if (!on(env) || !env.RESEND_API_KEY) return;
  for (const which of ['close', 'offer']) {
    const [first, last] = REMIND[which];
    if (day < first || day > last) continue;
    const col = which === 'close' ? 'sent_close' : 'sent_offer';
    // the newest report for each address that wants reminders and hasn't had this one
    const { results } = await env.DB.prepare(`SELECT r.email, r.token, r.input FROM reports r
        WHERE r.reminders = 1 AND r.${col} IS NULL AND r.id = (SELECT max(id) FROM reports x WHERE x.email = r.email COLLATE NOCASE)
        LIMIT 90`).all();
    for (const r of results) {
      const input = JSON.parse(r.input);
      const links = linksFor(env.SITE_URL || SITE, r.token, true);
      const m = reminderEmail(which, links, councilFor(input.district ?? input.schools[0]?.council));
      try {
        await send(env, { to: r.email, ...m, stop: links.stop });
        await env.DB.prepare(`UPDATE reports SET ${col} = datetime('now') WHERE email = ? COLLATE NOCASE`).bind(r.email).run();
      } catch (e) {
        console.error('reminder failed', e?.code ?? '', e);
        if (e?.status === 429) break;   // Resend's daily quota (or its rate limit): the rest go tomorrow
      }
    }
  }
}

// One email through Resend's API (resend.com/docs/api-reference/emails/send-email). Throws with .status on failure:
// 401/403 a wrong key or a domain that isn't verified yet, 429 over the daily quota or the rate limit.
async function send(env, { to, subject, html, text, stop, attachments }) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json', 'User-Agent': 'yorkshire-school-checker/1.0' },
    body: JSON.stringify({ from: env.REPORTS_FROM || FROM, to: [to], subject, html, text, attachments,
      headers: { 'List-Unsubscribe': `<${stop}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw Object.assign(new Error(`Resend ${res.status}: ${body.name ?? ''} ${body.message ?? ''}`.trim()), { status: res.status });
  }
}

// ---------- the admin's list (/admin/parents/) ----------
export async function reportsAdmin(request, env, parts) {
  await ensureTable(env);
  if (request.method === 'DELETE' && /^\d+$/.test(parts[0] ?? '')) {
    const row = await env.DB.prepare('SELECT email FROM reports WHERE id = ?').bind(+parts[0]).first();
    if (row) await env.DB.prepare('DELETE FROM reports WHERE email = ? COLLATE NOCASE').bind(row.email).run();
    return { body: { ok: true } };
  }
  if (request.method !== 'GET') return { status: 405, body: { error: 'Not allowed' } };
  const { results } = await env.DB.prepare(`SELECT id, token, email, reminders, area, council, schools, emailed, sent_close, sent_offer, stopped_at, created_at
      FROM reports ORDER BY id DESC LIMIT 5000`).all();
  return { body: results.map((r) => ({ id: r.id, token: r.token, email: r.email, reminders: !!r.reminders, area: r.area, council: r.council, schools: r.schools,
    emailed: !!r.emailed, sentClose: r.sent_close, sentOffer: r.sent_offer, stopped: r.stopped_at, created: r.created_at })) };
}

// ---------- small pages for the stop and delete links ----------
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const mask = (e) => e.replace(/^(.)(.*)(@.*)$/, (_, a, b, d) => a + '•'.repeat(Math.min(6, b.length)) + d);
function page(title, body, site, status = 200) {
  return new Response(`<!doctype html><html lang="en-GB"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>${esc(title)} · Yorkshire School Checker</title>
<style>body{font:17px/1.55 system-ui,-apple-system,'Segoe UI',sans-serif;color:#14182B;background:#F3F5FE;margin:0}
main{max-width:520px;margin:12vh auto;padding:32px;background:#fff;border-radius:18px}h1{font:700 30px/1.15 Georgia,serif;margin:0 0 12px}
form{margin:14px 0 0}.btn{font:600 16px system-ui,sans-serif;padding:12px 20px;border-radius:12px;border:1.5px solid #C9D0EC;background:#fff;color:#14182B;cursor:pointer}
.btn-dark{background:#14182B;border-color:#14182B;color:#fff}a{color:#2747D8}</style>
<main><h1>${esc(title)}</h1>${body}<p style="margin-top:24px"><a href="${esc(site)}/">Back to the school checker</a></p></main></html>`,
  { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
}
