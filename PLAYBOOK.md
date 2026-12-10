# The 60-point new-domain SEO playbook, applied to yorkshireschoolchecker.co.uk

Written 10 December 2026, from @ethanplusai's post of 9 December ("from DNS to instant traffic to the first
rankings"). Each of its 60 points is checked against the live site and the code, with what we'd do about it.

**The clock:** Reception applications close **Friday 15 January 2027**, five weeks from today. Anything that brings
parents in before then comes first. Things that only pay off in months come after.

**Who does what:**
- **Me:** code, scripts and data pulls I can do from here. Each one goes through the usual build, check, then your yes
  to ship.
- **You:** things only you can do: dashboards you sign in to (Cloudflare, Bing, GA4, Search Console screens with no
  API), new accounts, and posting under your name. I'll give click-by-click steps for each.
- **Done:** already in place, nothing to do.
- **Skip:** doesn't fit a local site for parents. The post is written for software products sold to developers and
  founders. Our readers are Yorkshire parents.

---

## Step 1 done: what Search Console says (pulled 10 December)

10 November to 8 December, through treg. Search Console hides rare searches for privacy, so the search-by-search
figures below cover only about 16,600 of the 37,400 impressions. The page totals cover all of them.

**The totals:** 186 clicks and 37,409 impressions, spread over 1,558 pages. Impressions went from almost nothing to
about 2,000 a day around 21 November, when the holiday pages were picked up, and have held there since. Clicks run at
6 to 17 a day. Average position has moved from about 13 to about 9.

| Page type | Clicks | Impressions | Pages seen |
|---|---|---|---|
| School holiday pages (16) | 53 | 25,530 | 16 |
| Area, town and council pages | 66 | 5,245 | 192 |
| School pages | 53 | 6,144 | 1,343 |
| Home page | 12 | 324 | 1 |

**Indexing is in very good shape.** All 58 sitemaps are submitted and Google read each one between 1 and 10 December,
1,912 addresses in all. 1,559 pages have had impressions, so they're indexed. I checked the other 353 one by one: 347
are indexed. The 6 that aren't are all school pages "Discovered, not yet crawled": Hill Top (Low Moor), Pearson,
Greystones, St Columba's (Dudley Hill), St Urban's (Moortown) and Mansel. A full check of all
1,911 pages (finished later the same day) found **only 3 "Crawled, not indexed"**: the Bessacarr town page and the
Oxenhope and Grange Lane school pages. They had impressions in November and were dropped after a recrawl around 1
December. Three out of 1,911 is no sign of a quality or duplicate problem, and Google agreed with our canonical on every
page. Point 59's worry hasn't come true; those three are worth a look when step 7 improves pages.

**What it shows:**

1. **The holiday pages get two-thirds of the impressions but hardly any clicks.** They show at position 7 to 9 for big
   national searches: "school holidays 2027" (721 impressions), "easter holidays 2027" (714), "february half term
   2027" (664), "half term 2027" (292), "may half term 2027" (284). They get about 1 click per 500. People searching
   that want the national answer, and see a Leeds or Hull page. That's a lot of free impressions that a better title
   could turn into clicks.
2. **Harrogate, the home patch, ranks worst of all.** "primary schools harrogate", "harrogate primary schools", "best
   primary schools in harrogate" and "school places harrogate" sit at **positions 49 to 69**, against 7 to 10 for
   the same searches about Leeds or Bradford. Knaresborough and Ripon are the same (47 to 60). This is the biggest single
   gap, and needs looking into before anything is changed.
3. **The catchment searches the site exists for are working in Leeds.** The Leeds page is the top page for clicks (24)
   and sits at 6 to 8 for "primary school catchment areas", "primary schools in my catchment area", "leeds school
   catchment areas" and "leeds primary school catchment area map". **York (12 to 14) and Sheffield (17 to 30) are
   on page 2** for the same searches, as are "roundhay primary school catchment area" (10.8, answered by the Leeds page
   rather than the Roundhay one) and "bramhope primary school catchment area" (17).
4. **Positions 11 to 30 (point 21):** outside the holiday pages, 277 searches with 596 impressions. Most are
   school names ("st peters primary school", "all saints primary school") that are about other schools of the same
   name, so they're worth little. The useful ones are in point 3, plus "what schools in harrogate have reception
   places available" (11.4).
