// Plain one-paragraph answers at the top of a section, in the words parents ask the question. AI search tools quote a
// page's plain sentences, not its tables: on 2 December 2026 ChatGPT answered "which Harrogate primary schools are
// hardest to get into" from other sites' tables, with older figures, and never cited this site (SEO.md section 10).
import type { hardest } from './areas';
import { shortOf } from './schoolpages';
import { listOf } from './specs';

type Hard = ReturnType<typeof hardest>[number];
// lower case for use mid-sentence, with "0.27 mi" as "0.27 miles"
const prose = (s: string) => (s.charAt(0).toLowerCase() + s.slice(1)).replace(/(\d) mi\b/g, '$1 miles');

// "The hardest Harrogate primary schools to get into are Burton Leonard, Green Hammerton and Bishop Monkton. At
// Burton Leonard, 28 children applied for 10 places in 2026, and places went to only children in the catchment,
// within 0.27 miles."
export function hardestAnswer(hard: Hard[], place: string) {
  if (!hard.length) return '';
  const top = hard.slice(0, 3), first = top[0], name = shortOf(first.name);
  const lead = top.length === 1 ? `The hardest ${place} primary school to get into is ${name}.`
    : `The hardest ${place} primary schools to get into are ${listOf(top.map((h) => shortOf(h.name)))}.`;
  const counts = first.applied && first.places ? `${first.applied} children applied for ${first.places} places in ${first.year}, and` : `in ${first.year},`;
  return `${lead} At ${name}, ${counts} places went to ${prose(first.who)}.`;
}

// The year for a "hardest to get into" heading, when every school in it is from the same year
export function hardestYear(hard: Hard[]) {
  const years = new Set(hard.map((h) => h.year));
  return years.size === 1 ? [...years][0] : undefined;
}
