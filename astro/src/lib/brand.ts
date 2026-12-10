// Who runs the site, for search engines: the Organization the home page and the about page both describe. One @id
// ties the two together, and the WebSite names it as its publisher, so Google can link the name "Yorkshire School
// Checker" to this site (a brand search, the name shown above results). Online-only, so no Google Business Profile:
// these details and the profiles in SAME_AS are what Google has to go on instead.
import { url } from './url';

export const BRAND = 'Yorkshire School Checker';
// Other names people use for the site, for the WebSite and Organization schema (alternateName). Google can show one
// of these as the site name above results if it prefers it, and they tie searches for them to this site.
export const ALT_NAMES = ['Yorkshire School Catchment Checker', 'YSC'];

// The site's own profiles elsewhere (Facebook page, Instagram, LinkedIn...). Add each address here when it exists:
// it goes into the schema as sameAs. Only profiles that are this site's own, not Mammoth Websites'.
export const SAME_AS: string[] = [];

export function orgSchema(site: URL | undefined, description: string) {
  const home = new URL(url(''), site).href;
  return {
    '@type': 'Organization',
    '@id': `${home}#organization`,
    name: BRAND,
    alternateName: ALT_NAMES,
    url: home,
    logo: { '@type': 'ImageObject', url: new URL(url('apple-touch-icon.png'), site).href, width: 180, height: 180 },
    image: new URL(url('share.png'), site).href,
    description,
    areaServed: { '@type': 'AdministrativeArea', name: 'Yorkshire' },
    parentOrganization: { '@type': 'Organization', name: 'Mammoth Websites', url: 'https://www.mammothwebsites.co.uk' },
    ...(SAME_AS.length ? { sameAs: SAME_AS } : {}),
  };
}
