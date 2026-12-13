# yigitc.tech — Brand & UX quality standard

Binding for the React site, `public/tools/*` and `public/demos/*`. Version 2026-12-11 (home redesign: floating nav, quiet hero, project marquee, /highlights, annealing footer field).
Turkish summary + operations checklist: Obsidian `👑 Sovereign Empire/Marka_ve_Kalite_Standardi_2026-12-05.md`.
Machine checks: `python3 scripts/check_brand.py` (§12). If this file and the code disagree, fix one of them in the same commit.

**Derived from:** the owner's notes (`Marka_ve_Tasarim_Standardi_2026-12-05`, the `🎨 Tasarım & Sistem Felsefesi` folder:
Calm Tech, *Humanist Industrial 5.0*, the 8-pt grid and modular type scale in *İleri UI/UX Paradigmaları*, the MINTIKA
*AI-slop icon ban* and *accent stripe is generic* notes, the yigitc.dev amber-on-slate palette), the positioning notes
(`Nis_Konumlanma_Endustriyel_AI`, `FDE_Applied_AI_Pratik_Haritasi` §5) and what the current site already does well.
**Deliberately not adopted:** glassmorphism, theme showrooms, film grain, cinematic gradients, sound/haptics, display
fonts (Syne, Outfit), "Sovereign" naming. They fit a consumer app; on a site that sells measured engineering they cost trust.
Calm Tech's rule survives: information appears when you look for it, nothing shouts.

---

## 1. Positioning (use these words; keep them in sync)

