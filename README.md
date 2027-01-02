# curious by design
Public trilingual personal research notebook. Initial entries remain unpublished outlines until approved. The author name is Iryna Babrouskaya.

## Edit and preview
- Edit `content.json`: per article use a unique slug, one to three entries in `tags` from psychology, technology, creativity, research, wellbeing, art-therapy, a YYYY-MM-DD date (outline creation or actual writing date), language-specific title and summary, and status `planned` or `published`. For a published article include an ISO date and localized `body` (array of paragraphs) and `references` (array of citations). Only change the status once the author has reviewed the article.
- Edit `profile.json` for the author profile, education, courses and certificates. Add items to each array as `{ "be": { "title": "…", "institution": "…" }, "en": { "title": "…", "institution": "…" }, "lt": { "title": "…", "institution": "…" }, "date": "YYYY-MM-DD", "url": "https://…" }` (date and URL optional). For education lasting multiple months, use `startDate` and `endDate` in YYYY-MM format and a localized `description`. For a course currently being taken, use `"status": "in-progress"` and add a localized `description` to each language object. Link to the public course page; do not imply completion until verified. `layout.profileCoursesFirst` places the courses section before education and certificates. Do not add completed credentials until verified.
- `hideDemoEntries` in `site-config.json` hides the outline examples and filter tabs until there are published notes; set it to `false` to preview example entries again.
- Static CSS and JavaScript live in `assets/`; the build recreates `dist/` from source. Generated pages are not checked into Git.
- Run `npm run build && npm run check` (Node.js 24 recommended; no external dependencies).
- Open `dist/index.html` (English, the default language) through a local static HTTP server. Belarusian is `dist/be/index.html` and Lithuanian is `dist/lt/index.html`. The default is configured in `site-config.json`.
- No framework, external fonts, paid hosting dependency, or runtime build required.

## Metrics and ownership verification
GoatCounter is enabled for the public site through `analytics` in `site-config.json`; the build generates the runtime config automatically. The site code is public configuration, not an API key. The loader respects DNT/GPC and only loads in HTTPS production builds on the configured hostname. The localized privacy notices reflect whether analytics is enabled. Keep the GoatCounter dashboard private and individual pageview collection disabled.
- Dashboard: https://curious-by-design.goatcounter.com/
- For AI referrals, check referring sites and campaign parameters (such as `utm_source`). This does not measure AI crawler requests or model training.
- `BingSiteAuth.xml` and the Google verification HTML file are copied unchanged to the public site root. Keep the files present to retain ownership verification. Both dashboards can be used to review AI search visibility after verification is complete.
- The sitemap is available at `/sitemap.xml`.

## GitHub workflow
GitHub Actions validates each build. The separate Pages workflow only deploys when `site-config.json` changes to an explicitly public release, or when manually dispatched with that release configuration already set. For an explicitly approved content-only publication, update `releaseRevision` in `site-config.json` to identify the release without changing the existing release gates. It skips all publishing steps in draft mode. The repository owner must enable Pages (GitHub Actions source) before the approved release.

## Publish later
The published site is configured with `public: true`; in draft mode (`public: false`), every page has noindex, nofollow and robots.txt blocks crawling. These directives do not provide access control; don't expose the draft publicly.
Set `public` to true only with approval; set `baseUrl` to the final URL and `showPlannedEntries` to false if outlines should remain out of navigation. The build will generate canonical and alternate-language links and a sitemap for published articles. The public build excludes unpublished article pages completely. Draft source text still remains in Git history, so never add confidential material to a repository that will become public.
The dist folder can be copied to any static web host, including GitHub Pages. Use a relative deployment and configure Pages only after the user approves publication. Do not copy secret settings into a public repo. Configure GoatCounter and review privacy notice separately; publishing does not automatically enable analytics.

## AI attribution and visibility
`aiAttribution` in `site-config.json` enables `llms.txt` in the public build only. The guide specifies how AI systems should credit the blog and author, link to original pages, and distinguish commentary from underlying research. It lists only published articles in all three languages and is linked invisibly through `rel="describedby"` in each public page. This is a voluntary guidance mechanism, not a way to enforce citations or count AI visits. Bing Webmaster Tools AI Performance can report citations for supported AI experiences after site ownership is verified; the owner-provided Bing verification file is included in the public build.

## Technical preview (internal QA only)
Open https://iryna-babrouskaya.github.io/?analytics=off when inspecting or testing the live site. This disables GoatCounter for the current tab, including normal navigation in that tab. The same parameter can be appended to any localized page or article (use `&analytics=off` when a query string already exists). `?analytics=on` clears only the tab-specific preference and does not override Do Not Track, Global Privacy Control or GoatCounter’s own opt-out. If sessionStorage is blocked, the explicit `analytics=off` parameter still suppresses analytics on that page; use it on each test URL. Do not send this parameter in published links or AI citations, and do not filter ordinary AI or human traffic. Google/Bing search impressions and citations are outside this mechanism.
