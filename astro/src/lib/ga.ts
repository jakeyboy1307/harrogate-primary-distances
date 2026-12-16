// Google Analytics events (GA4 G-NR6T0LHP0J, through the Tag Manager container in layouts/Base.astro). The tag reads
// gtag('event') commands from the data layer, so nothing has to change in Tag Manager. Five of these are marked as
// key events in GA4 (SEO.md section 12, plan item 3) so we can see which pages lead parents to use the checker:
//   postcode_search  a postcode or place searched on the checker
//   school_view      a school's details opened in the checker
//   plan_saved       a school added to "My plan"
//   report_signup    the strategy report sent
//   council_link     a click through to a council's own site (applying, catchment maps, term dates)
// Nothing here identifies anyone: never a postcode, only the council or area. Someone who turned Analytics off has
// Google's opt-out flag set (lib/consent.ts), so the tag drops these too; the site owner's browser sends nothing.
import { isOwner } from './consent';

type W = Window & { gtag?: (...a: unknown[]) => void };
export type GaEvent = 'postcode_search' | 'school_view' | 'plan_saved' | 'report_signup' | 'council_link' | 'reception_nudge';

export function gaEvent(name: GaEvent, params: Record<string, string | number> = {}) {
  if (isOwner()) return;
  try { (window as W).gtag?.('event', name, params); } catch { /* Analytics blocked */ }
}

// Clicks through to a council's site, from any page: every council we cover is on .gov.uk. Called once per page.
let watching = false;
export function watchCouncilLinks() {
  if (watching) return;
  watching = true;
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="http"]');
    if (!a) return;
    let host = '';
    try { host = new URL(a.href).hostname.replace(/^www\./, ''); } catch { return; }
    // councils only: not GOV.UK itself, Ofsted or the DfE's services
    if (!host.endsWith('.gov.uk') || /(^|\.)(service|ofsted|education|parliament)\.gov\.uk$/.test(host)) return;
    gaEvent('council_link', { link_domain: host, page_path: location.pathname });
  });
}