- **Identity (owner's call, 2026-12-11):** applied AI & ML engineer, currently working on AI agent systems. Not limited to
  manufacturing: manufacturing is where the first public work came from (proof), not the boundary. Industrial engineering is
  the lens; optimisation is a tool inside the work, never the headline.
- **Tagline:** *Applied AI and ML: forecasting, optimisation and AI agent systems, measured on real data.*
  Lives in `src/components/About.tsx` (`TAGLINE`), `src/components/Seo.tsx`, `scripts/postbuild.js` (home meta),
  `public/index.html`, `scripts/og_images.py`. Change all together and re-run `python3 scripts/og_images.py home`.
- **Hero (home, `HERO` in About.tsx):** headline *Building AI systems you can check* + "I'm Yiğit Çelik. I study industrial
  engineering and build applied AI and ML: forecasting models, optimisation, and lately AI agent systems, each tested
  against an honest baseline or an evaluation set." + one sentence on tools and Lisbon. Pattern: what I build + what is different about
  it, then who I am, in ≤ 60 words. No adjectives about myself.
- **About (`/about`, in this order):** two-paragraph statement (`STATEMENT`) → Where my work sits (5 lanes → `/agenda#lane`) →
  How I work: problem → discovery → model → measured result → tool → Focus areas.
- **Focus areas:** applied AI & ML engineering · AI agent systems · operations decisions · optimisation and simulation (the
  toolbox) · decision science / MCDM · ML engineering (next) · R&D (NOVA FCT, Lisbon, from Feb 2027).
- **Offers today:** measured material & quote audit (first five shops free, for an anonymised case) · free sheet-nesting
  tool · 3D sign mockups + fabrication DXF · listing image sets / room renders · CAD automation.
- `/direction` = the five operational problem families (material · capacity & time · stock · multi-criteria decisions ·
  AI systems you can check), each with shipped evidence + status chip, open research question and next technique
  (`src/data/direction.ts`; canon: Obsidian `Yon_Problem_Haritasi_2026-12-13`). New work must fit a family or open one there.
- `/agenda` = the dated 2027 plan in five **lanes** (academic · operational · technology & systems · economic · human &
  cultural), study tracks, and reading notes (section hidden while `reading` is empty). Data + the /about statement and
  lanes: `src/data/agenda.ts`. Every item has a month, a status and (if any) a problem family; `/ideas` keeps the undated backlog.
- **Writing kinds:** technical studies (measured, AI tools allowed while building) vs **Essays & reading notes** (category
  `essays`, written by the owner by hand, no AI drafting — never generate these). Empty blog categories are hidden.
- `/now` = this season (dated). `/ideas` = everything else, each with a status. `/highlights` = sourced record
  (`src/data/highlights.ts`: every entry links to its proof; "CV" when that is the only source; counts computed, not typed).
- **Home, in this order:** hero → Problems I work on (5 rows → `/direction#key`) → Things I build (two slow marquee rows of real covers, pause on hover, static under
  reduced motion) → Measured results (5 rows) → Writing (6 latest, title + summary + month) → audit offer → Open source →
  Highlights (5 latest) → Get in touch. Sections are separated by a 1 px divider, headed by a plain 1 rem label with a
  muted "See all N" link on the right; rows are title + one muted line + right-aligned date/tag, no cards.

## 2. Voice and writing

- Plain British English (*utilisation, colour, optimise*), first person, short sentences, active verbs.
- **No number, no claim.** Every result states the number, how it was measured, and its limits. A number repeated on another
  page (home *Selected work*, `/now`, `/ideas`, OG cards, project pages) must match the source post exactly. Current anchors:
  nesting 4 → 3 → 2 sheets, £291 → £146 (109 faces); DES 7.6% late at 4 orders/day (85% load), break-even ≈ $270 per late
  job; queueing 80% → 90% busy = 4 h → 9 h; RAG dense 87% → 48% at 512-word chunks; forecasting −16.6% MASE, 95% → 99% fill
  ≈ 5× capital; TOPSIS top-3 in 94% of 20,000 weightings.
- **Banned words:** revolutionary, cutting-edge, seamless, AI-powered, sovereign, world-class, leverage, unlock,
  game-changing, next-gen, supercharge. Also avoid unearned adjectives (*expert, passionate, robust* without a test).
- **Promise only what exists.** Code not public → "available on request". Never "will be published", "coming soon",
  "stay tuned". A planned item gives a month or no date, and moves to *shipped* with a link when done.
- **Status words (fixed):** `exploring` (thinking; may never happen) · `building` (being made) · `shipped` (published, linked).
- **Post shape:** problem → approach → measured result → **Limits** (a heading with that word) → onward links.
  Front matter: `title`, ISO `uploadDate` (`YYYY-MM-DD`), `category`, `tags`, `summary` (1–3 sentences, contains the
  headline number; it becomes the meta description). Optional `cover`/`coverAlt`/`ogImage` = real artifacts only.
- Client work is anonymous (no client names, marks or letter shapes that spell them); concept pieces are labelled
  *concept brand / portfolio piece*. Old learning notes stay, labelled by category and date; they are not rewritten.

## 3. Typography

Font stack `Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif` (system fallback; Inter is not
self-hosted yet). Monospace (`ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`) **only** for meta: dates,
"Label →" links, status chips, units, code. Numbers in tables and result cards use `font-variant-numeric: tabular-nums`.

| role | desktop | mobile | weight / line-height |
|---|---|---|---|
| hero name (h1, home) | 2.5 rem | 1.9 rem | 700 / 1.2, letter-spacing −0.02em |
| page h1 | 2 rem | 1.6 rem | 700 / 1.2 |
| tagline | 1.25 rem | 1.1 rem | 500 / 1.45, max 620 px |
| post h1-in-markdown (h5) | 1.5 rem | 1.5 rem | 700 |
| post h2 (h6, underlined) | 1.25 rem | 1.25 rem | 600 |
| post h3 | 1 rem | 1 rem | 600 |
| body | 1 rem | 0.95 rem | 400 / 1.8 |
| post body | 0.96 rem | 0.96 rem | 400 / 1.85, column 672–720 px |
| small / card text | 0.875 rem | 0.875 rem | 400 / 1.65 |
| meta, caption | 0.8 rem | 0.8 rem | 400 |
| section label | 0.75 rem overline | same | 700, letter-spacing 2 px, `muted` |
| tool h1 / step label | 26 px / 13 px caps | 22 px / 13 px | 700 / 600, letter-spacing .06em |
| tool result number | 22 px | 22 px | 700 tabular |

One h1 per page. Headings never skip a level. No all-caps except section labels.

## 4. Colour tokens

One accent (amber) per view. Blue is for data, not decoration. Green/red only for pass/fail. No gradients, glows, glass,
coloured shadows or accent stripes. Contrast = WCAG 2.x ratio, computed from the hex values (script in §12 history).

| token | light | dark | use | contrast light (on bg / paper) | dark (on bg / paper) |
|---|---|---|---|---|---|
| `bg` | `#f7f7f5` | `#16181d` | page | — | — |
| `paper` | `#ffffff` | `#1d2027` | cards; demo `--bg` | — | — |
| `panel` | `#f7f7f5` | `#23272f` | controls inside demos | — | — |
| `fg` | `#16181d` | `#e9ebee` | text | 16.6 / 17.8 | 14.9 / 13.7 |
| `muted` | `#4b5563` | `#a9b0bb` | secondary text | 7.1 / 7.6 | 8.1 / 7.5 |
| `primary` (`--acc` in tools) | `#a8520a` | `#f5a524` | links, primary button, mark | 5.1 / 5.4 | 8.7 / 8.0 |
| `on-primary` | `#ffffff` | `#16181d` | text on primary button | 5.4 on primary | 8.7 on primary |
| `info` (`--acc` in demos) | `#0b5cad` | `#7cc4f0` | data series, focus ring | 6.2 / 6.7 | 9.3 / 8.6 |
| `ok` | `#1b7f3b` | `#4ade80` | pass only | 4.7 / 5.1 | 10.2 / 9.4 |
| `bad` | `#c62828` | `#f87171` | fail only | 5.2 / 5.6 | 6.4 / 5.9 |
| `warn` (text) | `#b45309` | `#fbbf24` | warning text | 4.7 / 5.0 | 10.6 / 9.8 |
| `series-2` | `#d97706` | `#f59e0b` | 2nd data series, **graphics only** | 3.0 / 3.2 | 8.3 / 7.6 |
| `line` | `#e3e3df` | `#343944` | dividers, card borders (decorative) | 1.2 / 1.3 | 1.5 / 1.4 |
| `line-strong` | `#858b96` | `#6b7280` | input and drop-zone boundaries | 3.2 / 3.4 | 3.7 / 3.4 |

Rules: body text ≥ 7:1 (fg, muted); links/buttons ≥ 4.5:1; UI boundaries that carry meaning (inputs, upload zone,
focus ring) ≥ 3:1; `series-2` never carries text. React theme = `src/App.tsx`; tools = `/tools/_shared/brand.css`.

**Demo token block** (copy into each single-file demo; demos use `--bg` for paper and `--acc` for data blue):

```css
:root      { --bg:#ffffff; --fg:#16181d; --muted:#4b5563; --line:#e3e3df; --acc:#0b5cad; --warn:#d97706; --bad:#c62828; --ok:#1b7f3b; --panel:#f7f7f5; }
:root.dark { --bg:#1d2027; --fg:#e9ebee; --muted:#a9b0bb; --line:#343944; --acc:#7cc4f0; --warn:#f59e0b; --bad:#f87171; --ok:#4ade80; --panel:#23272f; }
```

## 5. Spacing, layout, shape

- 8 px grid (MUI `spacing(1)` = 8 px). Card padding 16 px (12 px mobile); gap between items in a card 8–12 px; between page
  sections 48–64 px.
- Widths: site container and reading column 720 px (posts render at ~672 px inside it); tool pages 1120 px; demo iframes are fluid at the post width.
- Breakpoints: mobile ≤ 600 px (MUI `sm`), tool layout collapses at 760 px. Test at **390 px** and **1366 px**.
- Radius: cards 8–10 px, buttons/inputs 7–8 px, chips pill. Borders 1 px. No shadow at rest; hover = border turns `primary`.

## 6. Site components

- **Section label:** overline, `muted`, letter-spacing 2; optional right-aligned "Label →" monospace link.
- **List card:** one bordered `paper` card with dividers between rows (home *Selected work*, *How I work*). Not a stack of
  separate cards.
- **Evidence row:** bold title → one-sentence result with the number → monospace "Label →" links (`/tools/`, `/demos/`
  are plain `<a>`, everything else React Router).
- **CTA:** one primary button per section. The audit card is the only element with a coloured (`primary`) border.
  E-mail CTAs are `mailto:` with a subject line.
- **Status chip:** small outlined pill: `exploring` muted · `building` info blue (MUI `secondary`) · `shipped` primary amber.
- **Nav:** floating 800 px bar, 12 px radius, wordmark `yigitc` + amber block caret (blinks; static under reduced motion), Direction (≥ sm) · Writing · Projects · Tools · Highlights · Now, GitHub/LinkedIn/email icons (≥ 900 px), theme toggle. X is left out while the account is deactivated.
- **Footer:** same links everywhere (Now · Direction · 2027 agenda · Writing · Projects · Tools · Ideas · Highlights · About · Nesting tool · Cut list tool · Contact), then the annealing dot field (§10). Every post ends with
  contact + onward links (rendered by `MarkdownPage.tsx`).

## 7. Tools and demos

### 7a. Product/tool pages

A tool page is also the product page: a visitor must learn **what it is, who it is for, and whether the answer is any good**
without leaving it, and a desktop visitor (1366 × 768) must still see the upload zone above the fold. Reference:
`public/tools/sheet-nesting/` and `public/tools/cut-list/`; analysis behind it: Obsidian
`👑 Sovereign Empire/Urun_Sayfasi_UX_Analizi_2026-12-05.md` (Mert Cobanov's product pages: what we copied and what we didn't).

Load `<link rel="stylesheet" href="/tools/_shared/brand.css">` then `/tools/_shared/product.css` before the tool's own
`<style>`, and `<script src="/tools/_shared/product.js">` after the tool's scripts. Keep only tool-specific rules inline.

1. **Site bar** (monogram + Now · Writing · Projects · Tools · Ideas · Contact) → `<header class="hero">`, two columns ≥ 900 px:
   - left: breadcrumb `Home / Tools / Name` → **h1** (what it does, for whom) → **`.vp`** one-sentence value proposition in the
     buyer's words (the outcome first: "Fewer sheets…", "Buy fewer bars…") → **`.who`** "**For** …" one sentence naming the shop
     and the material → **privacy pill** (only if true) → **`ol.steps`**: exactly 3 steps, bold verb + one short line → one
     primary button that runs the built-in sample (`data-click="sampleBtn runBtn" data-scroll="resCard"`) + one secondary link
     to the benchmark post.
   - right: **`figure.fig[data-inline-svg]`** with the engine's own before/after figure (`hero.svg`, `<img>` fallback, width/height
     set) and a caption that states the numbers and where they come from. Generated by `node scripts/tool_visuals.js` from the
     shipped engine; never drawn by hand, no AI imagery, no auto-playing motion. ≤ 40 KB per SVG. Colours are CSS variables
     so the inlined SVG follows the theme.
