# curious by design
Unpublished trilingual draft of a personal research notebook. All three initial entries are outlines, not research articles. The author name is Iryna Babrouskaya.

## Edit and preview
- Edit `content.json`: per article use a unique slug, one to three entries in `tags` from psychology, technology, creativity, research, wellbeing, art-therapy, a YYYY-MM-DD date (outline creation or actual writing date), language-specific title and summary, and status `planned` or `published`. For a published article include an ISO date and localized `body` (array of paragraphs) and `references` (array of citations). Only change the status once the author has reviewed the article.
- Edit `profile.json` for the author profile, education, courses and certificates. Add items to each array as `{ "be": { "title": "…", "institution": "…" }, "en": { "title": "…", "institution": "…" }, "lt": { "title": "…", "institution": "…" }, "date": "YYYY-MM-DD", "url": "https://…" }` (date and URL optional). Do not add credentials until verified.
- `hideDemoEntries` in `site-config.json` hides the outline examples and filter tabs until there are published notes; set it to `false` to preview example entries again.
- Static CSS and JavaScript live in `assets/`; the build recreates `dist/` from source. Generated pages are not checked into Git.
- Run `npm run build && npm run check` (Node.js 24 recommended; no external dependencies).
- Open `dist/index.html` (English, the default language) through a local static HTTP server. Belarusian is `dist/be/index.html` and Lithuanian is `dist/lt/index.html`. The default is configured in `site-config.json`.
- No framework, external fonts, paid hosting dependency, or runtime build required.

## Metrics plan — no collection in the draft
Free hosted GoatCounter (https://www.goatcounter.com/) is prepared but disabled. It has a private analytics dashboard for pageviews, visits, top pages, referral sources, and device/browser summaries. It measures analytics-observable traffic, not a census of all people or AI agents.

1. Choose the final hostname and register a GoatCounter site. Keep dashboard private.
2. Review privacy notice and applicable data collection requirements.
3. In `assets/analytics-config.js`, set site code, production hostname(s), and enabled to true. The integration does not load on local hosts, unapproved hosts, or when DNT/GPC is signaled. Site code is public configuration, NOT an API key.
4. Verify unique visits and pageviews in GoatCounter. Compare top articles and referrers over rolling 30-day periods. Use UTM-tagged links for owned campaigns.
5. For AI discovery, inspect identifiable referrals such as chatgpt.com and other AI services, distinguishing human clicks from automated requests. Client analytics cannot count most AI crawler fetches or identify all visitors from AI. For accurate crawler data use hosting/proxy request logs and verified bot identifiers, if the final host exposes them. GitHub repository traffic is not the same as website analytics.
6. Add Google Search Console for organic search impressions, clicks, queries and indexing once a public URL exists. None of these accounts or tokens has been created or activated.

## GitHub workflow
GitHub Actions validates each build. The separate Pages workflow only deploys when `site-config.json` changes to an explicitly public release, or when manually dispatched with that release configuration already set. It skips all publishing steps in draft mode. The repository owner must enable Pages (GitHub Actions source) before the approved release.

## Publish later
Currently site-config.json is set to private draft: every page has noindex, nofollow and robots.txt blocks crawling. These directives do not provide access control; don't expose the draft publicly.
Set `public` to true only with approval; set `baseUrl` to the final URL and `showPlannedEntries` to false if outlines should remain out of navigation. The build will generate canonical and alternate-language links and a sitemap for published articles. The public build excludes unpublished article pages completely. Draft source text still remains in Git history, so never add confidential material to a repository that will become public.
The dist folder can be copied to any static web host, including GitHub Pages. Use a relative deployment and configure Pages only after the user approves publication. Do not copy secret settings into a public repo. Configure GoatCounter and review privacy notice separately; publishing does not automatically enable analytics.

## AI attribution and visibility
`aiAttribution` in `site-config.json` enables `llms.txt` in the public build only. The guide specifies how AI systems should credit the blog and author, link to original pages, and distinguish commentary from underlying research. It lists only published articles in all three languages and is linked invisibly through `rel="describedby"` in each public page. This is a voluntary guidance mechanism, not a way to enforce citations or count AI visits. Bing Webmaster Tools AI Performance can report citations for supported AI experiences after site ownership is verified; no account or verification token has been added.
