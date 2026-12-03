// The strategy report as an A4 PDF, drawn with pdf-lib from the report worker/report.js builds, in the site's own
// look: Fraunces headings, Instrument Sans text, Caveat for the handwritten notes (cut from the site's web fonts by
// scripts/pdf-fonts.py), the rose, ink-bordered cards with hard shadows, and the yellow sticky note. Every web
// address, phone number and email in it is a link.
import { PDFDocument, PDFString, degrees, rgb } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import FRAUNCES from './fonts/fraunces-600.ttf';
import SANS from './fonts/instrument-sans-400.ttf';
import SANS_SEMI from './fonts/instrument-sans-600.ttf';
import SANS_BOLD from './fonts/instrument-sans-700.ttf';
import CAVEAT from './fonts/caveat-700.ttf';
import { CLOSE_DAY, OFFER_DAY, SITE, daysUntil } from './report.js';

const hex = (s) => rgb(parseInt(s.slice(1, 3), 16) / 255, parseInt(s.slice(3, 5), 16) / 255, parseInt(s.slice(5, 7), 16) / 255);
// the site's colours (src/styles/global.css)
const C = {
  ink: hex('#14182B'), muted: hex('#3B4160'), muted2: hex('#4A5170'), faint: hex('#9AA3C7'), line: hex('#DCE4FA'), line2: hex('#C9D0EC'),
  pale: hex('#F3F5FE'), tint: hex('#E3E9FD'), cobalt: hex('#2747D8'), sticky: hex('#FFE45C'), stickySoft: hex('#FFFBE6'), white: rgb(1, 1, 1),
  good: hex('#1D6B36'), goodBg: hex('#DFF3E4'), goodPin: hex('#1D8A45'), close: hex('#8A5300'), closeBg: hex('#FFF1C2'), closePin: hex('#F2B705'),
  bad: hex('#B02E23'), badBg: hex('#FBE1DE'), none: hex('#4A5170'), noneBg: hex('#ECEEF4'), green: hex('#4F8F5A'),
};
const TONE = { in: [C.goodBg, C.good], all: [C.tint, C.cobalt], edge: [C.closeBg, C.close], out: [C.badBg, C.bad], na: [C.noneBg, C.none] };

// The fonts hold Latin characters only (the site's latin subset); anything else becomes a plain equivalent or goes
const OK = [[0x20, 0x7e], [0xa0, 0xff], [0x131, 0x131], [0x152, 0x153], [0x2000, 0x206f], [0x20ac, 0x20ac], [0x2122, 0x2122], [0x2212, 0x2212]];
const plain = (s) => [...String(s ?? '').normalize('NFC').replace(/[←-⇿]/g, '-').replace(/[  ]/g, ' ')]
  .filter((ch) => { const c = ch.codePointAt(0); return OK.some(([a, b]) => c >= a && c <= b); }).join('');
