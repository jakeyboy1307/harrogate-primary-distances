// One page per named holiday (/easter-holidays-2027/, /february-half-term-2027/, /may-half-term-2027/): every
// Yorkshire council's dates for that one break, side by side. Built from lib/holidays.ts, so the monthly date check
// keeps them right too.
//
// Why (SEO.md section 12, 16 December 2026): "easter holidays 2027" is searched about 40,500 times a month in the UK,
// "february half term 2027" 27,100 and "may half term 2027" 18,100. Google already showed one council's page for them at
// position 8, and 0.2% of searchers clicked: they wanted that holiday, not one council's whole year. These pages
// answer the search itself.
//
// To add a page: add an entry below and a two-line file in src/pages named after its slug (see easter-holidays-2027.astro).
import { BANK, HOLIDAYS, christmas, day, easter, holidayPage, nextWeekday, prevWeekday, short, type Holidays, type Year } from './holidays';

type Span = [string, string];
export type Which = 'oct' | 'christmas' | 'feb' | 'easter' | 'may';

export interface Named {
  slug: string;      // "easter-holidays-2027"
  which: Which;
  year: string;      // the school year it falls in: "2026 to 2027"
  name: string;      // "Easter holidays 2027"
  short: string;     // "Easter", for sentences: "the Easter holidays", "Easter 2027"
  kind: 'holidays' | 'half term';
}

export const NAMED: Named[] = [
  { slug: 'february-half-term-2027', which: 'feb', year: '2026 to 2027', name: 'February half term 2027', short: 'February half term', kind: 'half term' },
  { slug: 'easter-holidays-2027', which: 'easter', year: '2026 to 2027', name: 'Easter holidays 2027', short: 'Easter holidays', kind: 'holidays' },
  { slug: 'may-half-term-2027', which: 'may', year: '2026 to 2027', name: 'May half term 2027', short: 'May half term', kind: 'half term' },
];

// The last day the named pages changed in a way Google should see; their sitemap date is this or the latest council
// check, whichever is later. Bump it when you change NamedHoliday.astro's wording.
export const NAMED_PAGE_CHANGED = '2026-12-16';

export const namedPage = (n: Named) => `${n.slug}/`;
export const namedBySlug = (slug: string) => NAMED.find((n) => n.slug === slug)!;
// the named pages for a council's school year, for links from its own page
export const namedFor = (yearLabel: string) => NAMED.filter((n) => n.year === yearLabel);

const spanOf = (which: Which, yr: Year): Span =>
  which === 'easter' ? easter(yr) : which === 'christmas' ? christmas(yr) : yr[which];

export interface CouncilBreak {
  h: Holidays;
  span: Span;        // the weekdays off, bank holidays included
  lastDay: string;   // the last school day before it
  back: string;      // the first school day after it
}

// Each council's dates for one named holiday, in the order of the councils' names
export function breaksFor(n: Named): CouncilBreak[] {
  return HOLIDAYS.map((h) => {
    const yr = h.years.find((y) => y.label === n.year);
    if (!yr) return null;
    const span = spanOf(n.which, yr);
    return { h, span, lastDay: prevWeekday(span[0]), back: nextWeekday(span[1]) };
  }).filter((x): x is CouncilBreak => !!x).sort((a, b) => a.h.name.localeCompare(b.h.name));
}

export interface Group { span: Span; lastDay: string; back: string; councils: Holidays[] }

// The councils that share the same dates, the biggest group first
export function groupsFor(n: Named): Group[] {
  const m = new Map<string, Group>();
  for (const b of breaksFor(n)) {
    const k = b.span.join();
    if (!m.has(k)) m.set(k, { span: b.span, lastDay: b.lastDay, back: b.back, councils: [] });
    m.get(k)!.councils.push(b.h);
  }
  return [...m.values()].sort((a, b) => b.councils.length - a.councils.length || a.span[0].localeCompare(b.span[0]));
}

// the bank holidays inside or touching the break, e.g. Good Friday and Easter Monday
export function banksIn(n: Named): [string, string][] {
  const groups = groupsFor(n);
  const from = groups.map((g) => g.lastDay).sort()[0], to = groups.map((g) => g.back).sort().at(-1)!;
  return (BANK[n.year] ?? []).filter(([d]) => d > from && d < to);
}

// "Calderdale, Leeds and York"
export const names = (hs: Holidays[]) => {
  const xs = hs.map((h) => h.name);
  return xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`;
};

// "Friday 26 March to Friday 9 April 2027, back on Monday 12 April"
export const spanText = ([a, b]: Span) => `${day(a, false)} to ${day(b)}`;
export const whenText = (g: Group) => `${spanText(g.span)}, back at school on ${day(g.back, false)}`;

export { holidayPage };