2. **The tool** (unchanged order): upload zone (`.drop`, keyboard-focusable, "Try with a sample file") → settings (`.card` +
   `.grid` of `.field`, unit in every label, `.hint` where the default isn't obvious, one primary action, progress + Cancel) →
3. **Result card:** first a **verdict badge** `#verdict.verdict.ok|near|heur` (role=status): a pill with the label word and one
   plain sentence, then a muted line with the practical next step and a link to `#optimal`. Labels are fixed:
   `Optimal` (the result equals a proven lower bound: "No layout/plan can use fewer sheets/bars") · `Within 1 sheet|bar` (or
   `Within x %` for cost) · `Heuristic` (say the bound and what to try). Colour is never the only signal: the word is in the
   pill. Then 3–5 result numbers (`.stats`), the visual result with a legend, downloads (verb + format).
4. **"Is this result optimal?"** (`section.card.explain#optimal`): the bound in one paragraph of shop language (what it is,
   why nothing can beat it), then `.levels` with the three labels and what each means for the buyer, then one line on how to
   read the tool's own numbers. The bound must be one the tool really computes (nesting: area floor = ⌈part area ÷ usable
   sheet area⌉; cut list: LP lower bound from column generation, rounded up to whole bars for one stock length).
5. **How it works:** 3–6 sentences + link to the write-up; **Limits** in a `<details>` inside it.
6. **FAQ** (`section.card.faq`, `<details>` per question, 4–7 questions): file formats in/out · privacy · kerf/gap ·
   rotation/direction · offcuts · accuracy (with the validation numbers). Answers ≤ 3 sentences, link to Limits for the rest.
