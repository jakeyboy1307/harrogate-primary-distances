// The strategy report as an A4 PDF, drawn with pdf-lib from the report worker/report.js builds.
// Uses PDF's built-in fonts (Helvetica, and Times for headings), so nothing has to be embedded and the file stays
// small. Those fonts only have Western European characters, so anything else is swapped for a plain one.
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { CLOSE_DAY, OFFER_DAY } from './report.js';

const hex = (s) => rgb(parseInt(s.slice(1, 3), 16) / 255, parseInt(s.slice(3, 5), 16) / 255, parseInt(s.slice(5, 7), 16) / 255);
const C = {
  ink: hex('#14182B'), muted: hex('#3B4160'), muted2: hex('#4A5170'), line: hex('#DCE4FA'), pale: hex('#F3F5FE'),
  cobalt: hex('#2747D8'), white: rgb(1, 1, 1), soft: hex('#C9D0EC'),
};
const TONE = { in: ['#DFF3E4', '#1D6B36'], all: ['#E3E9FD', '#2747D8'], edge: ['#FFF1C2', '#8A5300'], out: ['#FBE1DE', '#B02E23'], na: ['#ECEEF4', '#4A5170'] };

// Characters the built-in fonts can draw (Windows-1252); anything else becomes its nearest plain equivalent or goes
const EXTRA = '€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ';
const plain = (s) => String(s ?? '').normalize('NFC').replace(/[‐-‒]/g, '-').replace(/ | /g, ' ')
  .split('').filter((ch) => { const c = ch.charCodeAt(0); return (c >= 32 && c <= 126) || (c >= 160 && c <= 255) || EXTRA.includes(ch); }).join('');

const W = 595.28, H = 841.89, M = 48, CW = W - 2 * M;

