// Fills and drives the school slide-out panel shared by Find schools and My plan.
import {
  council, esc, fmt, headlineAnswer, mon, noDist, ofsted, plural, whoGotIn, yearVerdict, youText,
  MI, type LatLng, type Mode, type School, type YearRec, firstsOk } from './engine';
import { addedText, addSchool, backupOf, getList, onListChange, ordinal, promoteBackup, rankOf, removeBackup, removeFromList, listMax } from './store';
import { $, chip, toast } from './ui';
import { adAreasOf, panelSponsors, profileBlock, sponsorsFor } from './sponsors';
import { track } from './track';
import { gaEvent } from './ga';

interface Ctx { order: () => number[]; byId: (id: number) => School | undefined; mode: () => Mode; home: () => LatLng | null; onChangeOrder?: () => void }
let ctx: Ctx;
let current: number | null = null;
let lastFocus: HTMLElement | null = null;

const panel = () => $('#panel'), scrim = () => $('#scrim');

export function initPanel(c: Ctx) {
  ctx = c;
  $('#pClose').addEventListener('click', closePanel);
  scrim().addEventListener('click', closePanel);
  $('#pPrev').addEventListener('click', () => step(-1));
  $('#pNext').addEventListener('click', () => step(1));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && current != null) closePanel(); });
  $('#pFoot').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!b || current == null) return;
    const s = ctx.byId(current)!;
    if (b.dataset.act === 'add') {
      toast(addedText(s.urn, addSchool(s.urn)));
    } else if (b.dataset.act === 'remove') {
      removeFromList(s.urn); toast('Removed from your list');
    } else if (b.dataset.act === 'unbackup') {
      removeBackup(s.urn); toast('Removed from your backups');
    } else if (b.dataset.act === 'promote') {
      const down = promoteBackup(s.urn);
      toast(`Moved into your list as ${ordinal(rankOf(s.urn)!)} choice` + (down ? '. Your old 5th choice is now a backup' : ''));
    } else if (b.dataset.act === 'order') {
      closePanel(); ctx.onChangeOrder?.();
    }
  });
  onListChange(() => { if (current != null) renderFoot(ctx.byId(current)!); });
}

function step(d: number) {
  const ids = ctx.order(), i = ids.indexOf(current!);
  const next = ids[i + d];
  if (next != null) openPanel(next);
}

export function openPanel(id: number) {
  const s = ctx.byId(id);
  if (!s) return;
  if (current == null) lastFocus = document.activeElement as HTMLElement;
  if (current !== id) { track('panel', String(s.urn)); gaEvent('school_view', { council: String(s.council ?? '') }); }
  current = id;
  $('#pBody').innerHTML = body(s, ctx.mode(), ctx.home());
  $('#pBody').scrollTop = 0;
  renderFoot(s);
  const ids = ctx.order(), i = ids.indexOf(id);
  $<HTMLButtonElement>('#pPrev').disabled = i <= 0;
  $<HTMLButtonElement>('#pNext').disabled = i < 0 || i >= ids.length - 1;
  $('#pPos').textContent = i >= 0 ? `${i + 1} of ${ids.length}` : '';
  const p = panel();
  scrim().hidden = false; p.hidden = false;
  p.removeAttribute('inert'); p.setAttribute('aria-hidden', 'false');
  // lay it out in its closed spot first so it slides in, then open it before focusing (hidden things can't take focus)
  void p.offsetWidth;
  scrim().classList.add('open'); p.classList.add('open');
  document.body.classList.add('panel-open');
  $('#pClose').focus({ preventScroll: true });
  document.dispatchEvent(new CustomEvent('panel:open', { detail: id }));
}

// Redraw the open panel in place, e.g. once walking distances arrive
export function refreshPanel() {
  if (current == null) return;
  const s = ctx.byId(current), el = $('#pBody'), top = el.scrollTop;
  if (!s) return;
  el.innerHTML = body(s, ctx.mode(), ctx.home());
  el.scrollTop = top;
  renderFoot(s);
}

export function closePanel() {
  if (current == null) return;
  current = null;
  const p = panel();
  p.classList.remove('open'); scrim().classList.remove('open');
  p.setAttribute('aria-hidden', 'true'); p.setAttribute('inert', '');
  document.body.classList.remove('panel-open');
  // once it has slid away, take it off the page: iPhone browsers count an off-screen panel as page length
  setTimeout(() => { if (current == null) { scrim().hidden = true; p.hidden = true; } }, 250);
  lastFocus?.focus?.({ preventScroll: true });
  document.dispatchEvent(new CustomEvent('panel:close'));
}

