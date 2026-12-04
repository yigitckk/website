# yigitc.tech — design & content standard

Short version of the owner's standard (full notes: Obsidian vault, `👑 Sovereign Empire/Marka_ve_Tasarim_Standardi_2026-12-05.md`).
Applies to the React site, `public/tools/*` and `public/demos/*`.

## Positioning (use these words, keep them in sync)

- **Tagline:** Optimisation and applied AI for small manufacturers, measured on their own data.
- **Who:** industrial-engineering student (PAU, Türkiye); research semester at FCT NOVA, Lisbon, from February 2027.
- **Direction:** operations research & optimisation (incl. metaheuristics) · applied AI engineering (forward-deployed) ·
  industrial engineering & digital efficiency · decision science / MCDM · ML & data engineering · R&D.
- **Today:** 3D sign visualisation + fabrication files · free sheet-nesting tool · measured material & quote audit
  (first five shops free, for an anonymised case study).
- Lives in: `src/components/About.tsx` (`TAGLINE`), `scripts/postbuild.js` (home meta), `public/index.html`, `scripts/og_images.py`.

## Voice

- Plain British English, first person, short sentences. Say what was done and what came out.
- **Every claim measured:** a number, how it was measured, and its limits. No number → no claim. Numbers repeated on
  another page must match the source post exactly (e.g. nesting 4 → 2 sheets, £291 → £146; DES 7.6% late at 85% load).
- No hype: avoid *revolutionary, cutting-edge, seamless, AI-powered, sovereign, world-class, leverage, unlock*.
- Promise only what exists. Code not public → "available on request", never "will be published".
- Status words are fixed: **exploring** (thinking, may never happen) · **building** (being made) · **shipped** (published, linked).
- Client work stays anonymous; concept pieces are labelled as such; every case study ends with **Limits**.
- Post shape: problem → approach → measured result → limits.

## Tokens

| token | light | dark | use |
|---|---|---|---|
| `bg` | `#f7f7f5` | `#16181d` | page |
| `paper` | `#ffffff` | `#1d2027` | cards, embedded demos (`--bg` inside a demo) |
| `panel` | `#f7f7f5` | `#23272f` | controls inside demos |
| `fg` | `#16181d` | `#e9ebee` | text |
| `muted` | `#4b5563` | `#a9b0bb` | secondary text (≥ 7:1) |
| `line` | `rgba(0,0,0,.10)` / `#e3e3df` | `rgba(255,255,255,.10)` / `#343944` | borders, dividers |
| `primary` (`--acc` in tools) | `#a8520a` | `#f5a524` | links, primary buttons, the mark |
| `info` (`--acc`/`--info` in demos) | `#0b5cad` | `#7cc4f0` | data series, secondary emphasis |
| `ok` / `bad` | `#1b7f3b` / `#c62828` | `#4ade80` / `#f87171` | pass / fail only |

One accent (amber) per view. Blue is for data, not decoration. No gradients, glows or glass.

## Type & spacing

- Font stack: `Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`; monospace for meta only
  (dates, "Label →" links, status chips, tool units).
- Scale (desktop / mobile): hero name 2.5 / 1.9 rem · page h1 2 / 1.6 rem · tagline 1.25 / 1.1 rem · post h2 1.25 rem ·
  body 1 rem (posts 0.96 rem, line-height 1.85) · small 0.875 rem · meta/caption 0.8 rem · section label: overline 0.75 rem, letter-spacing 2.
- 8 px grid (MUI `spacing`). Card padding 16 px; between sections 64 px; reading column 720 px; tool pages 1120 px.
- Radius: cards 8–10 px, buttons 6–8 px, chips pill.

## Components

- **Card:** `paper` + 1 px `line`, no shadow at rest; hover = border turns `primary`. Lists of items go in one bordered
  card with dividers, not a stack of separate cards.
- **CTA:** one primary button per section; a CTA card may have a `primary` border (the only coloured border). Email CTAs use
  `mailto:` with a subject.
- **Figure:** real artifact + caption (markdown alt text renders as the caption). Charts are regenerated from the post's
  data (`scripts/blog_charts.py`), light background.
- **Table:** tabular numerals, right-aligned numbers, wrapped in `overflow-x:auto` with a min-width on mobile.
- **Demo iframe:** single HTML file, no libraries, `?theme=light|dark`, tokens above, `loading=lazy`, height =
  `scrollHeight` at 672 px + 30 px; when opened standalone it shows "← yigitc.tech" and "Read the write-up →".
- **Tool page:** site bar (mark + nav) → breadcrumb → h1 + one-sentence lede → privacy line → numbered step cards →
  How it works → Limits (`<details>`) → CTA → site footer. Favicon, OG card, sitemap entry (`scripts/postbuild.js`),
  and links from posts must be plain `<a>` (`MarkdownPage.tsx` treats `/tools/` and `/demos/` as static).
- **Footer:** same links everywhere (Now · Writing · Projects · Ideas · Nesting tool · Contact).
- **Every page links onward:** posts end with contact + writing/projects/tool links; projects end with a contact line.

## Images

- Real artifacts only: pipeline renders, charts from real runs, screenshots of the actual tool. No AI-generated images,
  no stock photos, no decorative illustration. Client marks are cropped out, never painted over.
- OG cards are typographic (`python3 scripts/og_images.py` → `public/images/og/*.png`, 1200 × 630).
- The mark is the stroked "YÇ" monogram (`src/components/Monogram.tsx`, `public/favicon.svg`); PNG icons are rendered
  from the SVG.