7. **Offer CTA** (`section.card.cta.offer#audit`, primary border): the paid question behind the free tool (the measured
   material audit, free for the first five shops), one primary `mailto:` button with a subject naming the tool, one secondary
   "Email a question".
8. **Footer:** site links incl. Tools and the other tool + "free tool, no tracking". Also: favicon links, OG card 1200 × 630,
   sitemap entry in `scripts/postbuild.js`, links from posts as plain `<a>`.

**Copy length:** hero text ≤ 70 words before the steps; one idea per section; numbers in the hero must match the study
(§2). **What we don't copy** from consumer product pages: stat walls, logo rows, testimonials, gradients, oversized
screenshots that push the tool below the fold.

**Tools index** (`/tools`, React route `src/pages/ToolsPage.tsx`, data `src/data/tools.ts`): one product card per tool
(cover = `public/images/projects/<slug>-tool/cover.webp`, made by `python3 scripts/tool_covers.py` from `hero.svg`), name +
`shipped · free` chip, value prop, **For**, a `Measured / You get / Is it optimal?` list, "Open the tool" (plain `<a>`) + study +
project links; then the three labels; then the audit card. Each tool is also a project in `projects.json` (category
`tools`) and a card in the home **Free tools** strip. Adding a tool = tool page + `tools.ts` entry + project entry + sitemap.

