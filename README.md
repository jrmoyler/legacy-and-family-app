# The Compassion Hub — App

The home for **Pamella Grear’s** A Cup of Compassion series, free reading,
legacy tools, and a moderated public wall of compassionate messages.

**Build it. Document it. Pass it on.**

Published by Pam Grear Publishing LLC, Columbus, Ohio.

> **Two names, on purpose.** *The Compassion Hub* is the app — what the reader
> opens, installs, and navigates. *A Cup of Compassion* is the series and the
> publishing imprint it carries, and it stays on every book footer, disclaimer,
> and copyright line, because that is what is printed inside the editions
> themselves. In code that split is `BRAND.app` / `BRAND.appFull` versus
> `BRAND.name`.

---

## What this is

A responsive web app with no frontend build step or runtime dependencies.
Static HTML/CSS/ES modules are paired with one Supabase Edge Function for the
moderated public message wall and two Vercel functions for Stripe Checkout.

It is a real web app at every width, not a phone mockup: the page scrolls
normally, layouts reflow, and desktop gets a persistent sidebar instead of a
simulated device frame.

Content is sourced from `DESIGN_AND_INFORMATION_BIBLE_Cup_of_Compassion.md`
and `HANDOFF_Cup_of_Compassion_Books_1-3.md`. Section markers (§) throughout
`src/data.js` point back into the Bible so any string can be traced to its
source.

## Files

| File | Purpose |
|---|---|
| `index.html` | App shell and document head |
| `app.css` | Design system + all screen styles |
| `app.js` | Router, rendering, event delegation |
| `src/screens.js` | One template per screen |
| `src/components.js` | Sidebar, app bar, tab bar, sheets, toast, brand footer |
| `src/cards.js` | The Daily Cup and the canvas-drawn pass-it-on cards |
| `src/state.js` | State + localStorage persistence |
| `src/data.js` | Brand, books, catalogue, reading, inventory, production status |
| `src/covers.js` | Accessible typographic fallback for any future item without commissioned art |
| `src/icons.js` | Inline SVG icons, incl. the cup-and-heart fallback cover mark |
| `src/dom.js` | `esc()` and small DOM helpers |
| `src/player.js` | The Compassion Player widget |
| `src/margaret.js` | Margaret, the in-app guide, and her offline answers |
| `assets/audio/` | The seven original songs the player carries |
| `supabase/functions/compassion-messages/` | Public read + moderated submit API |
| `supabase/migrations/` | Message table, constraints, RLS, and seed content |
| `assets/` | PWA icons and the link-preview image |
| `assets/library/brand/` | The official logo and Pamella's portrait used across the app's chrome |
| `manifest.webmanifest` | Installable-app metadata |
| `vercel.json` | Clean URLs, caching, security headers |
| `assets/library/` | The 17 publication files, the cover art, and `catalog.json` |
| `assets/books/` | Older EPUB masters, superseded by `assets/library/` — see its own README |
| `assets/network/` | Headshots for the Network page (see its README) |
| `tools/extract_library_covers.py` | Lifts cover art out of the EPUB masters |
| `tools/build_product_covers.py` | Builds illustrated workbook, resource, and home covers from commissioned source art |
| `tools/verify_library_assets.py` | Release check: editions, covers, checksums, app wiring |
| `api/create-checkout-session.js` | Server-priced Stripe Checkout Session creation |
| `api/checkout-session.js` | Paid-session verification before download unlock |
| `api/stripe-status.js` | Read-only Stripe configuration check (`/api/stripe-status`) |
| `api/_stripe.js` | Shared key handling, site-URL resolution, and failure logging |
| `api/_catalog.js` | Server-authoritative product names and prices |
| `api/margaret.js` | Same-origin proxy to Margaret's language-model provider |
| `api/messages.js` | Same-origin public message wall: approved reads, moderated submissions |
| `admin.html`, `admin.js`, `admin.css` | Private admin dashboard at `/admin` |
| `api/admin.js` | Admin API: alerts, Gmail, message-wall moderation (session-gated) |
| `api/admin-auth.js` | Google sign-in for the admin dashboard |
| `api/_admin.js`, `api/_gmail.js` | Encrypted session cookie, Google tokens, Gmail helpers |
| `package.json` | Stripe server SDK and verification command |