function renderFoot(s: School) {
  const rank = rankOf(s.urn), n = getList().length;
  $('#pFoot').innerHTML = rank
    ? `<div class="rank"><span class="rank-badge">${rank}</span><span>In your list as ${ordinal(rank)} choice</span></div>
       <div class="acts"><button type="button" class="btn btn-sm" data-act="remove">Remove</button><button type="button" class="btn btn-sm btn-dark" data-act="order">Change order</button></div>`
    : backupOf(s.urn)
      ? `<div class="rank"><span>One of your backups</span></div>
         <div class="acts"><button type="button" class="btn btn-sm" data-act="unbackup">Remove</button><button type="button" class="btn btn-sm btn-dark" data-act="promote">${n >= listMax() ? `Swap in as ${ordinal(listMax())}` : `Move in as ${ordinal(n + 1)}`}</button></div>`
    : n >= listMax()
      ? `<div class="rank"><span>Your list has ${listMax()} schools</span></div><div class="acts"><button type="button" class="btn btn-sm btn-primary" data-act="add">Add as a backup</button></div>`
      : `<div class="rank"><span>Not on your list yet</span></div><div class="acts"><button type="button" class="btn btn-sm btn-primary" data-act="add">Add as ${ordinal(n + 1)} choice</button></div>`;
}

// A catchment year in a few words, for a bar label: who got in
const catchNote = (x: YearRec) => {
  const got = x.xa! - x.xr!;
  return x.ir ? `${x.ia! - x.ir} of ${x.ia} in catchment` : !x.ia ? `${got} of ${x.xa} got in` : got ? `Catchment + ${got} of ${x.xa}` : 'Catchment only';
};

// Year by year as bars: how far the last place went each year, coloured by whether you'd have got in,
// with your own distance marked. Years with no distance cut-off get a plain label instead of a bar.
function yearChart(s: School) {
  const dists = s.d.filter((x) => x.s === 'distance' && !noDist(x)).map((x) => x.m!);
  const you = dists.length ? s.used ?? null : null;   // nothing to measure your distance against without cut-offs
  const max = Math.max(...dists, you ?? 0, 0.25 * MI) * 1.12;
  const pct = (m: number) => `${Math.min(100, (m / max) * 100).toFixed(1)}%`;
  const tone = (v: string) => (v === 'in' || v === 'all' ? '' : v === 'edge' ? ' close' : v === 'out' ? ' miss' : ' none');
  const rows = s.d.map((x) => {
    const yv = yearVerdict(x, s.used, s.inC), t = tone(yv.v);
    const tip = `${x.y}: ${whoGotIn(x)}. ${yv.label}.`;
    let track: string, val: string;
    if (x.s === 'distance' && !noDist(x)) {
      track = `<div class="bar${t}" style="width:${pct(x.m!)}"></div>`;
      val = fmt(x.m);
    } else {
      const txt = x.s === 'all_offered' ? 'Everyone got in' : x.s === 'firsts' ? (firstsOk(x) ? 'All first choices got in' : `${x.fo} of ${x.f} first choices`) : x.s === 'distance' ? (x.g === 'staff' ? 'Staff children only' : 'Siblings only') : x.s === 'catchment' ? catchNote(x) : 'Not published';
      track = `<div class="bar-note${t}">${txt}</div>`;
      val = '';
    }
    return `<div class="bar-row" title="${esc(tip)}"><span>${x.y}</span><div class="bar-track">${track}</div><span class="val${t}">${val}</span></div>`;
  }).join('');
  const line = you != null
    ? `<div class="you-line" style="left:calc(var(--lab) + var(--gap) + (100% - var(--lab) - var(--val) - 2 * var(--gap)) * ${(you / max).toFixed(4)})"></div>
       <span class="you-tag" style="left:calc(var(--lab) + var(--gap) + (100% - var(--lab) - var(--val) - 2 * var(--gap)) * ${(you / max).toFixed(4)})">you, ${(you / MI).toFixed(2)} mi</span>`
    : '';
  const sr = s.d.map((x) => `${x.y}: ${whoGotIn(x)}. ${youText(yearVerdict(x, s.used, s.inC))}.`).join(' ');
  // only list the colours this chart uses
  const used = new Set(s.d.map((x) => tone(yearVerdict(x, s.used, s.inC).v)));
  const firsts = s.d.some((x) => x.s === 'firsts');
  const key = [['', '', firsts ? 'Everyone who put it first got in' : 'You’d have got in'], [' close', 'close', firsts ? 'Some first choices missed out' : 'Too close to call'], [' miss', 'miss', 'You’d have missed out']]
    .filter(([t]) => used.has(t)).map(([, c, l]) => `<span><i class="${c}"></i>${l}</span>`).join('');
  const sibs = s.d.some((x) => x.s === 'distance' && x.g === 'sib');
  const inNote = s.inC && dists.length ? 'You’re in the catchment, so the bars only matter for children outside it. ' : '';
  const note = !dists.length
    ? `${council(s.council).name} doesn’t publish how far places went, so this shows ${s.d.some((x) => x.s === 'firsts') ? 'whether everyone who put it first got a place' : 'who got in from inside and outside the catchment'}.`
    : you == null ? 'Check your postcode to see where you’d fall.' : 'The dotted line is your distance from the school.';
  return `<section class="p-sec"><figure class="chart in-panel">
    <div class="chart-head"><h3>Year by year</h3><span>${dists.length ? 'How far the last place went' : 'Who got a place'}</span></div>
    <div class="bars" role="img" aria-label="${esc(sr)}">${rows}${line}</div>
    <figcaption class="chart-foot">${key}</figcaption>
    <p class="p-note" style="padding:0">${inNote}${note}${sibs ? ' “Siblings only” means that from outside the catchment, only children with a brother or sister there got in.' : ''}</p>
  </figure></section>`;
}

