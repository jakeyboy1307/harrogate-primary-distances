# SEO, links and outreach: getting Yorkshire to 1,000 search clicks a week

Written 12 November 2026. Follows on from GROWTH.md (11 November). The aim is to prove the model in Yorkshire, with
traffic that ad buyers will pay for, before the site moves to ukschoolcatchment.co.uk.

**The clock:** Reception applications close on **Friday 15 January 2027**, nine weeks from today. Offer day is
**Friday 16 April 2027**. Most of this year's searches happen between now and 15 January.

## 1. The audit

### Already in good shape

- Every school page and area page has its own title and description, a canonical link, breadcrumb, school and FAQ
  markup, and its own sitemap per area. Pages are small and fast.
- School page titles already match how parents search: "<school> catchment area, Ofsted and admissions".
- Council pages (Leeds, Sheffield and the others) went live yesterday, filling the city-search gap GROWTH.md found.

### Gaps found

| Gap | What parents type (Google's own suggestions, 12 Nov) | Status |
|---|---|---|
| **No page per town.** Knaresborough, Ripon, Otley, Ilkley and the like only appeared inside a district or constituency page | "primary schools in knaresborough", "best primary schools in ripon", "primary schools in otley west yorkshire", "best primary schools in ilkley", "primary schools in roundhay leeds" | **Built today:** 140 town pages |
| **School holidays and term dates.** The biggest searches we saw, every family with a school-age child, all year | "harrogate school holidays 2026 27", "school term dates north yorkshire 2027", "knaresborough school holidays", "<school> term dates" | Next build (section 3) |
| **Key dates** | "reception application 2027", "reception application deadline 2027", "school offer day 2027", "north yorkshire school application login" | Next build |
| **Secondary schools** | "harrogate grammar catchment area", "harrogate grammar catchment map", "secondary schools in knaresborough", "york secondary school catchment areas" | Expansion: plan it now |
| **"Best" and "Outstanding" lists** | "outstanding primary schools leeds", "best primary schools in yorkshire", "ripon primary schools ranking" | Next build |
| **Uniform** | "harrogate school uniform shop", "knaresborough school uniform shop", "<school> uniform" | A sponsor sale, not a page: see MONETISATION.md |

I couldn't get search volumes on 12 November. **They're now in section 9** (Serpstat's UK figures, pulled through
treg on 2 December). Search Console still gives the real numbers for our own pages.

### One technical problem to fix (on your Mac, not the site)

The project sits on the Desktop, which syncs to iCloud, and macOS has replaced about 9,400 of its files (mostly
`astro/node_modules`) with cloud placeholders. `npm run build` stalls waiting for them. It also explains the
"leeds 2.ts", "morley-primary-schools 2.astro" duplicates: those are iCloud conflict copies, not your files. The live
site is unaffected (Cloudflare builds from GitHub). Fix: move the folder out of Desktop (for example to
`~/Projects/`), or in Finder right-click the folder and choose **Keep Downloaded**. Today's build was done from a
copy outside iCloud.

## 2. Built today: town pages

140 new pages at addresses like `/knaresborough-primary-schools/`, one for every town, village or suburb parents
search by name. Towns that already head an area page (Harrogate, Wetherby, Keighley, Pontefract and so on) don't get
a second page, so pages don't compete with each other.

Each page:

- **Title:** "Primary schools in Knaresborough: catchments, Ofsted and places". **H1:** "Primary schools in
  Knaresborough". Suburbs name their city: "Primary schools in Roundhay, Leeds".
- **Lists** the schools in the town (within 1.5 miles of the centre for a town, 1 mile for a village, ¾ mile for a
  suburb) and the nearest others around it, with the same hardest-to-get-into table, took-everyone list and Ofsted
  list as the area pages.
- **Answers** eight questions in the words parents use: best primary schools in X, hardest to get into, how many
  schools, my catchment school, how to apply for September 2027, offer day, X school holidays, secondary schools.
  Each answer is built from that town's own figures and council, so no two pages say the same thing.
- **Links** both ways: area pages and council pages list their towns; each school page's breadcrumb now runs
  School checker › Harrogate › Knaresborough › St John's, with "See every primary school in Knaresborough".
- Joins its area's sitemap. 1,905 pages in all.

The towns are listed in `astro/src/lib/towns.ts`. To add one, add its name and centre (from postcodes.io).

## 3. What to build next, in order

1. **School holidays pages, one per council** (`/north-yorkshire-school-holidays/` and so on). The 2026–27 and
   2027–28 dates as a table, half terms, INSET-day note, an "add to calendar" file, and every school in the council
   linked. Each town page then gets "Knaresborough school holidays 2026/27" pointing there. These pages draw visitors
   all year, not just in application season, which is what makes ad slots sellable in March and July. Dates must be
   copied from each council's own page and checked by hand.
2. **"Apply for a Reception place, September 2027" and "Offer day 2027" pages**, with every council's deadline, login
   link and what happens next. Live by 20 November and late March.
3. **"Outstanding and hardest-to-get-into primary schools in <council>" pages**: lists parents and local papers
   both want. The data is already in the area pages.
4. **Share cards**: each town and school gets its own picture for WhatsApp and Facebook (GROWTH.md item 6). It
   matters more now that nurseries will be pasting links.
5. **Secondary schools, starting with Harrogate.** "Harrogate Grammar catchment area" is one of the most-suggested
   local searches. North Yorkshire publishes secondary catchments and allocations in the same files we already read.
   This doubles the audience (Year 6 parents apply by 31 October each year), so plan it for spring and launch by
   September 2027.
6. **Weekly, from late November:** Search Console. Pages that are shown but not clicked get better titles; questions
   people search that a page half-answers get answered properly.

## 4. Links: how the site earns trust with Google

No bought links, swaps or directory spam (GROWTH.md's rule). A link a parent might click is a link worth having.
Harrogate and Knaresborough first, then copy what works to the next area.

| Who | What to ask for | Why they'd say yes |
|---|---|---|
| **The Stray Ferret** (Harrogate's news site; it already runs nursery and school Ofsted stories) | A story: "The Harrogate district primary schools that are hardest to get into", with our 2026 figures, before 15 January | Ready-made local data story, with a deadline hook |
| **Harrogate Advertiser, Yorkshire Post** | The same story, cut for their patch | They run "hardest schools" stories every year |
| **Knaresborough, Ripon and Boroughbridge town councils; parish councils** (Killinghall, Pannal, Follifoot, Scotton…) | A line in their "Living here" or news page, or newsletter | A free, local tool for residents; councils like linking to useful things |
| **Family directories**: Harrogate & District Community Action's directory (hadca.org.uk), Mumbler Harrogate, North Yorkshire's Family Information Directory | A listing | Free and quick; they list services for families |
| **NCT Harrogate & District, local baby and toddler classes** | A mention in their newsletter or Facebook group | Their members are exactly the parents applying |
| **Estate agents** (Verity Frearson, Linley & Simpson, Hunters, Bridgfords and others in Harrogate and Knaresborough) | A link from their area guides and "schools near this home" notes | Useful to buyers; and they're the first sponsors MONETISATION.md wants. Ask for the link first, the sponsorship second |
| **Primary school websites** | A link on their "Admissions" page | Many schools link to the council's page already; ours shows their own figures |
| **Nurseries' websites and newsletters** (section 5) | A link on their "Starting school" page | Their parents ask them about school places every winter |

**Target by 15 January:** 20 real links from Harrogate-district sites, two of them from news sites.

## 5. Outreach: nurseries first

Nurseries are the best channel: every family with a child born between September 2022 and August 2023 is choosing a
school right now, and nursery managers get asked about it daily.

**The list:** `outreach/yorkshire-nurseries.xlsx`. Every nursery and preschool on Ofsted's register in the 15 councils
the checker covers, **1,493 in all** (215 in North Yorkshire, 213 in Leeds, 170 in Kirklees…), each with its address,
operator, Ofsted rating, places and **the page it should share** (its own town page where there is one). Links carry
`?from=nursery`, so the admin dashboard counts what nurseries send. Sheets:

- **Knaresborough and Boroughbridge** (12): phone numbers found for most, and email where published. Most nurseries
  don't publish an email, so **phone first and ask for the manager's email**.
- **Harrogate district** (38): Harrogate, Ripon, Pateley Bridge and Masham.
- **All Yorkshire** (1,493), and a **Summary** by council.

Not in the list: childminders (Ofsted doesn't publish their names) and nursery classes in schools (those schools are on
the site already; email the school office instead).

**Shortcuts to many nurseries at once:**

- **Chains:** Busy Bees (Kindercare: 5 in the Harrogate district), Partou (5), Kids Planet, Natures Little
  Learners, Happy Jays, Tiddlywinks. One yes from a regional manager reaches every branch.
- **Each council's early years team** keeps in touch with every setting in its area. Ask if they'll pass it on:
  worth trying, though councils are often careful about third-party sites.

**The email** (after a phone call, or cold if you have an address):

> **Subject:** A free tool for your parents applying for Reception
>
> Hi [name],
>
> I'm Jake, and I built a free website for families choosing a primary school. Put in a
> postcode and it shows every school nearby, whether you're in its catchment, and how far away the last child to get
> a place lived each year, from North Yorkshire Council's own figures.
>
> Applications for September 2027 close on 15 January, so a lot of your parents will be deciding now. Would you be
> happy to share it in your newsletter, on your parents' WhatsApp or Facebook group, or on your noticeboard? Here's
> the page for [Knaresborough]: [link from the sheet]. I can drop off a printed poster too.
>
> It's free, with no sign-up, and it doesn't collect anyone's details.
>
> Thanks, Jake
> [phone]

**On the phone (30 seconds):** who you are, the 15 January deadline, "can I send you a link for your parents?", get
the manager's name and email, send within the hour.

**Also worth a poster or a message:** children's centres and family hubs (Knaresborough Children's Centre, which hosts
Manor Early Years), toddler groups (often in church halls), libraries, baby and toddler class organisers, and local
parents' Facebook groups (ask the admin first; post as yourself; say you built it).

**Pace:** 10 to 15 nurseries a week, Knaresborough and Boroughbridge this week, then Harrogate, Ripon, York and Leeds.
Note who agreed in the sheet, and follow up a week later. In the first week of January, send everyone who agreed a
reminder: "One week left to apply".

## 6. The UK domain

Stay on yorkshireschoolchecker.co.uk until the model is proven: moving now would reset the trust Google is
building. When the UK version is ready, keep the same addresses (`/knaresborough-primary-schools/`,
`/schools/<name>/`) on ukschoolcatchment.co.uk and redirect every old address one-to-one (Cloudflare bulk
redirects), then use Search Console's Change of Address tool. Done that way, rankings carry over.

## 7. How we'll know

GROWTH.md's targets stand (300 search clicks a week by 15 January). New, from the admin dashboard and Search Console:

| By 15 January | Target |
|---|---|
| Town pages in Google's index | 100 of 140 |
| Town pages getting search clicks | 30 |
| Nurseries that agreed to share | 40 (10 in the Harrogate district) |
| Visits tagged `from=nursery` | 500 |
| Links from Harrogate-district sites | 20 |

## 8. School holiday pages: keeping them right

The 15 pages at `/<council>-school-holidays/` (data in `astro/src/lib/holidays.ts`) went live on 12 November 2026.
On 16 November the pages sitemap was resubmitted in Search Console and indexing was requested for all 15.

- **Each month (1st, 9am):** a scheduled task in the Claude app ("Re-check school holiday dates") re-reads every
  council's page, fixes any date that has changed, adds 2028 to 2029 once a council publishes it, updates each
  council's "checked" date and test-builds the site. It doesn't publish anything: it reports back and asks before
  committing. It runs while the Claude app is open, or the next time it's opened.
- **By itself:** a school year disappears from the pages, and from the town and area answers, once its summer
  holidays are over. Each page's sitemap date is its "checked" date, so Google re-reads a page after a re-check.
- **When the page itself changes** (titles, headings, wording), bump `HOLIDAY_PAGE_CHANGED` in
  `astro/src/lib/sitemaps.ts`: the sitemap then shows the later of that and each council's "checked" date.
- **Watch for:** "school holidays: … add the next one" in the build log means a council is down to one year.
  Councils usually publish the next year between January and the summer.

## 9. Search volumes: what's worth targeting (2 December 2026)

Real UK monthly Google searches from Serpstat, pulled through treg: about 470 searches, $0.24. Difficulty is
Serpstat's 0 to 100 score; under 15 is within reach for this site. The full list is
`outreach/keywords-2026-12-02.csv`. Monthly figures are a year's average: school searches peak from September to
January. **A figure of 1 means Serpstat doesn't track that wording, not that nobody searches it** ("harrogate grammar
school" shows 1, "harrogate grammar" 6,600).

### Worth targeting, in order

1. **Term dates (about 6,000 a month, all easy).** Parents type "term dates", not "school holidays".

   | Search | Monthly | Difficulty |
   |---|---|---|
   | sheffield term dates | 1,600 | 17 |
   | leeds term dates | 1,000 | 13 |
   | east riding term dates | 1,000 | 10 |
   | north yorkshire term dates | 720 | 7 |
   | york term dates | 590 | 15 |
   | rotherham, hull, kirklees, wakefield term dates | 390, 260, 260, 210 | 3 to 11 |
   | calderdale, doncaster, barnsley, bradford term dates | 170, 170, 140, 70 | 3 to 7 |
   | harrogate schools holidays | 210 | 2 |

   **Done 2 December:** the 15 council pages' titles, headings and breadcrumbs now lead with "<council> term dates".
   The addresses stay `/<council>-school-holidays/`, so nothing needs redirecting.

2. **"Primary schools in <place>"**: the area and town pages already target these. Keep titles in the same words.

   | Search | Monthly | Difficulty |
   |---|---|---|
   | primary schools in leeds, in bradford | 720 each | 14, 9 |
   | primary schools in sheffield, in hull | 590 each | 15, 11 |
   | schools in harrogate | 590 | 15 |
   | primary schools in york (4 wordings) | 480 each | 10 |
   | primary schools in wakefield, in barnsley | 390 each | 7, 6 |
   | harrogate primary schools | 320 | 10 |
   | primary schools in rotherham, in doncaster | 320, 260 | 5 |
   | primary schools in horsforth, pudsey, roundhay (Leeds) | 210, 170, 140 | 4 to 7 |
   | primary schools in wetherby, ripon, skipton | 110, 110, 90 | 3 to 5 |

3. **School names**: the school pages are the long tail. Grange Farm Primary Leeds 2,900, Hallam Primary Sheffield
   2,900, Greystones Sheffield 1,900, Whitecote, Bankside and Harehills (Leeds) 1,600 each, Meadowfield Leeds 1,300,
   Westfield Primary York 1,000. Mostly difficulty under 10. School page titles should keep the school's name first.

4. **Harrogate Grammar: 6,600 a month at difficulty 9**, the biggest local search found. Also "high schools in
   harrogate" 260, "harrogate secondary schools" 170, "harrogate grammar catchment area" 90. This is the case for
   bringing secondary schools (section 3, item 5) forward.

5. **Applying and offer day** (seasonal): "when to apply for primary schools" 1,000, "how do i apply for primary
   schools" 720 (difficulty 1), "how to apply for primary schools" 720 (9), "national offer day" 480 (4). For the
   "Apply for a Reception place" and "Offer day 2027" pages.

### Lower priority

- **National catchment searches**: "catchment area for schools" and its wordings 6,600, "check catchment area for
  schools" 1,900, "what schools are in my catchment area" 720, "catchment area checker" 590. Difficulty around 30
  and UK-wide: aim the home page at them now, and the UK site later.
- **"Best" and "outstanding" lists** are smaller than expected: best primary schools in Leeds 110, good primary
  schools in Leeds 140, best in Sheffield 110, York 70, Harrogate 30.
- **Not worth chasing**: "primary schools near me" (90,500) and "ofsted reports" (49,500) are national, and big
  sites and Google Maps own them.

## 10. AI search: where we stand (2 December 2026)

Checked through treg: 8 live ChatGPT answers (asked from the UK) and 5 Google AI Overviews, for the questions parents
ask, plus Cloudflare's AI Crawl Control page.

| Where | Questions | Cited us | Cited instead |
|---|---|---|---|
| Google AI Overviews | 5 | **1** ("how to check primary school catchment area North Yorkshire", beside both councils) | the councils, harrogateadvertiser.co.uk, schoolcatchmentchecker.co.uk, schoolatlas.co.uk, catchmentarea.co.uk |
| ChatGPT | 8 | **0** | the councils, schoolscores.co.uk, schoolsignal.co.uk, schoolfacts.uk, ukpropertyinsight.co.uk |

- **"Which Harrogate primary schools are hardest to get into?"** ChatGPT built its answer from schoolscores and
  schoolsignal tables, with 2025 figures (Coppice Valley "0.68 miles"). We have 2026 (everyone in catchment plus
  others within 1.22 miles).
- **"Is there a website where I put in my postcode and see my chances?"** ChatGPT named only the councils' catchment
  maps. That is exactly what the checker does.
- **Term dates and deadlines:** both cite only the councils. Don't expect AI citations there.
- **Crawlers are fine:** AI Crawl Control (Cloudflare) shows every AI crawler allowed. Last 7 days: Bingbot 229
  requests, ChatGPT-User 55, Claude 43, Perplexity 40. Worth a look: 183 unsuccessful requests, up from almost none.

**Done 2 December:**
- Every area, town and council page opens its "hardest to get into" section with a plain, dated answer
  (`astro/src/lib/answers.ts`), and the heading carries the year.
- The home page says what the site is in its opening line, the WebSite schema has a description, and a new first FAQ
  answers "Is there a website that shows my chances of getting a primary school place?"
- `/llms.txt`, built from the same lists as the sitemap (`astro/src/pages/llms.txt.ts`).

**Bing Webmaster Tools (done 2 December 2026):** imported from Search Console under the gmail Google account, which
verified it automatically. The sitemap didn't come across with the import (Search Console holds it under the Domain
property), so `https://yorkshireschoolchecker.co.uk/sitemap.xml` was submitted in Bing by hand. ChatGPT search leans
on Bing's index.

**Still to do (yours):** turn on Cloudflare Caching › Configuration › Crawler Hints. Then the news story in section 4:
Harrogate Advertiser is already a source Google's AI uses for "hardest Harrogate schools".

**FAQs folded into accordions (3 December 2026):** the home page's catchment section is now three illustrated
steps, with its five questions below as an accordion; area, council, term date and school pages show "Questions
parents ask" the same way (`astro/src/components/Faqs.astro`). Answers sit inside `<details>`, so they stay in the
HTML for search engines and the FAQPage schema still matches the page. The home page no longer lists every area
page; it links each council's page and `/areas/` instead. Watch the January re-check for any drop.

**Re-check in January:** the same questions through treg cost about $0.03 in all (ChatGPT $0.0028 each, AI Overview
$0.0015 each). Call slow ChatGPT checks with the CLI (`treg --json call cloro.ai-search.chatgpt.scrape`), not MCP:
MCP calls timed out and their answers expired before they could be read.

## 11. Search Console, first look (4 December 2026)

Search Console and Google Analytics are now connected in treg, so Claude can read them directly
(`google-search-console.performance`, property `sc-domain:yorkshireschoolchecker.co.uk`). Last 28 days:

| Pages | Impressions | Clicks | Click rate | Average position |
|---|---|---|---|---|
| Term dates (16) | 18,897 | 38 | **0.2%** | 8.3 |
| Area and town (154) | 3,614 | 50 | 1.4% | 15.2 |
| Schools (325) | 1,384 | 49 | 3.5% | 15.6 |
| Home | 267 | 11 | 4.1% | 9.0 |

Impressions went from almost none to about 2,000 to 2,600 a day from 21 November. **The term date pages show up
but don't get clicked.** The searches are mostly about one holiday, nationally worded: "easter holidays 2027" (625),
"school holidays 2027" (586), "february half term 2027" (581), "may half term 2027" (259). The old snippet promised
"half terms, Christmas, Easter and summer" without giving a single date.

**Changed 4 December:**
- Term date pages: the description now gives the next holidays' dates ("Christmas 21 Dec–1 Jan, Feb half term
  15–19 Feb, Easter 5–16 Apr…"), worked out from `lib/holidays.ts` on each build, and the title is shorter
  ("Leeds term dates 2026-27 & 2027-28: school holidays"). Check the click rate in early January; at position 8 it
  should be 2% or more.
- Titles: Base adds " · Yorkshire School Checker" only when the whole title fits in 65 characters. School, town and
  area titles drop their filler ending (", map and Ofsted") when they're too long.
- Descriptions: written to fit 160 characters; Base ends any longer one at its last whole sentence or clause.
- Home page: titled "Yorkshire School Checker: primary school catchment checker", with an Organization (logo, Mammoth
  Websites as parent) linked to the WebSite schema, shared with the about page (`lib/brand.ts`). Add the site's own
  social profiles to `SAME_AS` there as they're made.
- No Google Business Profile: Google doesn't allow them for online-only businesses.

## 12. Search Console, GA4 and keyword gaps: the next plan (16 December 2026)

Pulled through treg today: Search Console (17 November to 14 December), GA4 (16 November to 15 December), UK search
volumes from Google Ads data (DataForSEO, December 2025 to November 2026 average) and Serpstat, and live Google
results for three searches. Cost about $0.12. The figures are in `seo/keywords-2026-12-16.csv`.

### Where we are

| Last 28 days | Clicks | Impressions | Click rate | Position |
|---|---|---|---|---|
| Whole site | 227 | 45,605 | 0.5% | about 9 |
| Term date pages (16) | about 65 | about 31,000 | 0.2% | 8 to 10 |
| Everything else | about 160 | about 14,600 | 1.1% | |

* **Growth has stalled.** Impressions peaked at about 2,600 a day on 23 to 25 November and have drifted to 1,400 to
  1,800. Clicks are flat at 5 to 16 a day. The last 14 days had 119 clicks against 108 in the 14 before.
* **The 4 December holiday snippets didn't work.** Term date pages ran at 0.2% before and 0.2% after. The cause is not
  the wording: people typing "easter holidays 2027" want one answer, and Google shows them a single council's page.
* **GA4:** 271 organic sessions, 55% engaged, average 8.8 minutes. Holiday visitors view **1.0 pages** and leave:
  nothing on those pages sends a parent of a 3 or 4 year old to the checker. **GA4 has no key events at all**, so
  nothing tells us which pages lead to a postcode search, a saved plan or a report signup.
* **Catchment searches work; "primary schools in X" doesn't.** "primary school catchment areas", "what primary schools
  are in my catchment area", "leeds school catchment areas", "kirklees school catchment areas" all sit at 5 to 10. But
  the plain listing searches sit at 30 to 80 almost everywhere, cities included: primary schools in harrogate (72),
  harrogate primary schools (61), best primary schools in harrogate (53), leeds primary schools (40), primary schools
  in york (77), bradford primary schools (56), schools in keighley (47).

### What the keyword research found

**1. Named holidays are the biggest searches we touch, by far.** UK monthly average, then the November peak:

| Search | Monthly | November | Our position | Who ranks now |
|---|---|---|---|---|
| easter holidays 2027 | 40,500 | 90,500 | 8.2 | school PDF calendars, calendar sites, one Hampshire page |
| february half term 2027 | 27,100 | 74,000 | about 8 | same kind of sites |
| may half term 2027 | 18,100 | 27,100 | about 8 | same |

We're on page 1 by accident, with a Leeds or Bradford page. The results above us are weak: no council, no gov.uk, two
PDFs. A page built for each holiday, answering "when is it in Yorkshire" first, should go top 5 and win Yorkshire
searchers' clicks, because Google already shows them local results.

**2. Secondary schools: about 30,000 searches a month we have no page for.**

| Search | Monthly |
|---|---|
| ripon grammar, allerton grange (Leeds) | 6,600 each |
| harrogate grammar (2 December figures) | 6,600 |
| st aidans harrogate | 2,400 |
| secondary schools in leeds, high schools in leeds | 1,300 each |
| secondary schools in sheffield, high schools in sheffield | 1,300 each |
| secondary schools in bradford | 720 to 880 |
| secondary schools in hull | 720 |
| secondary schools in york, ermysteds | 480 each |
| secondary schools in middlesbrough, in huddersfield | 390 each |
| secondary schools in doncaster, barnsley, wakefield, harrogate, rotherham | 320, 210, 170, 170, 140 |

The "secondary schools in Leeds" results are allschools.co.uk postcode lists, a Facebook answer and findmyschool. One
rival with our model, schoolbound.uk ("Leeds secondary schools: catchments & admissions"), is at 5. Easy to beat with
real allocation figures. Secondary offer day is **1 March 2027**, and applications open in September.

**3. Smaller gaps worth a page each:**

| Topic | Searches | Monthly |
|---|---|---|
| Nurseries | nurseries in leeds, york, harrogate | 590, 320, 320 (and £3 to £8 a click to advertisers) |
| Private schools | private schools in leeds, york, sheffield, harrogate, yorkshire | 590, 590, 480, 390, 390 |
| Starting school | reception class age | 1,000 |
| Offer day | national offer day | 480 (1,900 in March) |
| Moving school | changing schools, moving schools | 590, 390 |
| Best lists | best primary schools in leeds, sheffield, york | 110, 110, 70 |
| Catchment tools | what schools are in my catchment area, catchment area checker | 720, 590 (we're at 5 to 9) |

**Not worth chasing:** "primary schools near me" (we get 102 impressions at 8.7 and no clicks: Google's map pack
takes them), "school appeals" and other national how-to searches with no local angle.

### Why "primary schools in Harrogate" ranks 60 to 70

The live results (from Harrogate, today): Google's map pack of three schools, then locrating, Western Primary's own
site, allschools, the NHS school codes list, Rossett Acre, St Joseph's, snobe ("Best Primary Schools in Harrogate"),
Willow Tree, ISC. "People also ask" is all **"What are the top 10 primary schools in Harrogate?"** and the related
searches are "top 10 / top 20 / list of primary schools in harrogate".

Two things stand out. Searchers want a **ranked list of Harrogate town's schools**; our page is the whole district
("from Knaresborough to Ripon", 67 schools) and leads with catchments. And the sites above us are national
aggregators with years of links. The 10 December footer links need two to three more weeks to show; check on 5
January before changing more. The same pattern (catchment wording, no "best" list, district not town) explains the
other cities' 30 to 80 positions.

### The plan

**Before 15 January (Reception deadline). Me to build, you to approve.**

1. **One page per named holiday:** `/easter-holidays-2027/`, `/february-half-term-2027/`, `/may-half-term-2027/`,
   built from `lib/holidays.ts` like `/school-term-dates/`. Title "Easter holidays 2027: dates for every Yorkshire
   council". First line answers it: "Most Yorkshire schools break up on [day] and go back on [day]", then the table
   of 15 councils with the odd ones highlighted, the bank holidays, and a link to each council's page. Each council
   page links up to them with the holiday's name as the link text. Later add October, Christmas and summer 2027.
   *Aim:* term date click rate from 0.2% to 2%; 30 to 60 more clicks a day by February.
2. **Give holiday visitors somewhere to go.** On every term date page, a box near the top: "Child starting school in
   September 2027? Applications close 15 January. Check your catchment" with the postcode box. They are parents, and
   today 100% of them leave after one page.
3. **GA4 key events.** Send `postcode_search`, `school_view`, `plan_saved`, `report_signup` and `council_link` from
   the code our own tracking already uses (`lib/track.ts`), and mark them as key events in GA4 (you, two minutes; I'll
   give the clicks). Without these we can't tell which pages earn their keep.
4. **Quick title fixes where we're on page 1 with no clicks:**
   * Middlesbrough council page: shown 35 times at 4.8 to 7.1 for "middlesbrough school admissions" and "school
     admissions middlesbrough", no clicks. Add "school admissions" and the 15 January deadline to its title.
   * "carlton primary school selby": 83 impressions at 7.2, no clicks. Check the school page's title names Selby
     (there are two Carlton Primaries).
   * "roundhay primary school catchment area": Google still shows the Leeds page (10.6). Add a line on the Roundhay
     town page and the Leeds page pointing to the Roundhay school page by its full name.
5. **"Best and hardest to get into" block on the Harrogate, York and Sheffield pages first** (a test before rolling
   out): a numbered list headed "Top primary schools in Harrogate: Ofsted and places", Harrogate town schools first,
   answering the "top 10" question in its own words. Title to "Primary schools in Harrogate: best schools,
   catchments and places". Compare these three with Leeds and Bradford (left alone) over four weeks.

**January to March.**

6. **Secondary schools, Leeds, Sheffield and Harrogate first**, live before 1 March offer day: a council page each
   ("Secondary schools in Leeds: catchments, places and Ofsted"), then a page per school, starting with the big
   searches (Harrogate Grammar, Ripon Grammar, Allerton Grange, St Aidan's). Ripon Grammar and Ermysted's need a
   plain note on their entrance tests. The DfE applications and offers file we already read covers secondary schools
   too; North Yorkshire publishes secondary allocations in the same files. All Yorkshire by September 2027, when Year
   6 parents apply.
7. **Offer day 2027 page:** primary (16 April) and secondary (1 March), each council's login, what a waiting list
   is, and each council's appeal deadline. Live by mid February.
8. **Nursery pages** from the Ofsted nursery list already built for outreach (1,493 settings): "Nurseries in
   Harrogate: Ofsted ratings and places", one per town. Cheap to build, it gives nurseries a reason to link to us
   (point 11), and nursery searches carry the highest ad prices we've seen.

**Spring onwards.**

9. **Private schools** per council from GIAS (independent schools are in the same register). About 2,400 searches a
   month and schools that advertise.
10. **Starting school guides:** "reception class age", summer born children, deferring a place, moving school mid
    year. One page each, written from what Search Console shows people asking.
11. **Links stay the limit on the head searches.** Everything in section 4 still applies. New hooks: the secondary
    offer day story ("hardest Leeds secondary schools to get into") for 1 March, and the nursery pages.

### How we'll know (check on 5 January, 2 February and 2 March)

| Measure | Now | By 2 March |
|---|---|---|
| Search clicks a week | about 55 | 300 |
| Term date pages' click rate | 0.2% | 2% |
| Named holiday pages: position for "easter holidays 2027" | 8 (council page) | top 5 |
| "primary schools in harrogate" | 72 | top 20 |
| Pages per session from term date pages | 1.0 | 1.3 |
| GA4 key events recorded | none | all five |
| Secondary pages live | 0 | Leeds, Sheffield, Harrogate and their schools |

**Built 16 December (plan item 1):** `/february-half-term-2027/`, `/easter-holidays-2027/` and `/may-half-term-2027/`,
from `lib/named.ts` and `components/NamedHoliday.astro`. Each opens with the answer, then every council side by side,
a "starting school in September 2027?" box, links to the other holidays and every council's page, and FAQ markup.
Linked from the footer (every page), the term dates hub and each council's term dates page. They're in
`sitemap-pages.xml` dated 2026-12-16 (with the council pages, which now link to them), so the daily IndexNow job sends
them. To add another (October half term 2027, Christmas 2027, summer 2027): one entry in `NAMED` and a two-line page file.

Later the same day the holiday pages were redesigned for scanning: a "pick your council" box at the top (remembered
across the three pages), a card per set of dates, a calendar strip and a colour coded table.

**Built 16 December (plan items 2, 3 and 4):**
* **Item 2:** `components/ReceptionBox.astro`, a postcode box that follows the Reception year: a countdown to
  15 January, then offer day (16 April), then a plain "choosing a school" box. It sits beside the title on the 15
  council term date pages (after this year's dates below 1100px wide, so the dates stay first) and on the holiday
  pages. It sends the postcode to the checker (`/?pc=`) and works without JavaScript.
* **Item 3:** `lib/ga.ts` sends `postcode_search`, `school_view`, `plan_saved`, `report_signup` and `council_link` (a
  click to any council's .gov.uk site), plus `reception_nudge` from the new box. To do in GA4: mark the first five as
  key events (Admin, Events, star each one once it has appeared).
* **Item 4:** Middlesbrough's title is now "Middlesbrough school admissions 2027: primary catchments and places", with
  the 15 January deadline in its description. A school whose name is shared now has its post town in its description
  ("Carlton Primary School, Selby, near Goole"). Every town page with a school named after it asks "Where is the
  Roundhay Primary School catchment area?" and links to that school by its full name; the Leeds page links it too.