const shortUrl = (u) => u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
const longDate = (iso) => new Date(iso + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

const W = 595.28, H = 841.89, M = 44, CW = W - 2 * M, FOOT = 58;

export async function reportPdf(r) {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  doc.setTitle('Your school strategy report');
  doc.setSubject(`Reception, September 2027${r.area ? `, ${r.area}` : ''}`);
  doc.setAuthor('Yorkshire School Checker');
  doc.setCreator(SITE);
  const F = {
    head: await doc.embedFont(FRAUNCES, { subset: true }), reg: await doc.embedFont(SANS, { subset: true }),
    semi: await doc.embedFont(SANS_SEMI, { subset: true }), bold: await doc.embedFont(SANS_BOLD, { subset: true }),
    hand: await doc.embedFont(CAVEAT, { subset: true }),
  };
  let page, y;

  // ---------- drawing helpers ----------
  const wrap = (text, font, size, width) => {
    const out = [];
    for (const para of plain(text).split('\n')) {
      let cur = '';
      for (let word of para.split(' ')) {
        // a word too long for a line on its own (an email or web address): break it after an @ . / or - if there's
        // one in the second half of what fits, else where it reaches the edge
        while (font.widthOfTextAtSize(word, size) > width && word.length > 1) {
          if (cur) { out.push(cur); cur = ''; }
          let n = word.length;
          while (n > 1 && font.widthOfTextAtSize(word.slice(0, n), size) > width) n--;
          const at = Math.max(...['@', '.', '/', '-'].map((c) => word.lastIndexOf(c, n - 1)));
          if (at >= n / 2) n = word[at] === '@' ? at : at + 1;
          out.push(word.slice(0, n)); word = word.slice(n);
        }
        const next = cur ? `${cur} ${word}` : word;
        if (font.widthOfTextAtSize(next, size) <= width || !cur) cur = next; else { out.push(cur); cur = word; }
      }
      out.push(cur);
    }
    return out;
  };
  const width = (s, font, size) => font.widthOfTextAtSize(plain(s), size);
  // a clickable area on the current page
  const link = (x, yb, w, h, url) => {
    if (!url) return;
    const ref = doc.context.register(doc.context.obj({
      Type: 'Annot', Subtype: 'Link', Rect: [x, yb, x + w, yb + h], Border: [0, 0, 0],
      A: { Type: 'Action', S: 'URI', URI: PDFString.of(url) },
    }));
    page.node.addAnnot(ref);
  };
  const say = (s, x, yb, font, size, color, url, opts = {}) => {
    const t = plain(s);
    page.drawText(t, { x, y: yb, size, font, color, ...opts });
    if (url) {
      const w = font.widthOfTextAtSize(t, size);
      link(x, yb - size * 0.28, w, size * 1.2, url);
      if (opts.underline !== false) page.drawLine({ start: { x, y: yb - size * 0.18 }, end: { x: x + w, y: yb - size * 0.18 }, thickness: 0.6, color });
    }
  };
  // a wrapped paragraph whose top is at `top`: drawn when draw is true; returns its height
  const para = (s, { x = M, top = y, w = CW, font = F.reg, size = 10, color = C.muted, lh = 1.45, draw = true, url = null } = {}) => {
    const ls = wrap(s, font, size, w), step = size * lh;
    if (draw) ls.forEach((l, i) => say(l, x, top - i * step - step / 2 - size * 0.34, font, size, color, url, { underline: false }));
    if (draw && url) ls.forEach((l, i) => {
      const yb = top - i * step - step / 2 - size * 0.34, lw = font.widthOfTextAtSize(l, size);
      page.drawLine({ start: { x, y: yb - size * 0.18 }, end: { x: x + lw, y: yb - size * 0.18 }, thickness: 0.6, color });
    });
    return ls.length * step;
  };
  // a rounded rectangle, (x, yb) its bottom-left corner
  const rrect = (x, yb, w, h, rad, opts) => {
    const r = Math.min(rad, h / 2, w / 2);
    page.drawSvgPath(`M${r},0 H${w - r} A${r},${r} 0 0 1 ${w},${r} V${h - r} A${r},${r} 0 0 1 ${w - r},${h} H${r} A${r},${r} 0 0 1 0,${h - r} V${r} A${r},${r} 0 0 1 ${r},0 Z`, { x, y: yb + h, ...opts });
  };
  // the site's card: an ink border with a hard ink shadow
  const box = (x, yb, w, h, { fill = C.white, rad = 14, shadow = 4, border = 1.6, shadowColor = C.ink } = {}) => {
    if (shadow) rrect(x + shadow, yb - shadow, w, h, rad, { color: shadowColor });
    rrect(x, yb, w, h, rad, { color: fill, borderColor: C.ink, borderWidth: border });
  };
  // the Yorkshire rose from the site's header (src/components/Rose.astro), centred on (cx, cy)
  const rose = (cx, cy, size) => {
    const s = size / 24, rot = (x0, y0, deg) => { const a = (deg * Math.PI) / 180; return [x0 * Math.cos(a) - y0 * Math.sin(a), x0 * Math.sin(a) + y0 * Math.cos(a)]; };
    for (const deg of [36, 108, 180, 252, 324]) {
      const pts = [[0, -11.6], [2, -6.2], [-2, -6.2]].map(([a, b]) => rot(a, b, deg));
      page.drawSvgPath(`M${pts[0][0]} ${pts[0][1]} L${pts[1][0]} ${pts[1][1]} L${pts[2][0]} ${pts[2][1]} Z`, { x: cx, y: cy, scale: s, color: C.green });
    }
    for (const deg of [0, 72, 144, 216, 288]) {
      const [px, py] = rot(0, -5.2, deg);
      page.drawCircle({ x: cx + px * s, y: cy - py * s, size: 4.5 * s, color: C.white, borderColor: C.ink, borderWidth: 0.7 * s });
    }
    page.drawCircle({ x: cx, y: cy, size: 2.7 * s, color: C.sticky, borderColor: C.ink, borderWidth: 0.5 * s });
  };
  const pill = (label, v, x, top, size = 8.5) => {
    const w = width(label, F.bold, size) + 16, h = size + 9;
    rrect(x, top - h, w, h, h / 2, { color: TONE[v][0] });
    say(label, x + 8, top - h + 5.4, F.bold, size, TONE[v][1]);
    return w;
  };
  const tick = (cx, cy, color = C.white) => page.drawSvgPath('M-3.2,0 L-1,2.4 L3.4,-2.6', { x: cx, y: cy, borderColor: color, borderWidth: 1.6, borderLineCap: 1 });

  const newPage = () => {
    page = doc.addPage([W, H]);
    y = H - 50;
    if (doc.getPageCount() > 1) {
      rose(M + 7, H - 31, 13);
      say('Your school strategy report', M + 19, H - 34, F.semi, 8.5, C.muted2);
      const right = `Reception, September 2027${r.area ? `  ·  ${r.area}` : ''}`;
      say(right, W - M - width(right, F.reg, 8.5), H - 34, F.reg, 8.5, C.muted2);
      page.drawLine({ start: { x: M, y: H - 42 }, end: { x: W - M, y: H - 42 }, thickness: 0.8, color: C.line });
      y = H - 64;
    }
  };
  const room = (need) => { if (y - need < FOOT) newPage(); };
  const flow = (s, opts = {}) => { const h = para(s, { ...opts, draw: false }); room(h); para(s, { ...opts, top: y }); y -= h; return h; };
  const heading = (s, note) => {
    room(70); y -= 22;
    say(s, M, y - 17, F.head, 19, C.ink);
    if (note) say(note, M + width(s, F.head, 19) + 12, y - 16, F.hand, 15, C.cobalt);
    y -= 30;
  };

  // ---------- page 1: the cover ----------
  newPage();
  const bandH = 252;
  page.drawRectangle({ x: 0, y: H - bandH, width: W, height: bandH, color: C.pale });
  page.drawLine({ start: { x: 0, y: H - bandH }, end: { x: W, y: H - bandH }, thickness: 2, color: C.ink });
  rose(M + 16, H - 46, 32);
  say('Yorkshire School Checker', M + 40, H - 51, F.head, 14, C.ink);
  const siteText = shortUrl(SITE);
  say(siteText, W - M - width(siteText, F.semi, 9), H - 50, F.semi, 9, C.cobalt, SITE);
  say('Your school', M, H - 112, F.head, 36, C.ink);
  say('strategy report', M, H - 151, F.head, 36, C.ink);
  say('for Reception, starting September 2027', M + 2, H - 184, F.hand, 21, C.cobalt);
  say([r.area, r.council.name, `Made ${longDate(r.created)}`].filter(Boolean).join('   ·   '), M, H - 214, F.reg, 9.5, C.muted2);

  // the sticky note: the day applications close (then offer day), and how far off it was when the report was made,
  // worded so it still reads right whenever the PDF is opened
  const toClose = daysUntil(r.closeIso, r.created), toOffer = daysUntil(r.offerIso, r.created);
  const fmtDay = (iso, o) => new Date(iso + 'T12:00:00Z').toLocaleDateString('en-GB', { timeZone: 'UTC', ...o });
  const made = fmtDay(r.created, { day: 'numeric', month: 'short' });
  const note = toClose > 0 ? ['Applications close', r.closeIso, toClose] : toOffer > 0 ? ['Offer day', r.offerIso, toOffer] : null;
  {
    const nw = 156, nh = 136, a = -4, rad = (a * Math.PI) / 180, px = W - M - nw - 6, py = H - 226;
    const at = (dx, dy) => ({ x: px + dx * Math.cos(rad) - dy * Math.sin(rad), y: py + dx * Math.sin(rad) + dy * Math.cos(rad) });
    const put = (text, dx, dy, font, size) => page.drawText(plain(text), { ...at(dx, dy), size, font, color: C.ink, rotate: degrees(a) });
    page.drawRectangle({ ...at(6, -8), width: nw, height: nh, color: C.ink, rotate: degrees(a) });
    page.drawRectangle({ x: px, y: py, width: nw, height: nh, color: C.sticky, borderColor: C.ink, borderWidth: 2, rotate: degrees(a) });
    if (note) {
      const [what, iso, days] = note;
      put(what, 16, nh - 30, F.hand, 19);
      put(fmtDay(iso, { day: 'numeric', month: 'short' }), 15, nh - 74, F.head, 40);
      put(fmtDay(iso, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).replace(',', ''), 16, nh - 93, F.semi, 9.5);
      put(`${days} ${days === 1 ? 'day' : 'days'} from ${made}`, 16, nh - 117, F.hand, 17);
    } else {
      put('Good luck', 16, nh - 66, F.head, 34);
      put('with your offer', 16, nh - 92, F.hand, 19);
    }
  }
  y = H - bandH - 26;

  // the summary card
  {
    const pad = 18, tw = CW - 2 * pad - 26;
    const body = (draw, top) => {
      let t = top - pad;
      if (draw) say(r.safe ? 'Your plan looks good' : 'A few things to check', M + pad, t - 15, F.head, 17, C.ink);
      t -= 30;
      for (const c of r.checks) {
        if (draw) {
          const cx = M + pad + 8, cy = t - 8.5;
          page.drawCircle({ x: cx, y: cy, size: 8, color: c.good ? C.goodPin : c.good === false ? C.closePin : C.faint });
          if (c.good) tick(cx, cy); else say(c.good === false ? '!' : 'i', cx - (c.good === false ? 1.4 : 1.2), cy - 3.4, F.bold, 10, c.good === false ? C.ink : C.white);
        }
        t -= para(c.text, { x: M + pad + 26, top: t, w: tw, size: 10, color: C.ink, draw }) + 6;
      }
      return top - t + pad - 6;
    };
    const h = body(false, 0);
    box(M, y - h, CW, h, { fill: r.safe ? C.goodBg : C.stickySoft });
    body(true, y);
    y -= h + 20;
  }

  // the year at a glance: a timeline
  heading('Your year at a glance');
  {
    const stops = [
      ['Now', longDate(r.created).replace(/ \d{4}$/, ''), 'done'],
      ['Visit schools', 'December and January', 'plain'],
      ['Applications close', CLOSE_DAY.replace(/^\w+ /, ''), 'key'],
      ['Offer day', OFFER_DAY.replace(/^\w+ /, ''), 'key'],
      ['Autumn term starts', r.term?.start ?? 'September 2027', 'start'],
    ];
    const step = CW / stops.length, ly = y - 14;
    page.drawLine({ start: { x: M + step / 2, y: ly }, end: { x: M + CW - step / 2, y: ly }, thickness: 2.5, color: C.ink });
    let lowest = 0;
    stops.forEach(([title, when, kind], i) => {
      const cx = M + step * i + step / 2;
      if (kind === 'key') { page.drawCircle({ x: cx, y: ly, size: 9, color: C.cobalt, borderColor: C.ink, borderWidth: 2 }); }
      else if (kind === 'start') { page.drawCircle({ x: cx, y: ly, size: 9, color: C.sticky, borderColor: C.ink, borderWidth: 2 }); }
      else if (kind === 'done') { page.drawCircle({ x: cx, y: ly, size: 7, color: C.ink }); tick(cx, ly); }
      else page.drawCircle({ x: cx, y: ly, size: 6, color: C.white, borderColor: C.ink, borderWidth: 2 });
      const tl = wrap(title, F.bold, 9.5, step - 8), wl = wrap(when, F.reg, 8.5, step - 8);
      let t = ly - 22;
      for (const l of tl) { say(l, cx - width(l, F.bold, 9.5) / 2, t, F.bold, 9.5, C.ink); t -= 12; }
      for (const l of wl) { say(l, cx - width(l, F.reg, 8.5) / 2, t, F.reg, 8.5, C.muted2); t -= 11; }
      lowest = Math.max(lowest, ly - t);
    });
    y -= lowest + 22;
  }

  // the links a parent needs, as the site's buttons
  heading('Where to go', 'all clickable');
  {
    const buttons = [
      [`Apply with ${r.council.name}`, r.council.apply, true],
      r.council.catchMap ? ['Catchment map', r.council.catchMap] : null,
      r.term ? [`${r.term.name} term dates`, r.term.page] : null,
      ['Your plan online', r.planUrl],
    ].filter(Boolean);
    let x = M;
    room(40);
    for (const [label, url, primary] of buttons) {
      const w = width(label, F.bold, 10) + 28, h = 30;
      if (x + w > M + CW) { x = M; y -= h + 14; room(40); }
      rrect(x + 3, y - h - 3, w, h, 10, { color: C.ink });
      rrect(x, y - h, w, h, 10, { color: primary ? C.cobalt : C.white, borderColor: C.ink, borderWidth: 1.6 });
      say(label, x + 14, y - h + 10.5, F.bold, 10, primary ? C.white : C.ink);
      link(x, y - h, w, h, url);
      x += w + 12;
    }
    y -= 30 + 18;
    flow(`${r.council.name} gives places by ${r.council.policy}. ${r.council.noCatch ? r.council.noCatch + '. ' : ''}You can name up to ${r.council.prefs} schools, and it offers the highest one on your list that has room.`, { size: 9.5, color: C.muted2 });
  }

  // ---------- the schools ----------
  heading(`Your ${r.listed.length === 1 ? 'school' : 'schools'}, in the order you chose`);
  flow('Each result compares your distance with how far the last place went in past years, measured the way the council measures it. The school details are from the government’s register of schools and each school’s website.', { size: 9.5, color: C.muted2 });
  y -= 10;
  for (const e of r.listed) schoolCard(e, String(e.rank), false);

  if (r.alternatives.length) {
    heading('Safe bets near you', 'worth a look');
    flow('Not on your list, but you’d have got a place at each of these in past years. A safe bet lower down your list means you’re not relying on a close call.', { size: 9.5, color: C.muted2 });
    y -= 10;
    for (const e of r.alternatives) schoolCard(e, '+', true);
  }

  // ---------- what to do next ----------
  heading('What to do next');
  r.steps.forEach(([t, body, url], i) => {
    const h = para(body, { x: M + 36, w: CW - 36, size: 10, draw: false }) + 20 + (url ? 16 : 0);
    room(h + 10);
    page.drawCircle({ x: M + 13, y: y - 12, size: 12, color: C.cobalt, borderColor: C.ink, borderWidth: 1.6 });
    const n = String(i + 1);
    say(n, M + 13 - width(n, F.head, 12) / 2, y - 16.2, F.head, 12, C.white);
    say(t, M + 36, y - 14, F.bold, 11, C.ink);
    const bh = para(body, { x: M + 36, top: y - 20, w: CW - 36, size: 10 });
    if (url) say(`Apply online with ${r.council.name}`, M + 36, y - 20 - bh - 10, F.bold, 10, C.cobalt, url);
    y -= h + 10;
  });

  heading('If you don’t get the school you wanted');
  for (const t of r.missOut) {
    const h = para(t, { x: M + 18, w: CW - 18, size: 10, draw: false });
    room(h + 6);
    page.drawCircle({ x: M + 4, y: y - 7.3, size: 2.6, color: C.cobalt });
    para(t, { x: M + 18, top: y, w: CW - 18, size: 10 });
    y -= h + 6;
  }

  // the visit checklist, with room for notes
  heading('Questions to ask on a school visit', 'tick them off');
  {
    const pad = 18, rows = r.questions.map((q) => para(q, { w: CW - 2 * pad - 24, size: 10, draw: false }) + 7);
    const h = rows.reduce((a, b) => a + b, 0) + 2 * pad - 7;
    room(h + 10);
    box(M, y - h, CW, h, { fill: C.stickySoft, shadow: 3 });
    let t = y - pad;
    r.questions.forEach((q, i) => {
      rrect(M + pad, t - 12.5, 11, 11, 2.5, { color: C.white, borderColor: C.ink, borderWidth: 1.3 });
      para(q, { x: M + pad + 22, top: t, w: CW - 2 * pad - 24, size: 10, color: C.ink });
      t -= rows[i];
    });
    y -= h + 20;
  }
  {
    const lines = 7, h = 34 + lines * 24;
    room(h);
    say('Your notes', M, y - 20, F.hand, 22, C.cobalt);
    for (let i = 0; i < lines; i++) {
      const ly = y - 44 - i * 24;
      page.drawLine({ start: { x: M, y: ly }, end: { x: W - M, y: ly }, thickness: 0.7, color: C.line2 });
    }
    y -= h + 10;
  }

  room(60);
  page.drawLine({ start: { x: M, y: y - 4 }, end: { x: W - M, y: y - 4 }, thickness: 1, color: C.line });
  y -= 10;
  flow(`Your chances are worked out from what each council published about who got places in past years, measured the way the council measures. They’re a guide, not a promise: every year is different. Check each school’s admissions policy before you apply. Made at ${shortUrl(SITE)}, free for every family.`, { size: 8.5, color: C.muted2 });

  // ---------- the footer on every page ----------
  const pages = doc.getPages();
  pages.forEach((p, i) => {
    page = p;
    p.drawLine({ start: { x: M, y: 40 }, end: { x: W - M, y: 40 }, thickness: 0.8, color: C.line });
    rose(M + 6, 25, 12);
    say('Yorkshire School Checker', M + 17, 22, F.semi, 8, C.muted2);
    const mid = shortUrl(SITE);
    say(mid, W / 2 - width(mid, F.reg, 8) / 2, 22, F.reg, 8, C.cobalt, SITE);
    const num = `Page ${i + 1} of ${pages.length}`;
    say(num, W - M - width(num, F.reg, 8), 22, F.reg, 8, C.muted2);
  });
  return doc.save();

  // ---------- one school, as a card ----------
  function schoolCard(e, mark, alt) {
    const h = schoolBody(e, mark, alt, false, 0);
    room(h + 14);
    box(M, y - h, CW, h, { fill: C.white, shadow: alt ? 3 : 4 });
    schoolBody(e, mark, alt, true, y);
    y -= h + 18;
  }
  function schoolBody(e, mark, alt, draw, top) {
    const pad = 16, x = M + pad + 40, w = CW - 2 * pad - 40;
    let t = top - pad;
    if (draw) {
      page.drawCircle({ x: M + pad + 14, y: t - 14, size: 14, color: alt ? C.sticky : C.cobalt, borderColor: C.ink, borderWidth: 1.6 });
      const mf = alt ? F.bold : F.head, ms = alt ? 17 : 15;
      say(mark, M + pad + 14 - width(mark, mf, ms) / 2, t - 14 - ms * 0.36, mf, ms, alt ? C.ink : C.white);
    }
    const pageLabel = 'School page';
    if (draw && e.page) say(pageLabel, x + w - width(pageLabel, F.semi, 8.5), t - 12, F.semi, 8.5, C.cobalt, e.page);
    t -= para(e.name, { x, top: t + 2, w: w - (e.page ? 70 : 0), font: F.head, size: 15, color: C.ink, lh: 1.25, draw }) - 2;
    const sub = [e.place, e.typeText, e.own ? 'sets its own admission rules' : null].filter(Boolean).join('  ·  ');
    t -= para(sub, { x, top: t, w, size: 8.5, color: C.muted2, draw }) + 5;
    // the result, then where the school is from home beside it
    const pw = width(e.chip, F.bold, 8.5) + 16;
    const where = wrap([e.dist, e.walkMins ? `about ${e.walkMins} min on foot` : null, e.inC ? 'in the catchment' : e.inC === false ? 'outside the catchment' : null]
      .filter(Boolean).join('  ·  '), F.reg, 8.5, w - pw - 10);
    if (draw) {
      pill(e.chip, e.v, x, t);
      where.forEach((l, i) => say(l, x + pw + 8, t - 11.5 - i * 11, F.reg, 8.5, C.muted2));
    }
    t -= Math.max(17.5, where.length * 11 + 4) + 8;
    t -= para(e.headline, { x, top: t, w, font: F.semi, size: 10, color: C.ink, draw });
    if (e.label) t -= para(e.label, { x, top: t, w, size: 9.5, draw });

    // your distance against the last place offered
    if (e.cutoff && !alt) {
      t -= 10;
      const c = e.cutoff, max = Math.max(c.last, c.you) * 1.18, bw = w, sx = (m) => x + (m / max) * bw, by = t - 22;
      if (draw) {
        rrect(x, by - 4, bw, 8, 4, { color: C.noneBg });
        rrect(x, by - 4, Math.max(8, sx(c.last) - x), 8, 4, { color: C.goodPin });
        page.drawLine({ start: { x: sx(c.last), y: by - 8 }, end: { x: sx(c.last), y: by + 9 }, thickness: 1.6, color: C.ink });
        const lastLabel = `Furthest place offered, ${c.y}: ${c.lastText}`;
        const lx = Math.min(Math.max(x, sx(c.last) - width(lastLabel, F.semi, 8) / 2), x + bw - width(lastLabel, F.semi, 8));
        say(lastLabel, lx, by + 13, F.semi, 8, C.ink);
        page.drawCircle({ x: sx(c.you), y: by, size: 6.5, color: C.cobalt, borderColor: C.white, borderWidth: 2 });
        const youLabel = `You: ${c.youText}`;
        const yx = Math.min(Math.max(x, sx(c.you) - width(youLabel, F.bold, 8) / 2), x + bw - width(youLabel, F.bold, 8));
        say(youLabel, yx, by - 18, F.bold, 8, C.cobalt);
      }
      t -= 42;
    }

    // the past years
    if (e.years.length && !alt) {
      t -= 6;
      const cols = [x, x + 44, x + w - 92], rowH = (yr) => wrap(yr.who, F.reg, 8.5, cols[2] - cols[1] - 10).length * 11 + 3;
      if (draw) {
        rrect(x, t - 16, w, 16, 4, { color: C.pale });
        say('Year', cols[0] + 6, t - 11, F.bold, 7.5, C.muted2);
        say('Who got a place', cols[1], t - 11, F.bold, 7.5, C.muted2);
        say('Would you have?', cols[2], t - 11, F.bold, 7.5, C.muted2);
      }
      t -= 19;
      for (const yr of e.years) {
        if (draw) {
          say(String(yr.y), cols[0] + 6, t - 9, F.reg, 8.5, C.muted);
          wrap(yr.who, F.reg, 8.5, cols[2] - cols[1] - 10).forEach((l, i) => say(l, cols[1], t - 9 - i * 11, F.reg, 8.5, C.muted));
          say(yr.you, cols[2], t - 9, F.bold, 8.5, (TONE[yr.v] ?? TONE.na)[1]);
        }
        t -= rowH(yr);
      }
    }
    if (e.demand) {
      t -= 4;
      t -= para(`How popular: ${e.demand.text} (${e.demand.busy}).`, { x, top: t, w, size: 8.5, color: C.muted2, draw });
    }
    if (e.ofsted) t -= para(`Ofsted: ${e.ofsted}.`, { x, top: t, w, size: 8.5, color: e.ofstedLink ? C.cobalt : C.muted2, draw, url: e.ofstedLink });

    // how to get in touch, in two columns
    const items = [
      ['Address', e.addr],
      ['Phone', e.tel, e.tel ? `tel:${e.tel.replace(/[^\d+]/g, '')}` : null],
      ['Email', e.email, e.email ? `mailto:${e.email}` : null],
      ['Website', e.web ? shortUrl(e.web) : null, e.web],
    ];
    if (items.length) {
      t -= 8;
      if (draw) page.drawLine({ start: { x, y: t }, end: { x: x + w, y: t }, thickness: 0.8, color: C.line, dashArray: [2, 2] });
      t -= 6;
      // one row: address, phone, email, website, in columns sized to fit them
      const gap = 10, weights = [1.15, 0.75, 1.5, 1.1], unit = (w - gap * 3) / 4.5;
      let cx = x, rowH = 0;
      items.forEach((it, j) => {
        const cw = unit * weights[j];
        if (it[1]) {
          if (draw) say(it[0].toUpperCase(), cx, t - 7, F.bold, 6.5, C.faint);
          const ph = para(it[1], { x: cx, top: t - 10, w: cw, size: 8, color: it[2] ? C.cobalt : C.ink, lh: 1.35, draw, url: it[2] ?? null });
          rowH = Math.max(rowH, ph + 13);
        }
        cx += cw + gap;
      });
      t -= rowH + 2;
    }
    return top - t + pad - 10;
  }
}