export async function reportPdf(r) {
  const doc = await PDFDocument.create();
  doc.setTitle('School strategy report');
  doc.setAuthor('Yorkshire School Checker');
  doc.setCreator('yorkshireschoolchecker.co.uk');
  const F = { reg: await doc.embedFont(StandardFonts.Helvetica), bold: await doc.embedFont(StandardFonts.HelveticaBold), head: await doc.embedFont(StandardFonts.TimesRomanBold) };
  let page, y;

  const lines = (text, font, size, width) => {
    const out = [];
    for (const para of plain(text).split('\n')) {
      let cur = '';
      for (let word of para.split(' ')) {
        // a word too long for the line on its own (a web address): break it wherever it reaches the edge
        while (font.widthOfTextAtSize(word, size) > width && word.length > 1) {
          if (cur) { out.push(cur); cur = ''; }
          let n = word.length;
          while (n > 1 && font.widthOfTextAtSize(word.slice(0, n), size) > width) n--;
          out.push(word.slice(0, n)); word = word.slice(n);
        }
        const next = cur ? `${cur} ${word}` : word;
        if (font.widthOfTextAtSize(next, size) <= width || !cur) cur = next; else { out.push(cur); cur = word; }
      }
      out.push(cur);
    }
    return out;
  };
  const newPage = () => { page = doc.addPage([W, H]); y = H - M; };
  const room = (need) => { if (y - need < M + 24) newPage(); };
  // a block of wrapped text; returns its height
  const text = (str, { font = F.reg, size = 11, color = C.muted, x = M, width = CW, gap = 1.45, draw = true } = {}) => {
    const ls = lines(str, font, size, width), lh = size * gap;
    if (draw) { room(ls.length * lh); for (const l of ls) { y -= lh; page.drawText(l, { x, y: y + (lh - size) / 2, size, font, color }); } }
    return ls.length * lh;
  };
  const heading = (str) => { room(60); y -= 18; text(str, { font: F.head, size: 19, color: C.ink, gap: 1.2 }); y -= 6; };
  const pill = (label, v, x, top) => {
    const size = 9.5, w = F.bold.widthOfTextAtSize(plain(label), size) + 16;
    page.drawRectangle({ x, y: top - 17, width: w, height: 17, color: hex(TONE[v][0]) });
    page.drawText(plain(label), { x: x + 8, y: top - 12.5, size, font: F.bold, color: hex(TONE[v][1]) });
    return w;
  };

  // ---------- page 1: the header and the list ----------
  newPage();
  page.drawRectangle({ x: 0, y: H - 150, width: W, height: 150, color: C.ink });
  page.drawText('YORKSHIRE SCHOOL CHECKER', { x: M, y: H - 48, size: 9.5, font: F.bold, color: C.soft });
  page.drawText('Your school strategy report', { x: M, y: H - 84, size: 28, font: F.head, color: C.white });
  page.drawText(plain(`Reception, September 2027${r.area ? `  ·  ${r.area}` : ''}  ·  ${r.council.name}  ·  made ${new Date(r.created + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}`),
    { x: M, y: H - 110, size: 10.5, font: F.reg, color: C.soft });
  y = H - 150 - 28;

  // the summary panel
  const sumLines = r.checks.map((c) => lines(c.text, F.reg, 10.5, CW - 44).length);
  const panelH = 46 + sumLines.reduce((a, b) => a + b, 0) * 15 + r.checks.length * 5;
  page.drawRectangle({ x: M, y: y - panelH, width: CW, height: panelH, color: r.safe ? hex('#DFF3E4') : hex('#FFF1C2') });
  page.drawText(r.safe ? 'Your plan looks good' : 'A few things to check', { x: M + 18, y: y - 30, size: 16, font: F.head, color: C.ink });
  y -= 42;
  r.checks.forEach((c) => {
    page.drawText(c.good ? '+' : '!', { x: M + 18, y: y - 12, size: 11, font: F.bold, color: c.good ? hex('#1D6B36') : hex('#8A5300') });
    text(c.text, { x: M + 34, width: CW - 52, size: 10.5, color: C.ink, gap: 1.43 }); y -= 5;
  });
  y -= 14;

  heading(`Your ${r.listed.length === 1 ? 'school' : 'schools'}, in order`);
  text(`${r.council.name} gives places by ${r.council.policy}. ${r.council.noCatch ? r.council.noCatch + '. ' : ''}Each result below compares your distance with the furthest place offered in past years.`, { size: 10.5 });
  for (const e of r.listed) school(e, String(e.rank));

  if (r.alternatives.length) {
    heading('Safe bets near you');
    text('Not on your list, but you’d have got a place in past years. Worth a look if you want a back-up.', { size: 10.5 });
    for (const e of r.alternatives) school(e, '+');
  }

  // ---------- what to do next ----------
  heading('What to do next');
  r.steps.forEach(([t, body], i) => {
    room(60); y -= 8;
    page.drawCircle({ x: M + 10, y: y - 9, size: 10, color: C.cobalt });
    page.drawText(String(i + 1), { x: M + 7, y: y - 13, size: 11, font: F.bold, color: C.white });
    text(t, { x: M + 30, width: CW - 30, font: F.bold, size: 11.5, color: C.ink });
    text(body, { x: M + 30, width: CW - 30, size: 10.5 });
  });
  y -= 6; text(`Apply here: ${r.council.apply}`, { size: 9.5, color: C.cobalt });

  heading('If you don’t get the school you wanted');
  for (const t of r.missOut) { room(30); y -= 4; page.drawText('•', { x: M + 2, y: y - 12, size: 11, font: F.bold, color: C.cobalt }); text(t, { x: M + 16, width: CW - 16, size: 10.5 }); }

  heading('Questions to ask on a school visit');
  for (const t of r.questions) { room(24); y -= 3; page.drawRectangle({ x: M + 1, y: y - 13, width: 9, height: 9, borderColor: C.muted2, borderWidth: 1 }); text(t, { x: M + 18, width: CW - 18, size: 10.5 }); }

  room(70); y -= 22;
  page.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 1, color: C.line });
  y -= 4;
  text(`Your chances are worked out from what each council published about who got places in past years, measured the way the council measures. They’re a guide, not a promise: every year is different. Key dates: forms close ${CLOSE_DAY}; offer day ${OFFER_DAY}. Made at yorkshireschoolchecker.co.uk.`, { size: 9, color: C.muted2 });

  // page numbers
  const pages = doc.getPages();
  pages.forEach((p, i) => p.drawText(`${i + 1} of ${pages.length}`, { x: W - M - 40, y: 26, size: 8.5, font: F.reg, color: C.muted2 }));
  return doc.save();

  // one school: number, name, result, the years, Ofsted
  function school(e, mark) {
    const yearsH = e.years.length ? 18 + e.years.length * 15 : 0;
    room(80 + yearsH); y -= 16;
    const top = y;
    page.drawLine({ start: { x: M, y: top + 6 }, end: { x: W - M, y: top + 6 }, thickness: 1, color: C.line });
    page.drawText(mark, { x: M, y: top - 20, size: 22, font: F.head, color: C.cobalt });
    const x = M + 30, w = CW - 30;
    text(e.name, { x, width: w, font: F.bold, size: 13, color: C.ink, gap: 1.3 });
    y -= 4;
    const pw = pill(e.chip, e.v, x, y);
    if (e.dist) page.drawText(plain(`${e.dist}${e.inC ? '  ·  in the catchment' : e.inC === false ? '  ·  outside the catchment' : ''}`), { x: x + pw + 8, y: y - 12.5, size: 9.5, font: F.reg, color: C.muted2 });
    y -= 23;
    text(e.headline, { x, width: w, font: F.bold, size: 10.5, color: C.ink });
    if (e.label) text(e.label, { x, width: w, size: 10 });
    if (e.years.length) {
      y -= 6; room(yearsH);
      const cols = [x, x + 46, x + w - 100];
      page.drawText('Year', { x: cols[0], y: y - 10, size: 8.5, font: F.bold, color: C.muted2 });
      page.drawText('Who got a place', { x: cols[1], y: y - 10, size: 8.5, font: F.bold, color: C.muted2 });
      page.drawText('You', { x: cols[2], y: y - 10, size: 8.5, font: F.bold, color: C.muted2 });
      y -= 14;
      for (const yr of e.years) {
        const who = lines(yr.who, F.reg, 9, cols[2] - cols[1] - 10);
        room(who.length * 12 + 4);
        page.drawText(String(yr.y), { x: cols[0], y: y - 10, size: 9, font: F.reg, color: C.muted });
        who.forEach((l, i) => page.drawText(l, { x: cols[1], y: y - 10 - i * 12, size: 9, font: F.reg, color: C.muted }));
        page.drawText(plain(yr.you), { x: cols[2], y: y - 10, size: 9, font: F.bold, color: C.ink });
        y -= who.length * 12 + 3;
      }
    }
    const extra = [e.ofsted ? `Ofsted: ${e.ofsted}` : '', e.own ? 'Sets its own admission rules: read its policy.' : '', e.tel ? `Phone ${e.tel}` : '', e.web ?? ''].filter(Boolean).join('   ·   ');
    if (extra) { y -= 4; text(extra, { x, width: w, size: 9, color: C.muted2 }); }
  }
}