// Phone and email for the school office, for questions about admissions or a visit
function contact(s: School) {
  if (!s.tel && !s.email) return '';
  const tel = s.tel ? `<a class="contact-link" href="tel:${s.tel.replace(/\s/g, '')}"><span>Phone</span><b>${esc(s.tel)}</b></a>` : '';
  const mail = s.email ? `<a class="contact-link" href="mailto:${esc(s.email)}?subject=${encodeURIComponent('Reception admissions')}"><span>Email</span><b>${esc(s.email)}</b></a>` : '';
  const ask = s.own ? 'Ask the office for its admissions policy, or to book a look round.' : 'Ask the office about admissions or to book a look round.';
  return `<section class="p-sec contact"><div class="p-sec-head"><h3>Get in touch</h3></div>
    <p class="p-note" style="padding:0 0 12px">${ask}${!s.email && s.web ? ' You’ll find their email on the school website.' : ''}</p>
    <div class="contact-links">${tel}${mail}</div></section>`;
}

function body(s: School, mode: Mode, home: LatLng | null) {
  const r = s.result;
  const of = ofsted(s.of);
  const last = s.d.find((x) => x.s === 'distance');
  const outsiders = s.d.find((x) => x.s === 'catchment' || x.s === 'all_offered' || x.s === 'firsts');   // the latest year, where there are no distances
  const yours = s.used ?? s.straight;
  const cz = s.cu ? 'Not checked' : !s.cz ? `None${/Catholic/.test(s.type) ? ', faith school' : ''}` : s.inC == null ? 'Not checked' : s.inC ? 'You’re in it' : 'Outside it';
  const first = s.d.find((x) => x.f != null);
  const sg = s.of?.safeguarding;
  const policy = s.own
    ? `${/academy/i.test(s.type) ? 'As an academy it sets' : 'It sets'} its own admissions policy. Check it for any faith, feeder or other priorities before applying.`
    : `Uses the council’s admissions policy: ${council(s.council).policy}.`;
  const notes = [s.note, ...s.d.filter((x) => x.n).map((x) => `${x.y}: ${x.n}`)].filter(Boolean).map(esc).join('<br>');
  const links = [
    home ? `<a href="https://www.google.com/maps/dir/?api=1&origin=${home[0].toFixed(5)},${home[1].toFixed(5)}&destination=${s.ll[0]},${s.ll[1]}&travelmode=walking" target="_blank" rel="noopener">Walking directions</a>` : '',
    s.web ? `<a href="${esc(s.web)}" target="_blank" rel="noopener">School website</a>` : '',
    s.of ? `<a href="${esc(s.of.link)}" target="_blank" rel="noopener">Ofsted reports</a>` : '',
    `<a href="${esc(s.src)}" target="_blank" rel="noopener">${s.src.includes('explore-education-statistics') ? 'DfE figures' : 'Council figures'}</a>`,
  ].join('');

  const ofBlock = s.of?.areas?.length
    ? `<div class="p-sec-head"><h3>${s.of.kind === 'card' ? 'Ofsted report card' : 'Ofsted by area'}</h3><span>Inspected ${mon(s.of.date)}</span></div>
       <div class="of-chips">${s.of.areas.map((a) => `<span><b>${esc(a[0])}</b> · ${esc(a[1].replace(' standard', ''))}</span>`).join('')}${sg ? `<span><b>Safeguarding</b> · ${esc(sg)}</span>` : ''}</div>`
    : `<div class="p-sec-head"><h3>Ofsted</h3></div><div class="of-grade"><span class="of-badge of-${of.tone}">${esc(of.head)}</span><span>${esc(of.sub)}</span></div>`;

  return `
  <div class="p-head">${r ? chip(s, mode) : ''}<h2 id="pTitle">${esc(s.name)}</h2>
    <p class="p-sub">${esc(s.place)} · ${esc(s.type.charAt(0).toUpperCase() + s.type.slice(1))}${s.pan ? ` · ${s.pan} places a year` : ''}</p></div>
  ${r ? `<div class="answer"><h3>${esc(headlineAnswer(s, mode))}</h3><p>${esc(r.label)}.</p></div>` : ''}
  <dl class="facts">
    <div><dt>${s.method === 'walking' && s.walk != null ? 'Your walk' : 'Your distance'}</dt><dd>${yours != null ? fmt(yours) : 'n/a'}</dd></div>
    <div><dt>Catchment</dt><dd>${cz}</dd></div>
    ${last || !outsiders
      ? `<div><dt>${last ? 'Last place, ' + last.y : 'Last place'}</dt><dd>${last ? (last.g === 'sib' ? 'Siblings only' : last.g === 'staff' ? 'Staff children only' : fmt(last.m)) : 'Not published'}</dd></div>`
      : `<div><dt>${outsiders.s === 'catchment' && outsiders.ia ? 'From outside' : 'Got in'}, ${outsiders.y}</dt><dd>${outsiders.s === 'all_offered' ? 'Everyone' : outsiders.s === 'firsts' ? (firstsOk(outsiders) ? 'All first choices' : `${outsiders.fo} of ${outsiders.f} first choices`) : `${outsiders.xa! - outsiders.xr!} of ${outsiders.xa}`}</dd></div>`}
    ${sg ? `<div><dt>Safeguarding</dt><dd class="${sg === 'Met' ? 'good' : 'bad'}">${esc(sg)}</dd></div>`
         : `<div><dt>Ofsted</dt><dd class="${of.tone === 'bad' ? 'bad' : of.tone === 'na' ? '' : 'good'}">${esc(of.short)}</dd></div>`}
  </dl>
  ${yearChart(s)}
  <section class="p-sec"><h3>How popular is it?</h3>
    <table class="tbl num"><thead><tr><th>Year</th><th>Applied</th><th>Places</th><th>Offered</th></tr></thead><tbody>
    ${s.d.map((x) => `<tr><td class="yr">${x.y}</td><td>${x.a ?? 'n/a'}</td><td>${x.p ?? 'n/a'}</td><td>${x.o ?? 'n/a'}</td></tr>`).join('')}
    </tbody></table>
    ${first ? `<p class="p-note">In ${first.y}, ${plural(first.f!, 'family', 'families')} put it as their first choice.${first.p && first.f! > first.p ? ' That’s more than it has places.' : ''}</p>` : ''}
  </section>
  <section class="p-sec">${ofBlock}</section>
  <div class="two"><div><h4>Admissions</h4><p>${policy}${notes ? '<br>' + notes : ''}</p></div>${s.addr ? `<div><h4>Address</h4><p>${esc(s.addr)}</p></div>` : ''}</div>
  ${contact(s)}
  ${sponsorsFor('profile', adAreasOf(s), s.urn).map(profileBlock).join('')}
  <div class="links">${links}</div>
  ${panelSponsors(s)}
  ${s.walkErr && s.method === 'walking' ? '<p class="p-note">Distances here are straight lines, because the walking-route service didn’t respond.</p>' : ''}`;
}
