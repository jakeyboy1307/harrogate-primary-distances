// The school strategy report: a parent's list of schools, worked out with the same rules as the site
// (src/lib/engine.ts), as an email and a PDF (worker/pdf.js). The browser sends only school IDs, distances and
// whether the home is in each catchment; every word of the report is written here from the site's own data, so
// the form can't be used to send anyone a message of someone else's choosing.

import {
  COUNCILS, council as councilFor, chipText, headlineAnswer, ofsted, scoreAll, whoGotIn, yearVerdict, youText, fmt, NUM,
} from '../src/lib/engine.ts';
import { day as longDay, holidayPage, holidaysFor } from '../src/lib/holidays.ts';
import SLUGS from '../src/lib/slugs.json';

export const SITE = 'https://yorkshireschoolchecker.co.uk';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MODE_RE = /^(trend|latest|20\d\d)$/;
const OUTWARD_RE = /^[A-Z]{1,2}\d[A-Z\d]?$/;
export const CLOSE_DAY = 'Friday 15 January 2027';
export const OFFER_DAY = 'Friday 16 April 2027';
const CLOSE_ISO = '2027-01-15', OFFER_ISO = '2027-04-16';
const WALK_M_PER_MIN = 75;   // a small child's walking pace, about 2.8 mph

class Bad extends Error {}
export { Bad as ReportInputError };

// Check what the browser sent. Throws Bad with a message the form can show.
export function cleanInput(b) {
  const email = String(b?.email ?? '').trim().slice(0, 200);
  if (!EMAIL_RE.test(email)) throw new Bad('Check your email address.');
  if (b.agree !== true) throw new Bad('Tick the box to agree to the privacy policy.');
  const mode = MODE_RE.test(String(b.mode)) ? String(b.mode) : 'trend';
  const district = typeof b.district === 'string' && COUNCILS[b.district] ? b.district : null;
  const area = typeof b.area === 'string' && OUTWARD_RE.test(b.area.toUpperCase()) ? b.area.toUpperCase() : null;
  const num = (v, max) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= max ? Math.round(v) : null);
  const schools = (Array.isArray(b.schools) ? b.schools : []).slice(0, 10).map((s) => ({
    urn: Number.isInteger(s?.urn) ? s.urn : null,
    council: typeof s?.council === 'string' && COUNCILS[s.council] ? s.council : null,
    rank: Number.isInteger(s?.rank) && s.rank >= 0 && s.rank <= 5 ? s.rank : null,
    straight: num(s?.straight, 100000),
    walk: num(s?.walk, 100000),
    walkErr: !!s?.walkErr,
    inC: s?.inC === true ? true : s?.inC === false ? false : null,
  })).filter((s) => s.urn && s.council && s.rank != null && s.straight != null);
  if (!schools.some((s) => s.rank > 0)) throw new Bad('Add at least one school to your list first.');
  return { email, reminders: !!b.reminders, mode, district, area, schools };
}

// ---------- the site's school data, from the built files (public/data/) ----------
const files = new Map();
function dataFile(env, file) {
  if (!files.has(file)) {
    files.set(file, env.ASSETS.fetch(new Request(`https://assets.local/data/${file}`))
      .then((r) => { if (!r.ok) throw new Error(`data ${file} ${r.status}`); return r.json(); })
      .catch((e) => { files.delete(file); throw e; }));
  }
  return files.get(file);
}
async function schoolsOf(env, councilName) {
  const areas = await dataFile(env, 'areas.json');
  const entry = areas.find((a) => a.name === councilName);
  return entry ? (await dataFile(env, entry.file)).schools : [];
}

const SAFE = new Set(['in', 'all']);
const shortName = (n) => n.replace(/,.*$/, '');

