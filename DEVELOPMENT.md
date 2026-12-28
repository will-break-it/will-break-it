# Working on williwolff.com

The site is static, built with [Astro](https://astro.build) and deployed to Cloudflare Pages
(project `wwolff`). Node version: see `.nvmrc`.

```sh
npm ci
npm run dev      # http://localhost:4321, English at /, German at /de/
npm test         # builds into dist/, then runs the tests against the built site
npm run cv       # regenerates public/cv*.md and public/cv*.json from the Typst sources
npm run previews # redraws the link preview images, see below
```

To run the Pages Functions (`/api/enquiry`, `/mcp`, the Markdown answers) locally:
`npm run build && npx wrangler pages dev dist`.

## Where things live

| Path | What |
| --- | --- |
| `src/partials/<page>/*.html` | The sections of the home page (`home/`), the About page (`about/`), the project list on Work (`work/`), the lanes on Services (`services/`) and the brief form (`brief/`), one file per section. Both languages sit side by side as `<span lang="en">` and `<span lang="de">`; the build keeps one of them per page. |
| `src/components/Home.astro`, `About.astro`, `Brief.astro`, `Book.astro` | The pages built from those sections. `Book.astro` is the booking page. |
| `src/content/services/`, `src/content/work/` | Service pages and case studies as Markdown, one file per language: `<key>.en.md` and `<key>.de.md`. The build fails if a translation is missing. |
| `src/lib/site.ts` | Shared strings, URLs and the rate (read from `public/hire.json`). |
| `src/data/reviews.json`, `src/lib/reviews.ts` | "What others say" on the home page. `original` is word for word and never edited; `translation` is the same quote in the other language, shown with a label and the original behind it. The order in the file is the order on the page. `shownOn` (e.g. `"work/lace"`) also puts a quote under that case study or service page. |
| `src/data/llms.md` | The prose of `/llms.txt`. The list of pages and the project counts are added at build time. The German summary is built in `src/pages/llms.de.txt.ts`. |
| `public/` | Files served as they are: images, CV files, `hire.json`, `openapi.json`, `_headers`. |
| `src/components/Legal.astro` | Imprint and privacy notice, both languages. Update the privacy notice when the form, the mail route or the analytics change. |
| `src/components/Overview.astro` | `/services/`, `/work/` and their German twins: the lanes or the case studies, and on Work every project. |
| `public/js/moved.js` | Forwards old links into the former one-page site (`/#brief`, `/#cv` and so on) to the page that holds the section now. |
| `public/_headers` | Caching and security headers. The content policy names the two inline scripts of `Base.astro` by hash; `npm test` prints the new hash when one changes. |
| `public/_routes.json` | Paths answered without running the Pages Function (static assets). |
| `functions/`, `lib/` | Cloudflare Pages Functions: the brief endpoint, the MCP server, redirects and Markdown for agents. |
| `master-cv.typ`, `master-cv-de.typ` | The CV sources. The PDFs in `public/` are compiled from them with Typst. |

## Adding a case study or service page

1. Add `src/content/work/<key>.en.md` and `<key>.de.md` (or under `services/`) with the same
   front matter as an existing file. `slug` sets the URL and may differ per language.
   `title` is the heading on the page; `seoTitle` is the title in search results, in the words
   a client would type. `published` is the day a case study went online and stays as it is
   when `updated` changes.
   For an industry example, set localized `market` and `prompt` fields and add the key to one group in
   `src/components/IndustryLinks.astro`. The build checks group membership.
   An optional `cta` labels the project brief link. Set `brief` to an accepted project type.
   For a new type, update `lib/enquiry.js`, `lib/brief-mail.js`, the form, `public/openapi.json`
   and `src/data/llms.md`. The MCP tool uses the allowed values from the endpoint.
2. Link to it from other content as `@work/<key>` or `@service/<key>`; the build turns that
   into the right URL for each language.
3. `npm run previews` draws the page's link preview image.
4. `npm test`. The sitemap, `/llms.txt`, the language links and the Markdown twin
   (`<url without trailing slash>.md`) are generated and checked.

## Search engines

`robots.txt` names `/sitemap.xml`, which the build generates. After each production deploy the
workflow runs `scripts/indexnow.mjs`, which sends the sitemap URLs whose built file changed to
IndexNow (Bing and others). The key is the name and content of the `<32 hex>.txt` file in
`public/`; keep exactly one. The hashes of the last announced build live in the Actions cache,
so when it has expired every URL is sent once. A failed submission only warns.

## Light and dark

The site has two palettes. Both are lists of the same tokens at the top of
`src/styles/site.css`; no other rule names a colour, so a new rule works in both as long as it
uses the tokens. The dark list is written twice, once for a device that asks for dark and
once for a visitor who chose it, and `npm test` fails if the two differ or if a rule names a
colour directly.

The device decides until the visitor uses the switch in the header. The choice is kept in
`localStorage` under `theme` and applied by a one-line script in the head, before the page is
drawn. Choosing what the device asks for anyway removes the stored choice, so the page follows
the device again. Without scripts the switch stays hidden and the device decides. Print always
uses the light palette. The link preview images are light only.

## Design rules

The design was audited in November 2026 against the public Hallmark skill
(`nutlope/hallmark`, by hand: its lint script was not run). Will then chose per section
between the look before and after. `npm test` keeps the outcome:

- **First screen and career section: the earlier look.** The soft glows behind the first
  screen, the small labels in capitals ("Terms at a glance", "Building now", "Timeline"),
  middle dots in the career lines, arrows on the chips, and the brand teal on filled buttons.
  White on that teal is 3.7:1 in the light palette, under the 4.5:1 that WCAG asks for; this
  was shown and chosen. `--action` is the one place to change it.
- **Everywhere else: the audit's look.** No small label above a section heading, labels in
  sentence case, facts joined by words, commas or layout and not by middle dots, links to
  case studies underlined, no zoom on project pictures.
- The edge of a form field uses `--field-edge`, which holds 3:1 against the page.
- Nothing is collapsed unless scripts run: the head script sets `js` on `<html>`, and only
  `.js` rules close the roles in the career section. Each role opens with a real button.
- Motion names the property it changes, and all of it stops under `prefers-reduced-motion`.
- **The form moves after [transitions.dev](https://transitions.dev)** (November 2026). Its
  published rules sit unchanged under `t-*` classes at the end of `site.css`: menu dropdown,
  error state shake, text states swap, success check and panel reveal. Their settings are the
  motion variables in the first `:root` block, and `public/js/brief.js` reads its waiting
  times from the same variables. Size, colour and type stay with the components.
- A dropdown is a native `<select>` inside `.select`. It holds the value and is what a visitor
  without scripts sees, already in the page's look. `brief.js` hides it and puts a button and
  a list in its place (a select-only combobox: arrow keys, Home, End, Enter, Escape, typing).
  A new select in the form needs only that wrapper and the arrow icon.
- **After a brief is sent** the section becomes one screen: `brief.js` sets `is-sent` on
  `#brief`, which hides the section head, the form and its JSON twin and shows `#brief-sent`
  beside "What you get back". It names the address the reply goes to and the reference, with
  a button to copy it. Will chose this from four variants (November 2026). Errors still appear
  in `#brief-status` under the form.
- The header holds four links and one button, "Book a call". Under 941 pixels the links move
  into a menu that needs no script (`<details class="nav-menu">`). The German labels are
  longer; check 320 to 1300 pixels in both languages after changing the header.

## Titles, descriptions and link previews

Every page sets its own title, description, Open Graph and Twitter tags in
`src/layouts/Base.astro`. The home pages take theirs from `HOME` in `src/lib/site.ts`, a
service page or case study from its front matter. `npm test` holds each title to 65
characters and each description to 110 to 160, and fails if two pages share one.

The image a shared link shows is drawn per page: `public/social-preview.png` and
`.de.png` for the home pages, `public/og/*.png` for the rest. What a card says is decided in
`src/lib/previews.ts` (a case study shows its `facts.result`, a service its `facts.stack`;
About, Book and Brief have their own text in `PAGE_TEXT`; the overviews and legal pages
show the home card),
how it looks in `scripts/preview-card.mjs`. After changing a title, one of those facts or the
template, run `npm run previews` and commit the images with `scripts/previews.lock.json`;
`npm test` fails while a page and its image disagree. Drawing needs Playwright, which is
not a dependency of the site: `npm install --no-save playwright && npx playwright install chromium`.

LinkedIn, Slack and others keep a copy of the preview for days. To see a change at once,
run the URL through LinkedIn's Post Inspector.

## Before the brief form is live

- A way to send the brief emails, set as secrets of the Cloudflare Pages project. Either
  - **Cloudflare Email Service:** `CLOUDFLARE_EMAIL_TOKEN` (an API token with "Email Sending:
    Edit") and `CLOUDFLARE_ACCOUNT_ID`, plus `CONTACT_TO_EMAIL` set to a verified destination
    address of the account. Sending to such an address is free on every plan; it needs Email
    Routing on the domain. Any other recipient needs the paid Workers plan.
  - **Brevo:** `BREVO_API_KEY`, with the sender address verified in Brevo.

  If both are set, Cloudflare is used. Optional for both: `CONTACT_FROM_EMAIL`,
  `CONTACT_SENDER_NAME`. Without either, the endpoint answers 503 and the form falls back to
  email.
- `contact@williwolff.com` has to exist: in Cloudflare Email Routing, a rule that forwards it to
  the inbox. The site shows this address on every page (`SITE_ADDRESS` in `lib/enquiry.js`; a
  test fails if a page shows another one). Brief emails are marked by their subject,
  `[williwolff.com]`.

The email itself is built in `lib/brief-mail.js` (HTML: "A new brief came in.", then
budget, timeline and kind of project as three big figures in the form's words, what the
visitor needs, a reply button) and in `messageText()` in
`lib/enquiry.js` (plain text). Will chose the design from four variants in November 2026. It
is written for Gmail: tables, inline styles, no images. Gmail's Reply quotes this email under
the answer, so the visitor may see it; the button starts a fresh message without the quote.

`POST /api/enquiry` and `POST /mcp` send one email per valid request and need no sign-in,
because agents use them. `lib/enquiry.js` caps briefs at 5 per visitor per hour and 100 per
day and answers 429 beyond that (`BRIEF_LIMIT_PER_VISITOR_HOUR` and `BRIEF_LIMIT_PER_DAY`
change the numbers). The counters live in the Function's memory, so there is nothing to set
up, and they are approximate: each running copy of the Function counts for itself. If briefs
are ever abused beyond that, the next steps are a rate-limiting rule in Cloudflare (Security
rules) or counters in a shared store.

## Booking a call

`/book/` and `/de/termin/` book a free intro call or a paid working session. Prices, lengths and
working hours are at the top of `lib/booking.js` (`CALLS`, `HOURS`); the page reads the same
values. The flow is in `lib/booking-flow.js`, the endpoints under `functions/api/booking/`,
the page script in `public/js/book.js`. Tests: `tests/booking.test.mjs`, with stand-ins for
Google and Stripe.

There is no database: every booking is an event in Will's Google Calendar, with its state in
the event's private properties. A paid call is first written as a silent hold, then the
visitor pays on Stripe Checkout; the Stripe webhook turns the hold into the real event with
the guest and a Meet link (Google sends the invitation) or removes it when the payment
expires. The invitation carries a signed link back to the page to cancel (up to 24
hours before; Will refunds by hand if he wants to) or move the call.

Secrets for the Pages project:

| Name | What |
| --- | --- |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | OAuth client of type Desktop app, Calendar API on |
| `GOOGLE_REFRESH_TOKEN` | from `node scripts/google-refresh-token.mjs` |
| `GOOGLE_CALENDAR_ID` | where bookings go, `primary` if unset |
| `BOOKING_BUSY_CALENDARS` | comma separated calendars that count as busy; the one above if unset. Include `primary` and every calendar whose busy times should block slots, such as a work calendar shared with your Gmail |
| `BOOKING_HOLIDAYS` | holiday calendar whose days are closed; German public holidays if unset, `none` to skip |
| `STRIPE_SECRET_KEY` | restricted key: Checkout Sessions write (refunds are done by hand in the Dashboard) |
| `STRIPE_WEBHOOK_SECRET` | of the endpoint `https://williwolff.com/api/booking/stripe`, events `checkout.session.completed` and `checkout.session.expired` |
| `STRIPE_AUTOMATIC_TAX` | `1` once Stripe Tax is set up in the Dashboard; prices are then gross |
| `STRIPE_TAX_RATE` | instead of Stripe Tax: `txr_…` of an exclusive 19% DE VAT rate; prices in `CALLS` are net and VAT comes on top |
| `BOOKING_ORIGIN` | Preview only: the preview's address, e.g. `https://claude-project-thread-xt8ahi.wwolff.pages.dev` |
| `BOOKING_LINK_SECRET` | any long random string; signs the links in the invitation |

The notes to Will share the brief's mail secrets and the layout in `lib/mail-card.js`.
`lib/booking-mail.js` renders the booking details in Berlin time. The reply button starts
a fresh message so the guest does not receive quoted payment details. Plain text stays
available if rendering fails. Google Calendar sends the guest invitation separately.

To try it before merging, run the deploy workflow by hand on the branch (Actions → Deploy to Cloudflare Pages → Run workflow). It deploys a preview at `https://<branch with - for />.wwolff.pages.dev`, which reads the Preview secrets: use Stripe test-mode keys and a test-mode webhook to the preview there.