5. **Question searches (point 20):** mostly holiday ones ("when is february half term 2027", "when do schools break up
   for christmas 2026"). The catchment ones are "what / which primary schools are in my catchment area" (4.8 and 14.2),
   "what primary school catchment am I in", and the Harrogate reception places one.
6. **Brand searches (point 19): none yet.** No search with the site's name had an impression. "school checker" had 11,
   at position 5.7. This is the line to watch once the posting in section 4 starts.

**Step 7 now has a list, in this order:** Harrogate's low ranking; holiday page titles, to win clicks on the national
searches; York and Sheffield catchment pages, to get them onto page 1; Roundhay and Bramhope catchment searches, to land
on the right page. The 6 unindexed school pages already have 7 to 12 pages linking to each (step 2), so they only need time.

---

## 1. Technical setup (points 1–17)

| # | The point | Where we stand | What we'd do | Who |
|---|---|---|---|---|
| 1 | One canonical host, every variant sent there in **one 301 hop** | Apex is canonical. `https://www` goes there in one 301. But `http://www` takes **two hops** (to `https://www`, then the apex). Addresses without the trailing slash (`/about`) and `/index.html` get a **307** (temporary), not a 301 | A Cloudflare redirect rule: any `www` address goes to `https://` apex in one 301, keeping the path. A second rule sends no-slash page addresses to the slash version with a 301. Then I re-check every variant with curl | You (steps from me), me to verify |
| 2 | Search Console as a Domain property, verified by DNS | Done: `sc-domain:yorkshireschoolchecker.co.uk` | Nothing | Done |
| 3 | Import into Bing Webmaster Tools from Search Console; use its AI Performance report | Done: site and sitemaps already in Bing (2 Dec) | Import the site and sitemaps from Search Console (about 2 minutes). Bing feeds ChatGPT search and Copilot, so this is where AI citations show first | You (steps from me) |
| 4 | IndexNow: key file, ping on every change | **Live since 10 Dec.** Key file `astro/public/bf8d8e4f….txt`. Each build writes `dist/indexnow-urls.json` (every sitemap address with its lastmod, or a hash of the text for the 18 undated pages). The Worker's daily 9am job (`worker/indexnow.js`) sends only new, changed and removed addresses, and records them only once IndexNow accepts. Tested locally against a fake receiver: first run sent all 1,911 (202), second run sent none, then exactly one changed and one removed page | Once live, the first 9am run sends all 1,911. Bing Webmaster Tools (point 3) then shows them under IndexNow | Me |
| 5 | One sitemap per template plus an index; submit each child | Done, and better than asked: an index with 58 sitemaps, one per area, so indexing can be watched area by area. All far under 50,000 URLs **Checked 10 Dec: all 58 submitted and read, 1,912 addresses.** Optionally split the holiday pages into their own sitemap so that template can be watched on its own | Done |
| 6 | `lastmod` only on meaningful change | Done: school and area pages carry their council's data date, holiday pages the date they were checked, other pages none | Nothing | Done |
| 7 | robots.txt allows indexed pages and lists the sitemap index | Done. Only `/admin` and `/api/` are kept out, which is right | Nothing | Done |
| 8 | Cloudflare AI crawler settings: blocking "Training" can block Googlebot and Bingbot | Pretending to be Googlebot, Bingbot, GPTBot, OAI-SearchBot, ClaudeBot and PerplexityBot all get the page. That's not proof, because Cloudflare checks real bots by their network | Look at **AI Crawl Control** in the Cloudflare dashboard and make sure search crawlers and AI *search* bots (OAI-SearchBot, PerplexityBot, Claude-SearchBot) are allowed. Whether to allow *training* bots is your call; I'd allow them, since being in the models is how ChatGPT learns to name the site | You (steps from me) |
| 9 | Self-referencing absolute canonical; canonical, sitemap and internal links match exactly | Canonicals look right (`https://…/knaresborough-primary-schools/`). Not yet checked across every page and link **Checked 10 Dec with `astro/scripts/audit-links.mjs`:** all 1,911 indexable pages have their own address as canonical; the sitemaps list exactly those 1,911 and match the live ones; no internal link lacks its trailing slash, goes through a redirect or hits a 404 | Done |
| 10 | Real `<a href>` links; pages within 3 clicks of home; 2+ internal links to each new page | Not measured **Checked 10 Dec:** every page is 3 clicks or fewer from home (22 at one click, 609 at two, 1,279 at three). School pages have a median of 8 pages linking in. Only Bradfield Dungworth has 1, because no other school is near enough to list it; it's indexed, so left as it is. No "click here" style link text anywhere | Done |
| 11 | WebSite and Organization markup on the home page, `alternateName`, `sameAs`, logo, crawlable favicon over 48px | WebSite and Organization are there with a logo; favicon has 48px and SVG versions. **No `alternateName`, and `sameAs` is empty** because the site has no profiles of its own yet | **10 Dec:** `alternateName` ("Yorkshire School Catchment Checker", "YSC") added to the WebSite and Organization, from `ALT_NAMES` in `astro/src/lib/brand.ts`. Still to do: fill `sameAs` as the profiles in point 27 go live, and run the Rich Results Test once live | Me |
| 12 | URL Inspection > Test live URL, compare with view-source | Pages are built as plain HTML, so what Google sees should match | Run live tests on one page of each template (home, area, town, council, school, holidays) and check the rendered HTML has the lists, answers and links | Me if the Search Console tool allows it, else you |
| 13 | No accidental `x-robots-tag` or `noindex` | No `x-robots-tag` header seen. `noindex` is only used where a page asks for it **Checked 10 Dec:** the only `noindex` pages are the 10 admin pages, as meant | Done |
| 14 | Core Web Vitals has no data yet; use PageSpeed lab data per template | Checked 10 Dec (see step 6 below): mobile performance 89–100 everywhere except /plan/ (66); accessibility, best practices and SEO 97–100 | Run PageSpeed Insights (mobile) on each template, fix anything that isn't green | Me |
| 15 | Crawl stats; verify bots by their published IPs | Not looked at | Read Settings > Crawl stats once: response codes (any 404 or 5xx spikes), how many pages a day Googlebot asks for | You (screenshot to me) |
| 16 | Request indexing: home first, then key pages | Site has been live since October; most pages should be found by now **Checked 10 Dec:** every council, holiday and town page is indexed. Only 6 school pages aren't (listed above); they get more links in rather than a request | Done |
| 17 | GA4 plus first-party analytics; an "AI assistants" channel group | GA4 is on. The admin already counts visits by source, including ChatGPT and Perplexity | In GA4, add a custom channel group with an "AI assistants" channel above Referral (chatgpt, perplexity, claude, gemini, copilot). Our own tracking now counts claude.ai, gemini.google.com and Copilot as their own sources (10 Dec) | You (GA4 steps from me); tracking done |

## 2. Watching Search Console, weeks 1–8 (points 18–24)

We're about eight weeks in, so all of these apply now rather than in sequence.

| # | The point | What we'd do | Who |
|---|---|---|---|
| 18 | Pages report by sitemap: "Discovered, not indexed" = not crawled yet; "Crawled, not indexed" = a quality or duplicate signal **Done 10 Dec:** 1,906 of 1,912 indexed, none "Crawled, not indexed" | Done |
| 19 | Brand regex, brand vs non-brand weekly | Regex for "yorkshire school checker" and misspellings ("yorkshire schools checker", "school checker yorkshire", "ysc") | Me |
| 20 | Question queries (who/what/why/how…): each becomes an H2 or a page | Pull them; add the ones not yet answered to the right page's questions, or give the big ones a page | Me |
| 21 | Queries at average position 11–30: improve the existing page first | Pull them per page, then strengthen those pages (title wording, an answer near the top, more internal links in). This is the quickest win before 15 January | Me |
| 22 | Search Console's Generative AI report, monthly | Check it once a month alongside Bing's AI Performance report (point 3) | You, or me through the report in point 60 |
| 23 | Rank trackers lag; Search Console is the truth | Already how we work | Done |
| 24 | React to the 28-day trend, not one day | Report on 28-day windows | Me |

Points 19–24 and 60 together make one **weekly report**: I'd set it up to run every Monday from Search Console, so
you get the same numbers each week without asking.

## 3. Brand and entity (points 25–28)

| # | The point | Where we stand | What we'd do | Who |
|---|---|---|---|---|
| 25 | A name nobody else uses | "Yorkshire School Checker" is descriptive, close to "school catchment checker" sites. Can't change it now, with the move to ukschoolcatchment.co.uk planned | Nothing now. Worth checking the UK name is clear before that move | Skip |
| 26 | ~5 pages: home, product, pricing, about, a "see it working" page; home title = brand + what it is | Done: home title is "Yorkshire School Checker: primary school catchment checker"; about, how places work and example plans all exist | Nothing | Done |
| 27 | Matching profiles everywhere, same name and description, in `sameAs` | **None yet** | Make a Facebook page (parents are there), an Instagram, and a LinkedIn page for the site, all with one name and the same one-line description, which I'll write. Then I add them to `sameAs` | You (accounts), me (wording, `sameAs`) |
| 28 | Talk about it where people browse; the name shows even without a link; judge by brand searches | Fits well: parents' Facebook groups, Mumsnet, local subreddits. GROWTH.md already plans the Facebook groups | See section 4. Judge it by the brand line from point 19 | You (posting), me (drafts) |

## 4. Where people already browse (points 29–44)

The post's 25 subreddits are almost all for founders and developers, so I'd swap them for the places Yorkshire parents
are.

| # | The point | What we'd do | Who |
|---|---|---|---|
| 29 | Reddit rules: read each sub's rules, say it's yours, don't post the same thing everywhere, answer for the first hour | Same rules, applied to the subs below | You |
| 30 | The 25 subreddits | **Swap for local ones:** r/leeds, r/sheffield, r/york, r/bradford, r/Harrogate, r/hull, r/Doncaster, r/huddersfield, r/yorkshire, plus r/UKParenting and r/AskUK for the "how do catchments work" side. I'll check each sub's rules and size, then draft one post per city in that city's own figures ("the last place at X went 0.09 miles in 2026"), spread over several days before 15 January. r/InternetIsBeautiful (free, no sign-up, a useful map) is the one big general sub that fits | Me (rules, drafts), you (posting) |
| 31 | Niche beats big: search the problem, sort by top of the past year | Search Reddit and Mumsnet for "catchment", "school place", "reception application" plus each city | Me |
| 32 | Answer threads that already rank in Google for the problem; no links, no DMs | Find the Reddit and **Mumsnet** threads that show for "[city] catchment" searches and draft a genuinely useful answer for each, naming the site only where it helps | Me (finding, drafts), you (posting) |
| 33 | Show HN: something people can try, no sign-up | Optional, after 15 January: "Show HN: I mapped every Yorkshire primary school's real admission distances". Good for a few strong links, not for parents | Later, you |
| 34–37 | dev.to, Medium, Hashnode; canonical caveats | Skip. Developer readers. If we write a "how I built it" piece, it lives on our own site first | Skip |
| 38 | LinkedIn groups: ask the admin, post the lesson not the link | Low fit. At most one post on your own LinkedIn | Skip |
| 39 | Indie Hackers: a milestone with real numbers | After offer day, as a write-up of the season | Later |
| 40 | Product Hunt | Skip: no fit with parents | Skip |
| 41 | Quora: answer fully, first two sentences, disclose | Some "how do catchment areas work in [city]" questions there rank. Draft five answers | Me (drafts), you (posting) |
| 42 | Stack Exchange | Skip: no fit | Skip |
| 43 | Niche Discords and Slacks: ask the admin, showcase channels only | The parents' version is **local Facebook groups, nursery and PTA groups**: already planned in GROWTH.md. Same rule: ask the admin first | You, with drafts from me |
| 44 | Short video demos, name on screen not URL | A 20–30 second screen recording: type a postcode, see the catchment school and the chances at each school. One per big city. For Facebook and Instagram reels and TikTok, where parents are. I can edit it in Tella once you've recorded it | You (record), me (edit, captions) |

## 5. Growth on X (points 45–55)

Parents choosing primary schools aren't on X in any number, so I'd **skip this section** for the site. Two pieces carry
over to Facebook and Instagram: put the link in the first comment rather than the post (point 49), and answer every
comment in the first hour (point 50).

## 6. Pages, in this order (points 56–60)

| # | The point | Where we stand | What we'd do | Who |
|---|---|---|---|---|
| 56 | Brand site first, until brand impressions and a home page index show | Done; we're well past this | Nothing | Done |
| 57 | ~10 commercial-intent pages: category, competitor alternative, vs, pricing | The council, area, town and holiday pages are our equivalent. There's no "vs" page. The rivals are catchment.school and schoolcatchmentchecker.co.uk | One honest comparison page, "School catchment checkers compared", showing what each one uses (councils' real figures, years covered, chances from your address). Low priority, after 15 January | Me, later |
| 58 | Expand into long-tail guides from question queries and page 2–3 queries | Ties to points 20–21 | Write what the Search Console data asks for, not guesses | Me |
| 59 | Programmatic SEO last, only with unique real data; one template, one sitemap; mind scaled content abuse | We started here, but it's real data: each school page has its council's own figures. The risk is the **140 town pages**, which share a template and lean on nearby schools | Use point 18's numbers. If town pages sit in "Crawled, not indexed", merge villages into their nearest town or add town-only facts | Me |
| 60 | Metrics: brand vs non-brand, indexed vs submitted, 11–30 movers, AI report, AI channel, Bing citations, signups | The pieces are spread across Search Console, GA4 and the admin | The weekly Monday report (end of section 2), with strategy report signups from the admin as the "leads" line | Me |