// The report itself: everything the email and the PDF show
export async function buildReport(env, input) {
  const raws = new Map();
  for (const name of new Set(input.schools.map((s) => s.council))) for (const r of await schoolsOf(env, name)) raws.set(r.urn, r);
  const picked = input.schools.filter((s) => raws.has(s.urn));
  const list = picked.map((p, id) => ({ ...raws.get(p.urn), id, inC: p.inC, straight: p.straight, walk: p.walk, walkErr: p.walkErr, result: null }));
  scoreAll(list, input.mode);

  const entries = list.map((s, i) => {
    const r = s.result, of = s.of ? ofsted(s.of) : null;
    const how = s.method === 'walking' ? (s.walk != null ? 'walking' : 'in a straight line (the walking route wasn’t available)')
      : s.method === 'straight_line' ? 'in a straight line' : '';
    return {
      rank: picked[i].rank, urn: s.urn, name: shortName(s.name), place: s.place, type: s.type, own: s.own,
      v: r.v, chip: chipText(r, input.mode), headline: headlineAnswer(s, input.mode),
      // the longer explanation, only when it says more than the headline (a close call, a near miss, a caution)
      // (across the years, its first sentence says what the headline says, so only what follows)
      label: r.label.includes('. ') ? (input.mode === 'trend' ? r.label.split('. ').slice(1).join('. ') : r.label).replace(/\.?$/, '.')
        : !SAFE.has(r.v) ? r.label.replace(/\.?$/, '.') : null,
      dist: s.used != null ? `${fmt(s.used)} away${how ? `, ${how}` : ''}` : null, inC: s.inC,
      years: s.d.slice(0, 4).map((y) => { const yv = yearVerdict(y, s.used, s.inC); return { y: y.y, who: whoGotIn(y), you: youText(yv), v: yv.v }; }),
      ofsted: of && of.tone !== 'na' ? `${of.head}${of.sub ? ` (${of.sub.charAt(0).toLowerCase()}${of.sub.slice(1)})` : ''}` : of ? of.head : null,
      web: s.web ?? null, tel: s.tel ?? null, email: s.email ?? null, addr: s.addr ?? s.postcode ?? null,
      ofstedLink: s.of?.link ?? null, page: SLUGS[s.urn] ? `${SITE}/schools/${SLUGS[s.urn]}/` : null,
      typeText: s.type, rules: s.own ? 'Sets its own admission rules' : 'The council’s admission rules',
      walkMins: s.walk != null && !s.walkErr ? Math.max(1, Math.round(s.walk / WALK_M_PER_MIN)) : null,
      demand: demandOf(s), cutoff: cutoffOf(s),
    };
  });
  const listed = entries.filter((e) => e.rank > 0).sort((a, b) => a.rank - b.rank);
  const alternatives = entries.filter((e) => e.rank === 0 && SAFE.has(e.v)).slice(0, 3);
  const key = input.district ?? list[0]?.council ?? 'North Yorkshire', c = councilFor(key);
  // the council's own term dates for the year the child starts, and the site's page of them
  const hol = holidaysFor(key), startYear = hol?.years.find((y) => y.label === '2027 to 2028');
  const term = hol ? { start: startYear ? longDay(startYear.autumn[0]) : null, page: `${SITE}/${holidayPage(hol)}`, name: hol.name } : null;
  const safe = listed.some((e) => SAFE.has(e.v));

  const checks = [];
  checks.push(safe
    ? { good: true, text: 'You have a safe bet in your list, so you’re not relying on a close call.' }
    : { good: false, text: `There’s no safe bet in your list yet. Adding one means you’re not relying on a close call${alternatives.length ? `. ${alternatives.map((a) => a.name).join(', ')} ${alternatives.length === 1 ? 'is' : 'are'} near you and would have had room for you` : ''}.` });
  const own = listed.filter((x) => x.own).map((x) => x.name);
  if (own.length) checks.push({ good: false, text: own.length === 1
    ? `${own[0]} sets its own admission rules. Read its admissions policy, and check whether it wants its own form as well as the council’s.`
    : `${own.slice(0, -1).join(', ')} and ${own[own.length - 1]} set their own admission rules. Read each one’s admissions policy, and check whether they want their own form as well as the council’s.` });
  const unlikely = listed.filter((e) => e.v === 'out');
  if (unlikely.length) checks.push({ good: null, text: `${unlikely.map((e) => e.name).join(' and ')} ${unlikely.length === 1 ? 'looks' : 'look'} unlikely. It’s fine to keep ${unlikely.length === 1 ? 'it' : 'them'}, as long as you’d be happy with a school lower down.` });
  if (listed.length < c.prefs) checks.push({ good: null, text: `You’ve named ${NUM[listed.length]} of the ${NUM[c.prefs]} schools ${c.name} lets you put down. Using every choice never lowers your chance at your first one.` });

  return {
    created: new Date().toISOString().slice(0, 10), area: input.area, mode: input.mode,
    council: { name: c.name, apply: c.apply, catchMap: c.catchMap ?? null, policy: c.policy, prefs: c.prefs, noCatch: c.noCatch ?? null },
    term, closeIso: CLOSE_ISO, offerIso: OFFER_ISO, planUrl: `${SITE}/plan/`,
    listed, alternatives, safe, checks,
    steps: [
      ['Visit before you decide', 'Book a look round at each school on your list. The questions below are a good start.'],
      ['Put them in the order you’d really like', `${c.name} looks at every choice equally, then offers the highest one on your list that has room. Ranking a school first doesn’t lose you a place anywhere else.`],
      ['Apply by ' + CLOSE_DAY, `Apply online with ${c.name}. Late applications are only looked at after everyone who applied on time.`, c.apply],
      ['Check for extra forms', 'Faith schools and some academies ask for their own form as well as the council’s. Their admissions policy says.'],
      ['Offer day, ' + OFFER_DAY, `${c.name} emails you the school with a place for your child. Accept it by the date they give, even if you’re hoping for another school.`],
    ],
    missOut: [
      'Accept the place you’re offered anyway. It doesn’t affect waiting lists or an appeal.',
      'Ask the council to put your child on the waiting list for schools higher on your list. Waiting lists are kept in the order of the admission rules, not by who joined first, and places often come up over the summer.',
      'You can appeal for any school that turned you down. Reception classes are limited to 30 children per teacher by law, so appeals for Reception are hard to win; the council’s letter explains how to appeal.',
    ],
    questions: [
      'How many children are in each Reception class, and who teaches them?',
      'How do children settle in during the first weeks?',
      'Is there breakfast club or after-school care, and does it have room?',
      'How do you support children who need a little extra help?',
      'How do you keep parents in touch with what their child is learning?',
      'What do children do outside: forest school, PE, play times?',
    ],
  };
}

