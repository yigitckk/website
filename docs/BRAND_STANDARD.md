# yigitc.tech — Brand & UX quality standard

Binding for the React site and `public/demos/*` (and `public/tools/*` if a tool ever returns). Version 2026-12-21 (plain profile: one sans, light by default, plain nav and footer without motion, simpler home; before that 2026-12-20: repositioning to AI engineering, ML engineering and agentic development, content pruned to AI/ML/agent work, /direction, /agenda, /now, /ideas and the audit offer retired).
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

- **Identity (owner's call, 2026-12-20):** AI engineering, ML engineering, applied AI/ML and agentic development. Every
  piece of work is measured: evaluation sets, honest baselines, regression gates. Industrial engineering is his degree, not
  the headline. Manufacturing, nesting, stock and material topics are **not** positioning. No "problem families", no
  lanes, no paid-offer sections.
- **Pruning decision (owner's call, 2026-12-20): only AI / ML / agent work stays on the site.** Kept: the RAG chunk-size
  study (post `chunk-size-vs-retrieval-quality`), `x402-paid-tool` (a TOPSIS API agents pay per call), `outreach-eval`
  (hand-labelling an LLM email drafter; repo private, the deck PDF is linked), `llm-regression-gate` v0.1 (not yet public,
  no link) and the drawing-to-CAD checker (`cad-task-prep`). **Removed:** Cut List and Sheet Nesting tools and `/tools`,
  F1 strategy lab, field-service route optimiser, vendor selection MCDM, niche-topsis, DES second machine, forecasting /
  intermittent-demand audit, cutting stock, letter nesting, job queue, auth service, plotpoint, the signage pipeline,
  every sign / wallpaper / Etsy / product render ("Earlier CAD work") and user segmentation; their posts (cutting stock,
  DES, forecasting, nesting, queueing, job-queue and auth-service postmortems, user segmentation) moved to
  `src/blog/_archive/`. Static files of removed work (tools, demos, covers, galleries, OG cards) moved to `_archive/` at
  the repo root, outside `public/`, so they are kept but not deployed. Every old URL redirects: removed projects, `/tools`
  and the tool pages → `/projects`; archived posts and their demos → `/blog` (`src/data/redirects.json`, read by
  `src/data/build.ts` for React Router `<Navigate>` and by `scripts/postbuild.js` for meta-refresh stubs). /projects has
  no search or filter pills while the list is this short. Home *Libraries* lists only llm-regression-gate, marked
  *coming soon* until it is public (owner's call, 2026-12-21; the only allowed use of that phrase, see §2); the public
  repos (x402-paid-tool, cad-task-prep) are reached through their project cards. `check_brand.py` fails on links to removed
  work. New work must be AI engineering, ML engineering or agentic development to go on the site.
- **Tagline:** *AI engineering, ML engineering and agentic development, measured.*
  Lives in `src/components/About.tsx` (`TAGLINE`), `src/components/Seo.tsx`, `scripts/postbuild.js` (home meta),
  `public/index.html`, `scripts/og_images.py`. Change all together and re-run `python3 scripts/og_images.py home`.
  `check_brand.py` fails when a copy drifts.
- **Hero (home, `HERO` in About.tsx):** headline *Building AI systems you can check* + two short lines (`HERO.lines`,
  ≤ 50 words together): who I am, what I build and how it is measured; Lisbon from February 2027. No adjectives about
  myself. The current text is a draft marked `// DRAFT: owner to rewrite in own voice`.
- **What I work on** (`pillars` in `src/data/build.ts`): AI engineering (LLM apps, retrieval, evaluation, tools &
  protocols such as MCP) · ML engineering (models, forecasting, training, serving, monitoring) · Agentic development
  (agents, multi-agent systems, approvals and safety). On the home page only the three names, as ONE muted line under
  the hero, not a section; /about shows them with their lines. The *Areas I build and study in* list was dropped on
  2026-12-21 as padding.
- **About (`/about`, in this order):** short statement (`STATEMENT`, DRAFT-marked) → What I work on → Education and
  experience links (education, experience, certifications, highlights, CV).
- **Home, in this order (one plain page, close to cobanov.dev; owner's call 2026-12-21):**
  1. hero: one headline, two short lines, the three pillar names as one muted line;
  2. Things I build: all project cards with covers while there are ≤ 6 (`SELECTED` in `build.ts`, "All projects" link);
  3. Writing: 6 latest technical posts, title + summary + month;
  4. Libraries: `libraries` in `build.ts`, today only llm-regression-gate marked *coming soon*; the section hides when
     the list is empty;
  5. Highlights: 5 latest;
  6. Get in touch.

  Sections are separated by a 1 px divider, headed by a plain 1 rem / 600 label with a muted link on the right.
- **Per-project sites:** each project gets its own microsite, built separately; the main site only links to it. Data
  field `site?: string` on `WorkItem` (`build.ts`) and `Project` (`projects.json`), unset for now. When set, the card
  shows *Project site →* under its footer and the project page shows a *Project site →* button before the other links.
- **Nav:** Projects · Writing · Highlights · About (§6). `/tools` and the tool pages were removed on 2026-12-20 and redirect
  to `/projects`. `/direction`, `/agenda`, `/now` and `/ideas` are retired: React Router and `postbuild.js` redirect them to `/`.
- **Writing kinds:** technical studies (measured, AI tools allowed while building) vs **Essays & reading notes** (category
  `essays`, written by the owner by hand, no AI drafting — never generate these). Empty blog categories are hidden.
  Subjective or plan posts ("I counted my year", agendas) are not published. Unpublished posts move to
  `src/blog/_archive/` (not loaded, not pre-rendered; their old URLs redirect to `/blog`).
- `/highlights` = sourced record (`src/data/highlights.ts`: every entry links to its proof; "CV" when that is the only
  source; counts computed, not typed).

## 2. Voice and writing

- Plain British English (*utilisation, colour, optimise*), first person, short sentences, active verbs.
- **No number, no claim.** Every result states the number, how it was measured, and its limits. A number repeated on another
  page (home and /projects cards, covers, OG cards, project pages) must match the source post exactly. Current anchors:
  RAG dense 87% → 48% at 512-word chunks (300 SQuAD questions); outreach-eval validator vs hand labels 59% agreement,
  Cohen's κ 0.19; blind A/B v1 vs v2 over 30 pairs = 8 / 0 / 0 / 22 (v2 better / v1 better / both good / both bad); v3
  passed the gate 24/24 yet lost the blind test 1 to 7 against v2.2 (first 9 pairs); llm-regression-gate v0.1 = 52 tests,
  zero runtime dependencies.
- **Banned words:** revolutionary, cutting-edge, seamless, AI-powered, sovereign, world-class, leverage, unlock,
  game-changing, next-gen, supercharge. Also avoid unearned adjectives (*expert, passionate, robust* without a test).
- **Promise only what exists.** Code not public → "available on request". Never "will be published", "coming soon",
  "stay tuned". One exception, the owner's call of 2026-12-21: the home *Libraries* row for llm-regression-gate says
  *coming soon* until the package is public (§1). A planned item gives a month or no date, and moves to *shipped* with a link when done.
- **Status words (fixed):** `exploring` (thinking; may never happen) · `building` (being made) · `shipped` (published, linked).
- **Post shape:** problem → approach → measured result → **Limits** (a heading with that word) → onward links.
  Front matter: `title`, ISO `uploadDate` (`YYYY-MM-DD`), `category`, `tags`, `summary` (1–3 sentences, contains the
  headline number; it becomes the meta description). Optional `cover`/`coverAlt`/`ogImage` = real artifacts only.
- Client work is anonymous (no client names, marks or letter shapes that spell them); concept pieces are labelled
  *concept brand / portfolio piece*. Old learning notes stay, labelled by category and date; they are not rewritten.

## 3. Typography

**One readable sans for everything:** Inter (variable, weights 100–900), **self-hosted** from `public/fonts/`
(Latin + Latin Extended subsets from Fontsource 5.3.2, so ğ ş ı İ render in Inter; `@font-face` and a preload of the
Latin file in `public/index.html`). Licence: SIL Open Font License 1.1, which allows bundling and self-hosting; the
licence text ships next to the files as `public/fonts/OFL-Inter.txt`. Stack
`Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`, so the system sans covers the first paint.
Monospace (`ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`) **only** for code, package names and star counts;
dates, meta and links are in the sans. Numbers in tables, dates and result cards use `font-variant-numeric: tabular-nums`.

**Light mode is the default** for every visitor; dark only after the visitor picks it with the toggle (stored as
`localStorage.themeChoice`). Both themes use the §4 tokens.

| role | desktop | mobile | weight / line-height |
|---|---|---|---|
| hero headline (h1, home) | 2 rem | 1.625 rem | 600 / 1.25, letter-spacing −0.015em |
| page h1 | 2 rem | 1.6–1.625 rem | 600 / 1.25 |
| hero lines | 1.0625 rem (17 px) | 1 rem | 400 / 1.6, column ≤ 680 px |
| body, post body, project body | 1.0625 rem (17 px) | 1 rem (16 px) | 400 / 1.6–1.65, column 680–720 px |
| post h2 (h6, underlined) | 1.25 rem | 1.25 rem | 600 |
| section label / project h2 | 1 rem / 1.125 rem | same | 600 |
| row title, card title | 1 rem | 1 rem | 500 / 600, line-height 1.5 |
| row and card line (muted) | 0.9375 rem | 0.9375 rem | 400 / 1.6 |
| meta (dates, card footer, nav links) | 0.8125–0.9375 rem | same | 400 |

One h1 per page. Headings never skip a level. No all-caps, no overline labels.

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
- Breakpoints: mobile ≤ 600 px (MUI `sm`), tool layout collapses at 760 px. Test at **390 px** and **1366–1440 px**.
- Radius: cards 8–10 px, buttons/inputs 7–8 px, chips pill. Borders 1 px. No shadow at rest; hover = border turns `primary`.

## 6. Site components

- **Section label:** plain 1 rem / 500 heading, optional muted link on the right ("See all N", "GitHub").
- **Row:** title + one muted line (1 line desktop, 2 mobile) + right-aligned date or tag. Used for writing, open source,
  highlights. No cards. (`Row` in `src/components/ListBits.tsx`.)
- **Project card** (`WorkCard` / `WorkGrid` in `ListBits.tsx`, data `src/data/build.ts`): no box — the cover is the visual.
  - 16:9 cover, 10 px radius, 1 px `line` border (hover: border turns `muted`; no zoom, no lift).
  - Title 1 rem / 600; on the right the GitHub star count (`★ n`, mono 0.8 rem) only when the repo is public and the
    count is > 0. Counts are typed by hand with `STARS_CHECKED` (a date); never estimated.
  - Description: the item's `line`, ≤ 2 muted lines (clamped), states the measured result.
  - Footer row, sans 0.8125 rem muted, tabular numbers: `year · category` left, domain right (`yigitc.tech` or `github.com`).
  - *Project site →* (primary colour) under the footer, only when `site` is set (placeholder, unset today; §1).
  - Grid: 2 columns ≥ 600 px, 1 on mobile; column gap 24 px, row gap 40 px.
- **/projects** ("Things I have built" + one muted line): list label "All projects" on the left, count on the right,
  then the card grid. Since the 2026-12-20 pruning there are five projects, so no search box and no filter pills; bring
  them back (search 42 px, 10 px radius, `paper`; pills 32 px, filled when active, empty ones hidden, state in `?f=&q=`)
  only if the list grows past about ten. Card footer category labels: AI & LLM · Agents · Evaluation · Libraries.
- **CTA:** one primary button per section. E-mail CTAs are `mailto:` with a subject line. No paid-offer cards.
- **Status chip:** small outlined pill: `exploring` muted · `building` info blue (MUI `secondary`) · `shipped` primary amber.
- **Nav** (`NavBar.tsx`, since 2026-12-21): a plain bar in the page flow (not fixed, not floating, no blur, no
  motion), in the same 720 px column as the content. Left: the name *Yiğit Çelik* (sans 1 rem / 600, links home).
  Right: Projects · Writing · Highlights · About (0.9375 rem, muted; the current page in `fg`), then small icon links
  for GitHub (yigitckk), X (x.com/yigitopt), LinkedIn (yigitck) and email, and the theme toggle. Below 600 px the icons
  stay on the name's line and the four links take a second line. No monogram, no caret, no blinking or pulsing light.
- **Footer** (`SiteFooter.tsx`): a 1 px divider, then Projects · Writing · Highlights · About · Contact and the location
  line. Nothing else: the annealing dot field was removed on 2026-12-21. Every post ends with contact + onward links
  (`MarkdownPage.tsx`).

## 7. Tools and demos

### 7a. Product/tool pages

*No tool ships since the 2026-12-20 pruning (archived in `_archive/public/tools/`). The rules below stay for any tool that
returns.* A tool page is also the product page: a visitor must learn **what it is, who it is for, and whether the answer is any good**
without leaving it, and a desktop visitor (1366 × 768) must still see the upload zone above the fold. Reference:
`public/tools/sheet-nesting/` and `public/tools/cut-list/`; analysis behind it: Obsidian
`👑 Sovereign Empire/Urun_Sayfasi_UX_Analizi_2026-12-05.md` (Mert Cobanov's product pages: what we copied and what we didn't).

Load `<link rel="stylesheet" href="/tools/_shared/brand.css">` then `/tools/_shared/product.css` before the tool's own
`<style>`, and `<script src="/tools/_shared/product.js">` after the tool's scripts. Keep only tool-specific rules inline.

1. **Site bar** (monogram + Writing · Projects · Highlights · About) → `<header class="hero">`, two columns ≥ 900 px:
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
7. **Contact CTA** (`section.card.cta.offer#contact`, primary border): one line inviting a question or an odd file, one
   primary `mailto:` button with a subject naming the tool, one secondary link to the code. No paid offer.
8. **Footer:** site links (Home · Projects · Writing · Tools · the other tool · About · Contact) + "free tool, no tracking". Also: favicon links, OG card 1200 × 630,
   sitemap entry in `scripts/postbuild.js`, links from posts as plain `<a>`.

**Copy length:** hero text ≤ 70 words before the steps; one idea per section; numbers in the hero must match the study
(§2). **What we don't copy** from consumer product pages: stat walls, logo rows, testimonials, gradients, oversized
screenshots that push the tool below the fold.

**Tools index** (`/tools`, React route `src/pages/ToolsPage.tsx`, data `src/data/tools.ts`): one product card per tool
(cover = `public/images/projects/<slug>-tool/cover.webp`, made by `python3 scripts/tool_covers.py` from `hero.svg`), name +
`shipped · free` chip, value prop, **For**, a `Measured / You get / Is it optimal?` list, "Open the tool" (plain `<a>`) + study +
project links; then the three labels. Each tool is also a project in `projects.json` (category `tools`) and a card on
`/projects` (filter *Tools*); `/tools` is not in the nav. Adding a tool = tool page + `tools.ts` entry + project entry + sitemap.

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
- **Project covers** (every item in `src/data/build.ts`; `check_brand.py` fails on a missing file): 16:9, 1200 × 675
  WebP, ≤ 80 KB, stored in `public/images/covers/` (or the project's own folder for CAD renders). One look for all of
  them, made by `scripts/make_covers.py`:
  - background `#0d0f14`, 64 px side margins; label DejaVu Sans Mono Bold, amber `#f5a524`, upper case, top-left;
    headline DejaVu Sans Bold, `#e9ebee`, ≤ 2 lines, **states the measured result**; then ONE chart or diagram from the
    project's own numbers (series blue `#7cc4f0` then amber; pass/fail green `#4ade80` / red `#f87171`; grid `#23272f`).
  - **Live tools/pages:** a real headless screenshot in dark mode (1440 × 900), framed as a rounded window rising from the
    bottom edge under the label. Never a mock-up. (The `--tools` mode left `make_covers.py` with the tools; it is in git
    history.)
  - **Studies / repo-only work:** the chart cover above, numbers copied from the post or README (the script cites the
    source table in each function).
  - **Libraries:** solid colour from `LIB_COLOURS` (one per library), bold mono wordmark, two plain outline shapes
    (`llm-regression-gate`, 64 px so the wordmark clears the circle).
- WebP ≤ 1800 px on the long side, target ≤ 250 KB (hard cap 400 KB); OG cards are typographic PNG 1200 × 630
  (`scripts/og_images.py`); `og.jpg` for projects 1200 px.
- Every image has meaningful alt text; galleries are `loading=lazy` with width/height set (no layout shift).
- **The mark:** stroked "YÇ" monogram, amber on the dark tile (`public/favicon.svg`, `src/components/Monogram.tsx`).
  Icons: `favicon.svg`, `favicon.ico` (16/32/48), `favicon-16.png`, `favicon-32.png`, `apple-touch-icon.png` (180),
  `icon-192.png`, `icon-512.png`, all rendered from the SVG.

## 10. Accessibility

- Contrast per §4. Visible focus ring on every interactive element (`:focus-visible`, 2 px `info`).
- Everything works by keyboard: upload zone opens on Enter/Space, sliders are native `<input type=range>`.
- `prefers-reduced-motion` turns off transitions. **No ambient motion on the site** (2026-12-21: the footer annealing
  field, the nav caret blink and the cover zoom were removed). Hover only changes colours. No motion in tools, demos or
  posts beyond what a demo's own controls start.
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
   tagline in sync, no retired positioning or links, every project cover exists).
2. External links: `grep -ohE "https?://[^\")> ]+" src/blog/*.md src/data/*.json | sort -u | xargs -n1 curl -s -o /dev/null -L -m 15 -A "Mozilla/5.0" -w "%{http_code} %{url_effective}\n"`;
   403/999 from Cloudflare/LinkedIn are bot walls: open them once in a real browser.
3. `npm run build` exits 0; then delete `build/` (disk).
4. Screenshots light + dark at 1366 and 390 px of every changed page (headless Chrome against `python3 -m http.server`
   on `build/`); look at them.
5. Numbers repeated on home / `/projects` cards / covers / OG cards match the source post.