## Screens

**Onboarding** — Welcome, Home
**The series** — Series index, Book detail (×6)
**Reading** — Read index, Lesson (×6, free, full text)
**Legacy** — The Legacy Inventory worksheet (printable)
**Shop** — Shop, Product detail, Cart, Stripe Checkout, verified download unlock
**Messages** — Approved public notes + moderated visitor submission form
**Standing pages** — About Pamella, Disclaimers, Production status
**Tools** — Tools index, My Library, Network
**Standing pages** — About Pamella, Disclaimers, Production status
**Always present** — The Compassion Player and Margaret, as dock widgets rather than screens

## Routing

Every screen has a real address (`src/routes.js`), moved between with the
History API so a click does not reload the page:

```
/                 welcome          /legacy-inventory   the Legacy Inventory
/home  /series  /read  /shop  /messages  /about  /disclaimer  /status
/tools  /network  /library  /cart  /checkout  /checkout-success
/books/<slug>     a book (e.g. /books/compassion-and-legacy)
/read/<lesson-id> a free reading
/journal  /workbook               the two companions
/shop/<product-id>                every other product
```

Old `#/...` links (in reels, bios, bookmarks, and old Stripe receipts) are
forwarded on load: `/#/product/legacy` becomes `/books/compassion-and-legacy`.

### Pre-rendered pages, robots.txt, and sitemap.xml

`node tools/prerender.mjs` writes a complete HTML file for every public page
(`index.html`, `journal.html`, `books/*.html`, …), plus `404.html`,
`robots.txt`, and `sitemap.xml`. Each file carries the page's own title,
description, canonical address, Open Graph tags, JSON-LD structured data
(`src/seo.js`), and the full text of the screen, so search engines and AI
crawlers that do not run scripts read the page as a visitor sees it. The app
then starts and takes over.

These files are generated: never edit them by hand. Change `src/` and run the
script; `npm run check` fails if they are out of date. A page's `<lastmod>` in
the sitemap moves only when that page's content changes
(`tools/sitemap-lastmod.json`).

### Visits from AI assistants

The one thing the site counts: a visit referred by ChatGPT, Perplexity,
Gemini, Copilot, or Claude (by referrer or `utm_source`). The browser sends
one beacon per tab to `/api/visit`, which stores the assistant, the page, and
the time in `ai_referrals` (apply
`supabase/migrations/20261218120000_ai_referrals.sql`). No cookie and no
identifier. Checkout also asks an optional "How did you hear about us?" on
the Stripe page; answers show on each payment in the Stripe dashboard.

Scroll position is remembered per route and restored on Back and Forward only,
so returning to the series lands on the book you clicked while a fresh
navigation always starts at the top. Route changes scroll instantly —
`scroll-behavior: smooth` is right for an in-page anchor and wrong for a page
that should already be at the top when it appears.

Unknown addresses get `404.html`; an unknown detail id falls back to that
section's index.

## Three rules the code enforces

These are not stylistic. Each one exists because the source documents flag a
concrete legal or editorial hazard.

### 1. Nothing offers to prepare legal documents

Defect **L1** in the Bible's defect register is unauthorized practice of law in
Ohio. The predecessor app sold "Will Essentials — $149", "Will + Living Trust —
$249", and a membership whose headline benefit was a free legal will. All of it
is gone. The positioning is fixed and appears verbatim in `data.js`:

> We do not prepare legal documents. We help families arrive prepared.