// How many wanted the school in its latest year with figures: { y, a: applied, f: put it first, p: places }
function demandOf(s) {
  const x = s.d.find((r) => r.a != null && r.p != null);
  if (!x) return null;
  const ratio = x.a / x.p;
  return { y: x.y, a: x.a, f: x.f ?? null, p: x.p,
    text: `${x.a} ${x.a === 1 ? 'family' : 'families'} applied${x.f != null ? `, ${x.f} put it first,` : ''} for ${x.p} places in ${x.y}`,
    busy: ratio >= 3 ? 'very popular' : ratio >= 1.5 ? 'popular' : 'room to spare' };
}
// Your distance against how far the last place went, for the bar in the PDF: the newest year that gave a distance
function cutoffOf(s) {
  // only a year where that distance applied to this family: not one when only the catchment got in and they're outside it
  const x = s.d.find((r) => r.s === 'distance' && r.m != null && r.g !== 'sib' && r.g !== 'staff' && (r.g !== 'in' || s.inC === true));
  if (!x || s.used == null) return null;
  return { y: x.y, last: x.m, you: s.used, lastText: fmt(x.m), youText: fmt(s.used) };
}
export const daysUntil = (iso, from) => Math.round((Date.parse(iso + 'T12:00:00Z') - Date.parse(from + 'T12:00:00Z')) / 864e5);

