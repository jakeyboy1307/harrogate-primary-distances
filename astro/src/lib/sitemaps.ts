// The sitemaps: one per area (its area page and every school page in it) plus one for the other pages, listed in
// sitemap.xml. Search Console's Pages report can be filtered by sitemap, so each area's indexing can be watched
// on its own. School and area pages carry the date their own council's data was last refreshed, so refreshing one
// council doesn't re-date every page on the site; other pages carry no date rather than a made-up one.
import { councilDate, dataDate } from './areas';
import { schoolPages } from './schoolpages';
import { AREA_INFO, type Area } from './specs';
import { townsOf } from './towns';
import { HOLIDAYS, holidayPage } from './holidays';
import { NAMED, NAMED_PAGE_CHANGED, namedPage } from './named';

export interface Entry { path: string; lastmod?: string }

export { dataDate };

// top-level pages: every .astro file in src/pages, less the ones kept out of search
const NOT_FOR_SEARCH = ['404'];
const topLevel = Object.keys(import.meta.glob('../pages/*.astro'))
  .map((f) => f.slice('../pages/'.length, -'.astro'.length))
  .filter((p) => !NOT_FOR_SEARCH.includes(p) && !p.startsWith('['))   // [town].astro: the town pages, in their area's sitemap
  .map((p) => (p === 'index' ? '' : `${p}/`));

// The last day [council]-school-holidays.astro changed in a way Google should see (titles, headings, wording).
// Bump it when you change that page, so every council's sitemap date moves and Google re-reads them.
const HOLIDAY_PAGE_CHANGED = '2026-12-16';   // links to the named holiday pages (Easter holidays 2027...)

export const SITEMAPS =['pages', ...(Object.keys(AREA_INFO) as Area[])];

export function sitemapEntries(name: string): Entry[] {
  if (name === 'pages') {
    const areaPages = new Set(Object.values(AREA_INFO).map((a) => a.page));
    // plus the school holiday pages ([council]-school-holidays.astro), one per council, dated the day their dates
    // were last checked against the council's own page, or the day the page itself last changed if that's later
    const holidayLastmod = (checked: string) => (checked > HOLIDAY_PAGE_CHANGED ? checked : HOLIDAY_PAGE_CHANGED);
    // the named holiday pages (lib/named.ts) are dated like them: the latest council check or the page's own change
    const latestCheck = HOLIDAYS.map((h) => h.checked).sort().at(-1)!;
    const namedLastmod = latestCheck > NAMED_PAGE_CHANGED ? latestCheck : NAMED_PAGE_CHANGED;
    const named = new Set(NAMED.map(namedPage));
    return [...topLevel.filter((p) => !areaPages.has(p) && !named.has(p)).map((path): Entry => ({ path })),
      ...NAMED.map((n) => ({ path: namedPage(n), lastmod: namedLastmod })),
      ...HOLIDAYS.map((h) => ({ path: holidayPage(h), lastmod: holidayLastmod(h.checked) }))]
      .sort((a, b) => a.path.localeCompare(b.path));
  }
  const area = AREA_INFO[name as Area];
  const lastmod = councilDate(area.council) ?? dataDate();
  return [
    { path: area.page, lastmod },
    ...townsOf(name as Area).map((t) => ({ path: t.page, lastmod })),
    ...schoolPages().filter((p) => p.area === name).map((p) => ({ path: `schools/${p.slug}/`, lastmod })).sort((a, b) => a.path.localeCompare(b.path)),
  ];
}