The app now sells books. `/disclaimer` is the visible disclaimer page the
handoff calls for, and every screen that touches estate content links to it.

### 2. No series numbering is asserted as settled

Two numbering schemes are in conflict and at least three covers claim a "3"
(Bible §0.1, §2). The Bible is explicit that an agent must surface the
disagreement rather than pick a side.

So books carry a `seriesLabel` **only** where the current covers and the
current scheme agree — Series 1 and Series 2. Everywhere else it is `null` and
the book renders by title alone. The 54-page collection is listed by its three
titles rather than as "Books 1–3". Every conflict is enumerated on `/status`.

### 3. The Legacy Inventory has nothing to type into

Bible §9 and Handoff §6 both warn that storing other families' bank, policy,
and safe-deposit details would make this a data-privacy obligation and a
target. So the worksheet asks for nothing. It lists what to gather and what to
ask; the reader writes the answers on paper or on a document that never leaves
their device.

`src/state.js` persists **which sections are ticked** and nothing else. There is
no field anywhere in this app that accepts an account number. Print styles turn
the screen worksheet into a fill-in sheet with ruled space under every prompt.

## Buying a title, and in which format

Every one of the six books is sold on its own as well as inside the sets, and
the reader picks the file format before buying: **both** (the default), **PDF
only**, or **EPUB only**. The choice is per product, kept in `state.formats`,
and it follows the title through the cart, the checkout summary, the download
panel, and My Library. It is a preference rather than a lock — both editions
exist for every title, so a reader can switch at any time and the other format
is still there.

`Save for later` puts anything — a book, a set, or a free download — into My
Library without buying it. Saved items live in `localStorage`, on the device
only; a secure payment link and purchased files are delivered directly.

## Cover art

The EPUB production covers are extracted into full and thumbnail web
renditions. The PDF-only Compassion Legacy Journal uses its committed
illustrated marketplace cover. The tool records every rendition in
`catalog.json` with byte counts and SHA-256 hashes:

```
assets/library/covers/<stem>.jpg          1600 x 2560, the full-size preview
assets/library/covers/thumbs/<stem>.jpg     640 x 1024, what grids load
```

`<stem>` is the same publication stem the PDF and EPUB use, so one slug in
`bookAssets()` addresses all four files. Re-running the tool on an unchanged
EPUB produces byte-identical output, and `verify_library_assets.py` fails the
release if a cover is missing, resized, or does not match its checksum.

Regenerate after replacing any EPUB:

```bash
pip install pillow
python3 tools/extract_library_covers.py --root .
```

The two workbooks, eight standalone resources, and the flagship home cover use
commissioned painterly illustration layers. Their exact titles, brand panel,
border, author line, and thumbnail renditions are rendered deterministically so
the art stays expressive without trusting generated typography:

```
assets/library/covers/product-art/<stem>.jpg        commissioned source art
assets/library/covers/products/<stem>.jpg           1600 x 2560 final cover
assets/library/covers/products/thumbs/<stem>.jpg      640 x 1024 grid cover
```

Rebuild those covers after changing source art or cover copy:

```bash
python3 tools/build_product_covers.py --root .
```

## The Network page

`/network` lists the people around the series with the one contact detail each
of them supplied — an email or a website — plus a `.vcf` export built in the
page (nothing is uploaded). All four entries now carry their own headshot. The
`headshot` field may still be `null` for anyone added later, in which case the
card renders a lettered placeholder of exactly the same size, so adding a photo
never moves the grid. See `assets/network/README.md` for the file naming and
sizes.

Pamella's headshot is also the portrait in the `/about` header — the About page
reads it straight off her Network entry (`AUTHOR_PORTRAIT` in `src/data.js`), so
one file serves both screens.

Long addresses in the contact rows are run through `escBreakable()` from
`src/dom.js`, which marks the seams — after a dot, a slash, a hyphen, an
underscore, or an interior `@` — where a line may wrap. Without it a four-column
grid split `www.manninsurancegroup.com` as "manninsurancegro / up.com".