**Demo** (`public/demos/<slug>/index.html`): one HTML file (+ optional data JSON), no libraries, no external requests;
token block from §4; honours `?theme=light|dark`; seeded randomness with the seed shown; engine between
`// ===ENGINE-START===` / `// ===ENGINE-END===` and checked against the Python reference; when opened standalone shows
"← yigitc.tech" and "Read the write-up →"; iframe `height` = `scrollHeight` at 672 px + 30 px, `loading=lazy`.

## 8. Charts

- Regenerated from the post's own data by script (`scripts/blog_charts.py` or the project's script), never hand-edited.
- White background, title top-left in bold stating the finding, not the variable ("Waits explode past 85% busy").
- Axis labels with units; no top/right spines; light horizontal grid (`#e6e8eb`); legend without frame.
- Series: blue `#1f5fbf`/`info` first, amber `#b45309` second, then green / purple; never more than 4 colours; direct
  labels beat legends; annotate the 1–3 numbers the text quotes.
- 150 dpi PNG (or WebP), width ≈ 1350 px, readable at 672 px wide (font ≥ 11 pt). Same numbers as the table in the text.
- Alt text = what the chart shows and the takeaway (it renders as the visible caption).

## 9. Images

- **Real artefacts only:** pipeline renders, charts from real runs, screenshots of the actual tool. No AI-generated images,
  stock photos, decorative illustration, emoji-as-icon or mascot. Client marks are cropped off, never painted over.
