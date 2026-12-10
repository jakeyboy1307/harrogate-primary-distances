// The parts of /plan/ that don't need the school data: the countdown, the key dates and the "let's get started"
// check. The page writes them at build time for a first visit (no saved search) and the browser writes them again
// for the visitor's own search, so the first paint already has them at full size and nothing jumps down the page.
import { council, dateState, NUM, type Place } from './engine';
import { ICON } from './ui';
import { url } from './url';

type Saved = { place: Place } | null | undefined;
type Dates = ReturnType<typeof dateState>;

export function countdown(ds: Dates = dateState()) {
  const text = ds.phase === 'open' ? (ds.days === 1 ? 'day until forms close, on Fri 15 January' : 'days until forms close, on Fri 15 January')
    : ds.phase === 'closed' ? 'days until offer day, Fri 16 April' : 'Offers are out. Check your email from the council';
  return { num: String(ds.days), hideNum: ds.phase === 'offered', text };
}

// the four steps, with the one the visitor is on marked; width is the progress bar's
export function timeline(saved: Saved, ds: Dates = dateState()) {
  const cn = council(saved?.place.district);
  const step = !saved ? 0 : ds.phase === 'open' ? 1 : ds.phase === 'closed' ? 2 : 3;
  const steps = [
    ['Check your postcode', saved ? `We found schools near ${saved.place.label === 'your location' ? 'you' : saved.place.label}.` : 'See every school you could apply for.', saved ? 'Done' : 'Start here'],
    [`Visit and pick ${NUM[cn.prefs]}`, 'Book a look round, then rank what you liked in your list above.', 'You’re here'],
    ['Send the council form', `Apply online with <a href="${cn.apply}" target="_blank" rel="noopener">${cn.name}</a>, putting your schools in your order.`, 'Fri 15 January'],
    ['Offer day', 'You’ll hear which school has a place for your child.', 'Fri 16 April'],
  ];
  const html = steps.map(([h, p, flag], i) => {
    const state = i < step ? 'done' : i === step ? 'now' : '';
    const label = i < step ? 'Done' : i === step ? (i === 0 ? 'Start here' : 'You’re here') : flag;
    return `<li class="tl-step ${state}"><div class="tl-flag"><span class="tl-dot">${i < step ? '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6.5l2.5 2.5L10 3" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg>' : ''}</span>${label}</div><h3>${i === 0 && !saved ? `<a href="${url('')}">${h}</a>` : h}</h3><p>${p}</p></li>`;
  }).join('');
  return { html, width: `${Math.min(100, (step + 0.5) * 25)}%` };
}

// the plan check before there's a search to check
export const START_CHECK = `<h2>Let’s get started</h2><div class="check">${ICON.warnY}<span>Check your postcode first so we can tell you your chances at each school.</span></div>`
  + `<a class="btn" href="${url('')}" style="justify-self:start">Find my schools</a>`;

export const EMPTY_LIST = 'Your list is empty. Add schools from Find schools or from the list here.';