## Production status

`/status` is a working page, not decoration. It carries the open blockers,
the numbering collisions, the fixed-in-text legal defects, the outstanding
written releases, and the items that need a human to confirm (F4, the social
handle). It is linked from the sidebar and from the series page.

## Public compassion messages

`/messages` reads approved notes and accepts new submissions through
`api/messages.js` on this origin, which talks to Supabase project
`qxeadbfvsagupoykirer` with the deployment's `SUPABASE_SERVICE_ROLE_KEY`. When
that key is not set it answers `configured: false`, and only then does the
browser fall back to the `compassion-messages` Edge Function. Both apply the
same rules and the same rate-limit RPC. New messages are rate-limited, validated, stripped of
contact details, and stored as pending. They appear publicly only after an
editor approves them — in the [admin dashboard](#admin-dashboard) or by setting
`approved = true` in Supabase. The browser never receives a secret
or service-role key.

A half-written message is saved on the visitor's device as they type, so
leaving the page loses nothing. After sending, the note is listed under
**Your messages** with *Waiting for review* until it appears on the public
wall, then *Published*. That list is on the device only (the last ten notes);
the app has no member accounts.

Every approved note carries a **Pass it on** button that turns it into an
image card for a text message or a post (see [Pass-it-on cards](#pass-it-on-cards)).

**Setting up the Supabase project (once).** The project is
`qxeadbfvsagupoykirer` (Pamella's own). It needs the two migrations in
`supabase/migrations/`. The Edge Function is only the fallback now, but if you
want it, deploy it with JWT verification off as `supabase/config.toml` says:

```bash
supabase link --project-ref qxeadbfvsagupoykirer
supabase db push
supabase functions deploy compassion-messages --no-verify-jwt
supabase secrets set COMPASSION_ALLOWED_ORIGIN=https://thecompassionhub.org
```

Until the migrations are applied (or neither the service key nor the Edge
Function is available) the wall shows "The public messages could not be loaded."

## The Daily Cup

Home opens on **The Daily Cup**: one KJV verse from the series and one small
practice from the free lessons, the same for every visitor on a given day
(`dailyCup()` in `src/cards.js`). It changes at local midnight, so there is a
new reason to open the app every morning.

## Pass-it-on cards

`src/cards.js` draws finished image cards on a `<canvas>` in the browser —
the Daily Cup, any approved note on the wall, and the free **40-Second
Compassion Card** (US Letter, print-ready). On a phone the card goes straight
to the share sheet; elsewhere it downloads as a PNG. Nothing is uploaded, no
third party is involved, and the CSP is unchanged.

The 40-Second Compassion Card is now a real download drawn from the
forty-seconds lesson. It no longer tells visitors to check an email that was
never sent.

## Digital business card

Pamella's business card is its own page, `card.html`, served at **`/card`**
(`cleanUrls`), so it can be texted or printed as a plain link. The app points
at it from four places: a panel on Home under *Where to begin*, the top of the
About sidebar, a gold link under the desktop sidebar's navigation, and a
**Card** button beside the cart in the phone app bar.

Everything on it can be downloaded:

- `assets/card/Pamella-Grear.vcf` — the contact, as a static vCard (CRLF line
  endings, `text/vcard`). It works without JavaScript and opens the Contacts
  import on iOS and Android.
- `assets/card/Pamella-Grear-digital-card.png` — the card as an image (also its
  `og:image`). It is a 2x screenshot of the `.card` element in light mode with
  the download links hidden; re-take it if the card's content changes.

The page's script lives in `card.js` because the CSP allows scripts from
`'self'` only; `tools/business-card.test.mjs` fails if an inline script, a
missing file, or a lost entry point comes back.

## Admin dashboard

`/admin` is a private dashboard for the site owner. It is not linked from the
app and tells search engines not to index it.

**What it does**

- **Overview and alerts** — messages waiting for review, unread email, Stripe
  missing or in test mode, Supabase unreachable, Margaret offline. It refreshes
  every two minutes and puts the alert count in the browser tab.
- **Gmail** — search, read, mark read or unread, star, archive, trash and
  restore, reply, and send new mail from the owner's own address.
- **Message wall** — approve, unpublish, or delete visitor notes in Supabase,
  instead of editing rows in the Studio SQL editor — and **reply** to a note.
  The reply shows publicly under the note on the Messages page (once the note
  is approved), and can be edited or removed from the same box.

**How access works**

The owner signs in with Google. The same sign-in grants the
`gmail.modify` permission (read, label, send, trash; not permanent delete), so
there is one login, not two. Only addresses in `ADMIN_EMAILS` get in, and that
list is re-checked on every request. The Google refresh token is kept only in an
AES-256-GCM-encrypted, HttpOnly cookie that expires after 12 hours; there is no
database of sessions. Supabase is reached server-side with the service-role key,
which never goes to the browser.

**Setup (once)**

1. *Google Cloud Console → APIs & Services.* Create a project, enable the
   **Gmail API**, and set up the OAuth consent screen as **External**. Add your
   Gmail address as a **test user** and add the scope
   `https://www.googleapis.com/auth/gmail.modify`.
2. *Credentials → Create OAuth client ID → Web application.* Add the
   authorized redirect URI `https://www.acupofcompassion.org/api/admin-auth`
   (and one per preview domain you want to sign in on).
3. *Supabase → Project settings → API.* Copy the `service_role` key, and run the
   migration `supabase/migrations/20261004120000_admin_dashboard_delete_messages.sql`
   and `supabase/migrations/20261209120000_add_compassion_message_replies.sql`
   (`supabase db push`) so the dashboard can delete rejected notes and reply.
   Until the reply migration runs, the wall keeps working without replies
   and the dashboard says replies are not switched on yet.
4. *Vercel → Project → Settings → Environment Variables* (Production):

   | Variable | Value |
   |---|---|
   | `GOOGLE_CLIENT_ID` | from step 2 |
   | `GOOGLE_CLIENT_SECRET` | from step 2 (`GOOGLE_SECRET_KEY` also works) |
   | `ADMIN_EMAILS` | your Gmail address (comma-separate to add more) |
   | `ADMIN_SESSION_SECRET` | 32+ random characters, e.g. `openssl rand -base64 48` |
   | `SUPABASE_SERVICE_ROLE_KEY` | from step 3 |
   | `PUBLIC_SITE_URL` | `https://www.acupofcompassion.org` (recommended) |

5. Redeploy, open `/admin`, and choose **Sign in with Google**.

While the Google app is in *Testing* mode, Google expires its grant after seven
days, so you will be asked to sign in again weekly. Publishing the consent
screen removes that, but Gmail's scopes then need Google's verification.
Rotating `ADMIN_SESSION_SECRET` signs everyone out immediately.

## The Compassion Player

Seven original songs from the series, in a widget that keeps playing while you
move around the app.

The player mounts once into the overlay root and is never re-rendered. That is
not an optimisation — `paint()` in `app.js` replaces `#view`, the sidebar, the
app bar, and the tab bar on every route change, so an `<audio>` element
rendered inside a screen would be destroyed and the music would stop at every
tap. Everything the player updates, it updates by writing to its own DOM.

**Autoplay is asked for, not assumed.** Browsers refuse to start audible media
before the visitor has interacted with the page. The player calls `play()` on
load; if it is refused it says so in the panel and arms a one-shot listener so
the next tap or key press anywhere starts the music — in practice, dismissing
the welcome note. Gestures landing on the player's own controls are excluded,
or a tap on play would start the track and the button's own handler would
immediately pause it again.

A visitor who pauses stays paused. Chosen track, volume, mute, and whether
playback was wanted persist in `localStorage` under
`cup-of-compassion:player:v1`; playback *position* deliberately does not.

The playlist repeats forever, and a file that fails to load advances rather
than stranding the playlist — though a full lap of failures stops with a
message rather than looping over the network. The songs are served from this
origin, so the deployed `Content-Security-Policy` needs no `media-src`
exception: same-origin media inherits `default-src 'self'`.

Two pairs of tracks share an ID3 title because they are alternate takes of the
same song; they are labelled **Take I** and **Take II** rather than merged.

## Margaret

Margaret is the in-app guide. She explains where things are; she does not
advise. Rule 1 above binds her exactly as it binds every screen, and
`tools/widgets.test.mjs` fails the build if either her system prompt or her
offline answers drop it.

Three things about how she is wired:

**She only ever talks to this origin.** The browser posts to `/api/margaret`,
which forwards to whichever provider the deployment configures. No provider key
reaches the browser, and `connect-src 'self'` stays as it is.

**She works before that endpoint exists.** Unconfigured, `/api/margaret`
answers `503 {"configured": false}` and the widget falls back to keyword
matching over `MARGARET_TOPICS` in `src/data.js` — the app's own navigation,
written down. Wiring the API later needs no code change.

**Nothing she says is parsed as markup.** Replies come from a remote service,
so every message is written with `textContent`. The only rich element in an
answer is a navigation chip, and those are built from the app's own screen ids,
never from response text.

**What you type does leave the device**, and the widget says so before you
type it: the question and the recent transcript are posted to this site, and on
to the provider when one is configured. It is the one place in the app where
anything you type is sent anywhere, so both the disclosure under her greeting
and her own privacy answer state it plainly.

`/api/margaret` is public — the app has no accounts to authenticate against —
and every request that reaches the provider costs money, so the function
throttles per caller and per instance before spending anything. It is a warm
instance's memory, so it is a floor and not a quota: a hard limit belongs at
the provider as a spend cap, or in front of the function. A throttled caller
falls back to the offline guide like any other refusal.

Her transcript persists in `localStorage` under `cup-of-compassion:margaret:v1`
and is capped at twelve turns.

## Responsive behaviour

| Width | Navigation | Layout |
|---|---|---|
| `< 900px` | Sticky app bar + bottom tab bar | Single column, full-bleed cards |
| `≥ 900px` | Persistent left sidebar | Two- and three-column layouts, sticky summaries, centred `1140px` content column |

## Design tokens

Palette and type follow Bible §6.

| Token | Value | Role |
|---|---|---|
| Purple | `#4A2A63` | Primary, titles |
| Purple deep | `#3A2150` | Dark bands, sidebar |
| Gold | `#B08D2E` | Rules, kickers, scripture refs |
| Gold ink | `#7A6114` | Small gold text on cream (5.4:1) |
| Gold soft | `#D0AC4C` | Gold on deep purple (6.4:1) |
| Teal | `#2E7D82` | Subheads |
| Teal light | `#7FC3C7` | Teal on deep purple (5.9:1) |
| Cream | `#F6F1E7` | Page |
| Ink | `#22201F` | Body |
| Rule | `#DCD3C4` | Hairlines |

The Bible specifies Times + Helvetica; those govern the **print interiors**.
The app uses their screen-optimised counterparts — Spectral (serif) and DM Sans
(sans) — with Georgia and system-sans fallbacks if the font CDN is unreachable.
Those fallbacks are declared as `@font-face` rules carrying `size-adjust` and
ascent/descent overrides, so the first paint sits on the same metrics as the
webfont and nothing reflows when it arrives.

Scripture styling matches the print spec: italic serif with a gold small-caps
reference line. Callouts are centred bold-italic purple on cream with a gold
left border.

## Cover fallbacks

Every current book, workbook, shop resource, and the home page now carries
production raster cover art. `src/covers.js` remains as the accessible fallback
for a future catalogue record added before its commissioned art arrives. Six
brand fields and five motifs are assigned deterministically by id, so even a
temporary item stays identifiable and never collapses the 5:8 cover rhythm.

## Accessibility

Audited with axe-core across all 14 routes at 390px and 1440px: no violations.
Specifically:

- **Focus** is a 3px deep-plum ring, which holds up on cream, gold, and teal;
  anything sitting on a dark plum field inverts it to gold.
- **Checkout collects no card information.** It prepares an itemized email so
  Pamella can reply with the appropriate secure payment link.
- **Filtering the shop is announced** through a live region, since it silently
  redraws a grid.
- **Touch targets**: buttons are at least 52px tall, the inventory ticks reach
  48px through a transparent extension, and "Remove" in the cart is padded out
  from a bare 12px word.
- **Motion** is removed wholesale under `prefers-reduced-motion`, and nothing
  that fades or rises in is left invisible when it is.
- **Hover lifts are gated behind `@media (hover: hover)`** so a tap on a phone
  does not leave a card latched in its hover state.
- **The dock widgets** collapse to one labelled button each, close on Escape
  with focus returned to the button that opened them, keep `aria-expanded` and
  the play/pause label in step with what they are doing, and are hidden from
  print. The equaliser stills under `prefers-reduced-motion`.

## Local preview

The app uses ES modules, so it needs to be served over HTTP — opening
`index.html` from the filesystem will not work.

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Deployment

Pushing to `main` triggers the connected Vercel project. No build command
is needed for the frontend; Vercel installs the pinned Stripe SDK for the API
functions automatically.

Set this secret in every Vercel environment that should accept payment:

```text
STRIPE_SECRET_KEY=sk_test_...   # Preview/testing
STRIPE_SECRET_KEY=sk_live_...   # Production
```

Margaret answers from the app's own navigation until her provider is set. To
connect her:

```text
ANTHROPIC_API_KEY=sk-ant-…            # simplest: Claude, via the Messages API
# — or —
OPENAI_API_KEY=sk-…                   # OpenAI chat completions
# — or —
MARGARET_API_URL=https://…            # any OpenAI-compatible chat-completions endpoint
MARGARET_API_KEY=…                    # its bearer token
MARGARET_MODEL=…                      # optional; overrides the provider default
MARGARET_SYSTEM_PROMPT=…              # optional; overrides the persona in api/margaret.js
```

`MARGARET_API_URL` + `MARGARET_API_KEY` win when both are set. An
`api.anthropic.com` URL there is spoken to in Anthropic's own format.

Environment variables are read at invocation, but a Vercel environment only
picks up a new value on its next deployment — after editing them, redeploy the
environment you are testing, and check that the variable is enabled for that
environment rather than Production alone.

Hosted Checkout does not expose or require a Stripe publishable key in the
browser: `STRIPE_SECRET_KEY` wants the *secret* key (`sk_…`, or a restricted
`rk_…` with Checkout Session read and write). A publishable `pk_…` key here is
rejected by name rather than failing as a generic checkout error.

`PUBLIC_SITE_URL` is optional; when absent, the API derives the current
deployment origin for success and cancellation redirects, which is what keeps
preview deployments working. A bare hostname is accepted and read as `https://`.
Set it in Production anyway: it pins where Stripe returns a paying customer to,
rather than trusting the proxy headers of the request that started checkout.

`STRIPE_API_VERSION` is optional and should normally stay unset — the API
version travels with the pinned SDK. Set it only to pin a version deliberately,
and only to one that `stripe@22` can speak.

`STRIPE_STATUS_TOKEN` is optional and gates the live probe described below.

Stripe payment methods stay dynamic and are managed in the Stripe Dashboard.

### Checking that Stripe is connected

`GET /api/stripe-status` reports the deployment's payment configuration without
taking a payment or revealing the key:

```bash
curl -s https://your-domain.example/api/stripe-status
```

```json
{
  "configured": true,
  "keyMode": "live",
  "keyShape": "standard",
  "keyHadSurroundingWhitespace": false,
  "apiVersion": "2026-07-29.dahlia",
  "catalogSize": 12,
  "siteUrl": "https://www.acupofcompassion.com",
  "siteUrlSource": "PUBLIC_SITE_URL"
}
```

Read it like this:

| Field | What it means when it is wrong |
| --- | --- |
| `configured: false`, `keyProblem: "missing"` | No `STRIPE_SECRET_KEY` in this environment, or the deployment predates it |
| `keyProblem: "publishable"` | A `pk_…` key is in the secret slot |
| `keyMode` | `test` on the live site takes no real money; `live` on a preview does |
| `keyShape: "unrecognised"` | Not an `sk_`/`rk_` key — probably truncated or the wrong value |
| `keyHadSurroundingWhitespace: true` | The stored value has a stray space or newline. It is trimmed before use, so checkout still works, but the value is worth retyping |
| `siteUrlProblem` | `PUBLIC_SITE_URL` is unusable, so Stripe has nowhere to return the customer to |
| 404 on this endpoint | The API functions are not deployed at all |

A live round-trip to Stripe is available at `?probe=1`. It is gated on a token
so that nobody else can make the deployment call Stripe on demand:

```bash
curl -s -H "x-stripe-status-token: $STRIPE_STATUS_TOKEN" \
  "https://your-domain.example/api/stripe-status?probe=1"
```

When a checkout does fail, the function logs the Stripe error type, code, HTTP
status, request ID, and message — enough to tell a rejected key from a Stripe
outage. None of those fields carry the key itself.

## Known limitations

- Stripe-hosted Checkout handles payment details. Product IDs are submitted by
  the browser, while names and prices are resolved on the server. Downloads
  unlock only after the server retrieves the Checkout Session and confirms a
  paid status. Because the app has no account system, that unlock is stored in
  the purchasing browser.
- A set is one line on the receipt, so the library records the set rather than
  its contents. Ownership of an individual title is derived from that — buying
  the six-book set unlocks all six books and buying Six-Book Set + Companion
  Workbook also unlocks the workbook, while My Library still lists the single
  item that was actually bought.
- Scripture is quoted KJV throughout, per series canon. It should still get a
  word-for-word proof against a printed KJV before launch.
- The sidebar and footer link the series' own accounts: Instagram
  `https://www.instagram.com/acupofcompassion` and the YouTube channel.
  Pamella's Network card carries her personal profiles instead —
  `https://www.instagram.com/pamfoster5899` and the Facebook share URL
  `https://www.facebook.com/share/1EM22uPG3U/`, which Facebook resolves to
  her profile. Swap in the canonical profile URL once it is known.
- Reading progress, inventory ticks, cart, and library persist in
  `localStorage` on the device only; there is no account or cross-device sync.
- Compassion messages are the exception: approved messages and moderated
  submissions use the dedicated Supabase project so visitors share one public
  wall across devices.
- The six-book set, both workbooks, and The Compassion Legacy Journal are
  represented by their release files and corrected cover art.
- Reading progress, inventory ticks, cart, saves, format choices, and library
  persist in `localStorage` on the device only; there is no account or
  cross-device sync.
- Everyone on the Network page is listed with the contact detail they supplied,
  and every entry now carries the headshot that person provided.
- The Compassion Player cannot guarantee music on arrival. Autoplay is a
  browser decision, not an app one; where it is refused, the first interaction
  anywhere on the page starts playback.
- Margaret answers from the app's own navigation until a provider key is set
  (`ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, or `MARGARET_API_URL` +
  `MARGARET_API_KEY`). Her offline answers are keyword matching, not a
  language model, and describe only this app.
