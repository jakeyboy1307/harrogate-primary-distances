// /llms.txt: a plain guide to the site for AI tools (llmstxt.org), built from the same lists as the sitemap so new
// councils, areas and term date pages appear by themselves. Added 2 December 2026 (SEO.md section 10).
import type { APIRoute } from 'astro';
import { url } from '../lib/url';
import { AREA_INFO, COVERED } from '../lib/specs';
import { HUBS } from '../lib/hubs';
import { HOLIDAYS, holidayPage } from '../lib/holidays';
import { NAMED, namedPage } from '../lib/named';
import { schoolPages } from '../lib/schoolpages';

export const GET: APIRoute = ({ site }) => {
  const abs = (path: string) => new URL(url(path), site).href;
  const hubs = Object.values(HUBS).sort((a, b) => a.name.localeCompare(b.name));
  const areas = Object.values(AREA_INFO).sort((a, b) => a.short.localeCompare(b.short));
  const text = `# Yorkshire School Checker

> A free school catchment checker for primary schools in ${COVERED}. Put in a postcode to see your catchment school and your chances of a Reception place at every primary school nearby, from the councils' own admissions figures: how far the last place went, or how many children from inside and outside the catchment got in, for up to four recent years.

- Covers ${schoolPages().length} primary, infant and junior schools. Free, with nothing to sign up for.
- Each school's page gives who got a place each year, its catchment area, places a year and latest Ofsted outcome.
- Each area page lists the hardest schools to get into, the ones that took everyone who applied, and the Outstanding ones.
- Figures are copied from each council's published admissions data (and the Department for Education's where a council publishes none). Families should check a school's own admissions policy before applying.

## Main pages

- [School catchment checker](${abs('')}): put in a postcode for your catchment school and your chances at every school nearby
- [How school catchment areas work](${abs('how-places-work/')}): the order councils fill places in, and how to read the figures
- [About](${abs('about/')}): who runs the site and where the data comes from

## Primary schools by council

${hubs.map((h) => `- [${h.name} primary schools](${abs(h.page)})`).join('\n')}

## Primary schools by area

${areas.map((a) => `- [${a.short} primary schools](${abs(a.page)}): ${a.name}`).join('\n')}

## Term dates and school holidays

- [Yorkshire school term dates](${abs('school-term-dates/')}): every council's half terms and holidays side by side
${NAMED.map((n) => `- [${n.name}](${abs(namedPage(n))}): every Yorkshire council's dates side by side`).join('\n')}
${HOLIDAYS.map((h) => `- [${h.name} term dates](${abs(holidayPage(h))})`).join('\n')}

## Optional

- [Sitemap](${abs('sitemap.xml')}): every school page, town page and area page
`;
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