---

## Order of work

Before 15 January, the things that bring parents in or stop pages being missed:

1. ~~**Point 21 and 18: Search Console pull.**~~ Done 10 December, see above. Position 11–30 queries, question queries, indexed vs submitted per sitemap.
   This decides what to improve, so it comes first. (Me)
2. ~~**Points 9, 10, 13: link and canonical audit**~~ Done 10 December: nothing needed fixing. (Me)
3. ~~**Point 4: IndexNow**~~ Live since 10 December; first send at 9am on 11 December. (Me)
4. ~~**Point 11 and 17: schema `alternateName`, AI sources in our tracking.**~~ Done 10 December. (Me)
5. ~~**Points 1, 3, 8, 17: dashboard steps**~~ Done 10 December (by me, in your browser):
   - **Point 1:** two Cloudflare redirect rules. "WWW to root" sends any `www` address to the apex in one 301,
     keeping path and query. "Add trailing slash to pages" sends page addresses without a slash to the slash
     version with a 301 (not files, `/api`, `/admin` or `/cdn-cgi`). Checked with curl: every variant is one hop.
     Only `http://www` plus a missing slash takes two, and nothing links there. `/index.html` still gives a 307.
   - **Point 8:** AI Crawl Control blocks nothing. Last 7 days: OAI-SearchBot 13.8k requests, PerplexityBot 1.9k,
     BingBot 1.04k, Amazonbot 651, Googlebot 269, GPTBot 48, ChatGPT-User 40, ClaudeBot 1, all allowed. Training
     bots are allowed too; left as is.
   - **Point 3:** Bing Webmaster Tools already had the site and the sitemap index (submitted 2 December, all 58
     sitemaps read). Search data is still being prepared; AI Performance shows 0 citations so far.
   - **Point 17:** GA4 custom channel group "Channels with AI assistants": the default channels plus "AI assistants"
     (Source partially matches `chatgpt|openai|perplexity|claude\.ai|gemini\.google|bard\.google|copilot|deepseek|meta\.ai|grok|mistral`),
     placed above Referral. Pick it in reports from the channel group menu. GA4 now also has its own "AI Assistant"
     channel in the default group.