- WebP ≤ 1800 px on the long side, target ≤ 250 KB (hard cap 400 KB); OG cards are typographic PNG 1200 × 630
  (`scripts/og_images.py`); `og.jpg` for projects 1200 px.
- Every image has meaningful alt text; galleries are `loading=lazy` with width/height set (no layout shift).
- **The mark:** stroked "YÇ" monogram, amber on the dark tile (`public/favicon.svg`, `src/components/Monogram.tsx`).
  Icons: `favicon.svg`, `favicon.ico` (16/32/48), `favicon-16.png`, `favicon-32.png`, `apple-touch-icon.png` (180),
  `icon-192.png`, `icon-512.png`, all rendered from the SVG.

## 10. Accessibility

- Contrast per §4. Visible focus ring on every interactive element (`:focus-visible`, 2 px `info`).
- Everything works by keyboard: upload zone opens on Enter/Space, sliders are native `<input type=range>`.
- `prefers-reduced-motion` turns off transitions and all motion. **Allowed ambient motion, nothing else:** (1) the footer
  annealing field (`AnnealingField.tsx`: dithered contour dots in `info` blue, simulated-annealing walkers in amber,
  aria-hidden, ~30 fps, runs only while on screen and while the tab is visible, one still frame under reduced motion,
  pointer drops a basin); (2) the home project marquee (pauses on hover/focus, becomes a static scroll row under reduced
  motion); (3) the nav caret blink. No motion in tools, demos or posts beyond what a demo's own controls start.
- Colour is never the only signal: pass/fail also has a word or icon; chart series also differ by dash or label.
- `lang="en"`, one h1, landmark elements (`header`, `main`/`section`, `footer`), labelled form fields, `title` on iframes.
- Touch targets ≥ 36 px on mobile; no horizontal scroll at 390 px (wide tables scroll inside an `overflow-x:auto` wrapper).

## 11. Performance budgets

| asset | budget | today (2026-12-05) |
|---|---|---|
| site JS (main bundle, gzip) | do not grow; target ≤ 300 KB after route code-splitting | ~539 KB (CRA build report) |
| site CSS file (gzip; MUI styles ship in JS) | ≤ 20 KB | ~0.4 KB |
| tool JS (all files, gzip) | ≤ 60 KB, no frameworks | sheet-nesting ≈ 20 KB |
| tool shared CSS | ≤ 8 KB raw each | `brand.css` ≈ 7 KB, `product.css` ≈ 5 KB (+ `product.js` 2 KB) |
| demo HTML | ≤ 60 KB + data ≤ 100 KB | largest 52 KB (+ 68 KB JSON) |
| image | ≤ 250 KB (cap 400 KB) | largest 394 KB |
| LCP on a mid phone (4G) | ≤ 2.5 s; CLS ≤ 0.1 | not measured yet |

No third-party trackers, fonts or CDNs on tools and demos. Heavy work runs in a Web Worker.

## 12. Checks before merging

1. `python3 scripts/check_brand.py` → 0 FAIL (front matter, banned words, stale promises, demo tokens, tool/product skeleton,
   `/now` + `/ideas` data).
2. External links: `grep -ohE "https?://[^\")> ]+" src/blog/*.md src/data/*.json | sort -u | xargs -n1 curl -s -o /dev/null -L -m 15 -A "Mozilla/5.0" -w "%{http_code} %{url_effective}\n"`;
   403/999 from Cloudflare/LinkedIn are bot walls: open them once in a real browser.
3. `npm run build` exits 0; then delete `build/` (disk).
4. Screenshots light + dark at 1366 and 390 px of every changed page (headless Chrome against `python3 -m http.server`
   on `build/`); look at them.
5. Numbers repeated on home / `/now` / `/ideas` / OG cards match the source post.