// ---------- the email ----------
const h = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const TONE = { in: ['#DFF3E4', '#1D6B36'], all: ['#E3E9FD', '#2747D8'], edge: ['#FFF1C2', '#8A5300'], out: ['#FBE1DE', '#B02E23'], na: ['#ECEEF4', '#4A5170'] };
const pill = (e) => `<span style="display:inline-block;padding:3px 10px;border-radius:999px;background:${TONE[e.v][0]};color:${TONE[e.v][1]};font-weight:700;font-size:13px">${h(e.chip)}</span>`;

export function reportEmail(r, links) {
  const intro = r.safe ? 'Your plan looks good.' : 'Your plan has a few things to check.';
  const rows = r.listed.map((e) => `<tr><td style="padding:14px 0;border-top:1px solid #DCE4FA;vertical-align:top;width:34px;font:700 20px Georgia,serif;color:#2747D8">${e.rank}</td>
    <td style="padding:14px 0;border-top:1px solid #DCE4FA"><div style="font-weight:700;font-size:17px;color:#14182B">${h(e.name)}</div>
    <div style="margin:6px 0">${pill(e)}${e.dist ? ` <span style="color:#4A5170;font-size:14px">${h(e.dist)}</span>` : ''}</div>
    <div style="color:#3B4160;font-size:15px;line-height:1.5">${h(e.headline)}</div></td></tr>`).join('');
  const checks = r.checks.map((c) => `<li style="margin:0 0 8px">${h(c.text)}</li>`).join('');
  const html = `<!doctype html><html><body style="margin:0;background:#F3F5FE;font-family:-apple-system,'Segoe UI',Helvetica,Arial,sans-serif;color:#14182B">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F3F5FE"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fff;border-radius:16px;overflow:hidden">
<tr><td style="background:#14182B;color:#fff;padding:26px 28px"><div style="font-size:13px;letter-spacing:.04em;text-transform:uppercase;color:#C9D0EC">Yorkshire School Checker</div>
<div style="font:700 28px/1.2 Georgia,serif;margin-top:6px">Your school strategy report</div>
<div style="color:#C9D0EC;margin-top:6px;font-size:15px">Reception, September 2027${r.area ? ` · ${h(r.area)}` : ''}</div></td></tr>
<tr><td style="padding:24px 28px 8px"><p style="font-size:16px;line-height:1.55;margin:0 0 12px"><b>${h(intro)}</b> Your full report is attached as a PDF to keep: every school’s figures, what to do next, and what to ask on a visit.</p>
<p style="margin:0 0 18px"><a href="${h(links.pdf)}" style="display:inline-block;background:#2747D8;color:#fff;text-decoration:none;font-weight:700;padding:12px 20px;border-radius:12px">Download your report</a></p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table></td></tr>
<tr><td style="padding:8px 28px 8px"><h2 style="font:700 20px Georgia,serif;margin:16px 0 10px">Things to check</h2><ul style="padding-left:20px;margin:0;font-size:15px;line-height:1.5;color:#3B4160">${checks}</ul></td></tr>
<tr><td style="padding:8px 28px 24px"><h2 style="font:700 20px Georgia,serif;margin:16px 0 10px">Two dates</h2>
<p style="margin:0 0 6px;font-size:15px"><b>${CLOSE_DAY}:</b> forms close. <a href="${h(r.council.apply)}" style="color:#2747D8">Apply with ${h(r.council.name)}</a>.</p>
<p style="margin:0;font-size:15px"><b>${OFFER_DAY}:</b> offer day.</p></td></tr>
<tr><td style="padding:18px 28px;background:#F3F5FE;color:#4A5170;font-size:13px;line-height:1.5">${links.reminders
    ? `You asked for two reminders: one a week before forms close and one on offer day. <a href="${h(links.stop)}" style="color:#4A5170">Stop them, or delete your details</a>.`
    : `We won’t email you again. <a href="${h(links.stop)}" style="color:#4A5170">Delete your details</a> whenever you like.`}
 Your chances are worked out from what each council published about past years. They’re a guide, not a promise. We delete everything about you by 31 July 2027.</td></tr>
</table></td></tr></table></body></html>`;
  const text = [
    'Your school strategy report', `Reception, September 2027${r.area ? `, ${r.area}` : ''}`, '', intro,
    'Your full report is attached as a PDF. Download it again here:', links.pdf, '',
    ...r.listed.map((e) => `${e.rank}. ${e.name}: ${e.chip}${e.dist ? `, ${e.dist}` : ''}. ${e.headline}`), '',
    'Things to check:', ...r.checks.map((c) => `- ${c.text}`), '',
    `${CLOSE_DAY}: forms close. Apply with ${r.council.name}: ${r.council.apply}`, `${OFFER_DAY}: offer day.`, '',
    links.reminders ? `Stop the reminders, or delete your details: ${links.stop}` : `Delete your details: ${links.stop}`,
  ].join('\n');
  return { subject: 'Your school strategy report', html, text };
}