6. ~~**Point 14: PageSpeed** on each template.~~ Done 10 December. Mobile, live site, before the fixes:

   | Page type | Performance | First paint | Layout shift | Other scores |
   |---|---|---|---|---|
   | Home | 92 | 2.7 s | 0 | 100 |
   | Council (Leeds) | 89 | 2.8 s | 0 | 100 |
   | Area (East Leeds) | 91 | 2.8 s | 0 | accessibility 99: heading order |
   | Town (Armley) | 100 | 0.9 s | 0 | 100 |
   | School | 93 | 2.6 s | 0 | accessibility 97: fact box markup |
   | Holidays (Leeds) | 93 | 2.6 s | 0.05 | 100 |
   | Term dates | 92 | 2.6 s | 0 | 100 |
   | Areas | 91 | 2.8 s | 0 | 100 |
   | My plan | **66** | 0.9 s | **0.587** | 100 |

   Fixed:
   - **/plan/ layout shift.** The countdown, key dates, empty list and plan check are now written into the page
     for a first visit, so nothing jumps when the script runs (measured locally: 0.587 to 0 on mobile). A returning
     visitor's report card is shown before the first paint if reports were on last time; their shift is down to
     0.08 (under Google's 0.1), from the list itself drawing once the school data loads.
   - **Heading order** on the 53 area pages with one group of towns (h2 then h4; now h3).
   - **School fact box:** the Ofsted date was a `<span>` inside the `<dl>`; now a second `<dd>`.
   - **Cookie notice shown from the first paint.** Live re-check of /plan/ after the fix above: layout shift 0, score
     80, but the largest paint (4.3 s) was now the cookie notice text, which the script only showed once it had
     loaded. An inline script now shows it straight away (same test as `lib/consent.ts`); locally the largest paint
     moved to the first paint. Applies to every page, since the notice is often the largest text on a phone.
   - **Live after both fixes (mobile):** home 100 (everything drawn by 1.1 s); /plan/ 83, layout shift 0, but the
     lab still puts the cookie notice's paint at about 4.1 s. That's the lab's simulation, which counts everything
     that loaded before the notice painted, Google Tag Manager included. Left there: /plan/ isn't a search landing
     page, and the remaining lever is loading GTM later (your call, above).

   Not changed: the server answers in about 2 ms; first paint on mobile (about 2.7 s) is held up by Google Tag
   Manager (181 KB, 77 KB of it unused on our pages) loading beside the CSS and fonts. Loading it after the page has
   drawn would help, at the cost of missing some very short visits in GA4: your call. The footer logos could
   save 23 KB as WebP; small and lazy-loaded, so left.
7. **Point 21 fixes: done 10 December.** Search Console, 10 November to 9 December:
   - **Harrogate (positions 43 to 70).** Same template as the other area pages, so the gap was links: each council
     page is linked from all 1911 pages through the footer, but Harrogate from 78. Its searches are as big as a
     city's ("primary schools harrogate", "school places harrogate"). Fixed: the footer now has "Primary schools in
     the biggest towns" (Batley, Bridlington, Dewsbury, Halifax, Harrogate, Huddersfield, Keighley, Scarborough), each
     ranking 16 to 63, so each is linked from every page. The Harrogate title now leads with "Harrogate primary
     schools", and a new question answers "which Harrogate primary schools have Reception places available" from
     the latest year (51 of 67 took everyone, with the Harrogate town schools named).
   - **Holiday pages: no change.** They sit at position 7 to 9 for national searches ("easter holidays 2027",
     "february half term 2027") with 0.1 to 0.4% of searchers clicking. The titles and the snippets with the dates
     in them went live on 2 and 4 December, too recently to judge. Check again in the week of 4 January.
   - **York and Sheffield: no change.** "york primary school catchment areas" is at 8.6 and "sheffield primary
     school catchment" at 9.5, already on page 1; the broader "york school catchment areas" (16.5) and "catchment
     area sheffield" (16.4) are close. Both pages are linked from every page. Check again with the holiday pages.
   - **Roundhay and Bramhope: no change.** "bramhope primary school catchment area" now lands on the Bramhope
     school page, at 6.2. For Roundhay, Google shows the Leeds page (10.6) although the Roundhay school page is
     indexed (crawled 21 November); its title and headings already match the search. Check again in January.
8. **Points 30–32, 41: local Reddit, Mumsnet and Quora:** rules checked, posts and answers drafted, a posting
   calendar up to 15 January. (Me drafts, you post)
9. **Point 27: profiles** (Facebook page, Instagram, LinkedIn), then `sameAs`. (You, then me)
10. **Point 44: short demo videos.** (You record, I edit)
11. **Points 19–24, 60: the weekly Monday report.** (Me)

After 15 January: point 57 (comparison page), 33 (Show HN), 39 (Indie Hackers write-up after offer day), 59 (town
page clean-up if the numbers call for it).

Skipped as not fitting the site: 25, 34–38, 40, 42, 45–55.