// The two reminders. which: 'close' (a week before forms close) or 'offer' (offer day)
export function reminderEmail(which, links, council) {
  const close = which === 'close';
  const subject = close ? 'One week until school applications close' : 'It’s offer day';
  const body = close
    ? [`School applications close on ${CLOSE_DAY}. If you haven’t applied yet, there’s still a week.`,
      `Apply online with ${council.name}, putting your schools in the order you’d really like.`,
      'Applying for a faith school or an academy with its own rules? Check whether it wants its own form too.']
    : ['Offers for Reception places go out today. Look out for an email from your council.',
      'Accept the place you’re offered, even if you’re hoping for another school. It doesn’t affect waiting lists or an appeal.',
      'Missed out on a school higher on your list? Ask the council to put your child on its waiting list. Places often come up over the summer.'];
  const html = `<!doctype html><html><body style="margin:0;background:#F3F5FE;font-family:-apple-system,'Segoe UI',Helvetica,Arial,sans-serif;color:#14182B">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fff;border-radius:16px;overflow:hidden">
<tr><td style="background:#14182B;color:#fff;padding:24px 28px"><div style="font-size:13px;letter-spacing:.04em;text-transform:uppercase;color:#C9D0EC">Yorkshire School Checker</div>
<div style="font:700 26px/1.2 Georgia,serif;margin-top:6px">${h(subject)}</div></td></tr>
<tr><td style="padding:22px 28px;font-size:16px;line-height:1.55">${body.map((p) => `<p style="margin:0 0 12px">${h(p)}</p>`).join('')}
${close ? `<p style="margin:0 0 12px"><a href="${h(council.apply)}" style="display:inline-block;background:#2747D8;color:#fff;text-decoration:none;font-weight:700;padding:12px 20px;border-radius:12px">Apply with ${h(council.name)}</a></p>` : ''}
<p style="margin:0"><a href="${h(links.pdf)}" style="color:#2747D8">Open your strategy report</a></p></td></tr>
<tr><td style="padding:16px 28px;background:#F3F5FE;color:#4A5170;font-size:13px;line-height:1.5">${close ? 'One more email on offer day, then that’s it. ' : 'This is the last reminder. '}<a href="${h(links.stop)}" style="color:#4A5170">Stop reminders or delete your details</a>.</td></tr>
</table></td></tr></table></body></html>`;
  const text = [subject, '', ...body, '', close ? `Apply: ${council.apply}` : '', `Your report: ${links.pdf}`, `Stop reminders or delete your details: ${links.stop}`].join('\n');
  return { subject, html, text };
}
