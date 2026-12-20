#!/usr/bin/env python3
"""Brand & content lint for yigitc.tech (docs/BRAND_STANDARD.md §12). Read-only; exits 1 on any FAIL.

    python3 scripts/check_brand.py          # from the repo root

Checks
  posts   : front matter has title, ISO uploadDate, category, summary; no banned words; no
            stale promises ("will be published", "coming soon"); no leftover HTML comments.
  demos   : favicon, ?theme= support, standalone back-link, canonical token values.
  tools   : load /tools/_shared/brand.css + product.css, favicon, Limits, privacy line, product template (hero, who,
            3 steps, figure, verdict badge, optimality box, FAQ, contact CTA), banned words. (No tools ship since the
            2026-12-20 pruning; they live in _archive/public/tools/. The check stays for any tool that comes back.)
  position: the tagline is identical in every file that carries it (§1); the retired positioning (problem families,
            /now, /ideas, /direction, /agenda, the material & quote audit offer) does not come back in src/ or tools.
  covers  : every item in src/data/build.ts and src/data/projects.json points at an existing cover / OG image (§9).
  pruning : (2026-12-20, §1) no page links to removed work (tools, removed projects, archived posts and demos);
            every removed URL has a redirect; links to /projects/<slug> and /blog/<slug> resolve.
External links are not fetched here (bot walls make that flaky); see the standard for the curl loop.
"""
import json, re, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
BANNED = ['revolutionary', 'cutting-edge', 'seamless', 'ai-powered', 'sovereign', 'world-class', 'leverage', 'unlock',
          'game-changing', 'next-gen', 'supercharge']
STALE = ['will be published', 'coming soon', 'will be released', 'stay tuned', 'tbd', 'todo']
# canonical demo tokens (light, dark). Demos use --bg for the paper colour and --acc for the data colour (blue).
DEMO_TOKENS = {
    '--fg': ('#16181d', '#e9ebee'), '--muted': ('#4b5563', '#a9b0bb'), '--line': ('#e3e3df', '#343944'),
    '--bg': ('#ffffff', '#1d2027'), '--panel': ('#f7f7f5', '#23272f'),
    '--ok': ('#1b7f3b', '#4ade80'), '--bad': ('#c62828', '#f87171'),
}
fails, warns = [], []
def fail(m): fails.append(m)
def warn(m): warns.append(m)

def tokens(block):
    return dict(re.findall(r'(--[a-z0-9-]+)\s*:\s*([^;]+);', block))

# ---- posts
for f in sorted((ROOT / 'src/blog').glob('*.md')):
    t = f.read_text()
    m = re.match(r'---\n(.*?)\n---\n', t, re.S)
    if not m:
        fail(f'{f.name}: no front matter'); continue
    fm, body = m.group(1), t[m.end():]
    for key in ('title', 'uploadDate', 'category', 'summary'):
        if not re.search(rf'^{key}:', fm, re.M):
            fail(f'{f.name}: front matter missing {key}')
    d = re.search(r'^uploadDate:\s*"?([^"\n]+)', fm, re.M)
    if d and not re.fullmatch(r'\d{4}-\d{2}-\d{2}', d.group(1).strip()):
        fail(f'{f.name}: uploadDate not ISO ({d.group(1)})')
    low = re.sub(r'```.*?```', '', body, flags=re.S).lower()
    for w in BANNED:
        if re.search(rf'\b{re.escape(w)}\b', low):
            fail(f'{f.name}: banned word "{w}"')
    for w in STALE:
        if re.search(rf'\b{re.escape(w)}\b', low):
            fail(f'{f.name}: stale promise "{w}"')
    if '<!--' in body:
        warn(f'{f.name}: HTML comment left in post')
    if not re.search(r'^#+ .*limit', body, re.I | re.M):
        warn(f'{f.name}: no "Limits" heading')

# ---- demos
for f in sorted((ROOT / 'public/demos').glob('*/index.html')):
    t, name = f.read_text(), f.parent.name
    if 'favicon' not in t: fail(f'demo {name}: no favicon link')
    if 'theme' not in t: fail(f'demo {name}: ignores ?theme=')
    if 'window.self === window.top' not in t: fail(f'demo {name}: no standalone back-link bar')
    light = re.search(r':root\s*\{([^}]*)\}', t)
    dark = re.search(r':root\.dark\s*\{([^}]*)\}', t)
    if not (light and dark):
        warn(f'demo {name}: token blocks not found'); continue
    L, D = tokens(light.group(1)), tokens(dark.group(1))
    for k, (lv, dv) in DEMO_TOKENS.items():
        if k in L and L[k].lower() != lv: fail(f'demo {name}: {k} light = {L[k]} (standard {lv})')
        if k in D and D[k].lower() != dv: fail(f'demo {name}: {k} dark = {D[k]} (standard {dv})')

# ---- tools
for f in sorted((ROOT / 'public/tools').glob('*/index.html')):
    t, name = f.read_text(), f.parent.name
    if '/tools/_shared/brand.css' not in t: fail(f'tool {name}: does not load /tools/_shared/brand.css')
    if 'favicon' not in t: fail(f'tool {name}: no favicon link')
    if not re.search(r'>\s*Limits', t): fail(f'tool {name}: no Limits section')
    if 'class="privacy"' not in t: warn(f'tool {name}: no privacy line')
    if 'og:image' not in t: fail(f'tool {name}: no og:image')
    # product-page template (BRAND_STANDARD §7a)
    if '/tools/_shared/product.css' not in t: fail(f'tool {name}: does not load /tools/_shared/product.css')
    if '/tools/_shared/product.js' not in t: warn(f'tool {name}: does not load /tools/_shared/product.js')
    for sel, what in (('class="hero"', 'product hero'), ('class="who"', '"For …" line'), ('class="steps"', '3-step how-to'),
                      ('class="fig"', 'real figure'), ('id="verdict"', 'result badge'), ('id="optimal"', '"Is this result optimal?" box'),
                      ('class="card faq', 'FAQ'), ('cta offer', 'contact CTA')):
        if sel not in t: fail(f'tool {name}: no {what} ({sel})')
    if 'class="steps"' in t:
        steps = re.search(r'<ol class="steps".*?</ol>', t, re.S)
        if steps and steps.group(0).count('<li') != 3: fail(f'tool {name}: how-to must have exactly 3 steps')
    hero_svg = f.parent / 'hero.svg'
    if 'class="fig"' in t and hero_svg.exists() and hero_svg.stat().st_size > 40_000:
        warn(f'tool {name}: hero.svg over 40 KB')
    low = re.sub(r'<script.*?</script>', '', t, flags=re.S).lower()
    for w in BANNED:
        if re.search(rf'\b{re.escape(w)}\b', low): fail(f'tool {name}: banned word "{w}"')

# ---- positioning (BRAND_STANDARD §1)
TAGLINE = 'AI engineering, ML engineering and agentic development, measured.'
for rel in ('src/components/About.tsx', 'src/components/Seo.tsx', 'scripts/postbuild.js', 'public/index.html', 'scripts/og_images.py',
            'docs/BRAND_STANDARD.md'):
    if TAGLINE not in (ROOT / rel).read_text():
        fail(f'{rel}: tagline missing or out of sync (expected "{TAGLINE}")')
RETIRED = [r'Problems I work on', r'problem famil', r'five lanes', r'material (?:&|&amp;|and) quote audit', r'measured material audit',
           r'Ask for (?:a free )?(?:an )?audit', r'For shop work, attach a DXF', r'Applied AI and ML: forecasting, optimisation']
RETIRED_LINK = re.compile(r"""(?:to|href)=["'{`]+/(?:now|ideas|direction|agenda)\b""")
scan = [f for f in (ROOT / 'src').rglob('*') if f.suffix in ('.ts', '.tsx', '.json', '.md') and '_archive' not in f.parts]
scan += list((ROOT / 'public/tools').glob('*/index.html')) + [ROOT / 'public/index.html', ROOT / 'scripts/postbuild.js']
for f in scan:
    txt = f.read_text()
    for pat in RETIRED:
        if re.search(pat, txt, re.I):
            fail(f'{f.relative_to(ROOT)}: retired positioning "{pat}"')
    if f.suffix in ('.tsx', '.html') and RETIRED_LINK.search(txt):
        fail(f'{f.relative_to(ROOT)}: links to a retired page')

# ---- covers (§9): every catalogue cover exists
build_ts = (ROOT / 'src/data/build.ts').read_text()
for c in re.findall(r"cover: '([^']+)'", build_ts):
    if not (ROOT / 'public' / c.lstrip('/')).exists():
        fail(f'build.ts: cover {c} does not exist')
projects = json.loads((ROOT / 'src/data/projects.json').read_text())['projects']
for p in projects:
    for k in ('cover', 'ogImage'):
        if p.get(k) and not (ROOT / 'public' / p[k].lstrip('/')).exists():
            fail(f'projects.json {p["slug"]}: {k} {p[k]} does not exist')
    for l in p['links']:
        if l['url'].startswith('/') and not l['url'].startswith('/projects/') and not (ROOT / 'public' / l['url'].lstrip('/')).exists():
            fail(f'projects.json {p["slug"]}: link {l["url"]} is not a file under public/')

# ---- pruning (§1, 2026-12-20): removed work stays off the site, its old URLs redirect
red = json.loads((ROOT / 'src/data/redirects.json').read_text())
archived = sorted(f.stem for f in (ROOT / 'src/blog/_archive').glob('*.md'))
if sorted(red['archivedPosts']) != archived:
    fail('src/data/redirects.json: archivedPosts out of sync with src/blog/_archive/*.md')
removed = red['toHome'] + red['toProjects'] + red['toBlog'] + [f'/blog/{s}' for s in archived]
live_slugs = {p['slug'] for p in projects}
live_posts = {f.stem for f in (ROOT / 'src/blog').glob('*.md')}
for s in [r[len('/projects/'):] for r in red['toProjects'] if r.startswith('/projects/')]:
    if s in live_slugs: fail(f'redirects.json: /projects/{s} redirects but the project is still live')
for d in ('public/tools',):
    if (ROOT / d).exists() and any((ROOT / d).glob('*/index.html')) and '/tools' in red['toProjects']:
        fail(f'{d}: tools are back in public/ but /tools still redirects')
for r_ in red['toBlog']:
    if (ROOT / 'public' / r_.lstrip('/')).exists(): fail(f'{r_}: still in public/ but redirected')
link_re = re.compile(r'''(?:to|href|url)\s*[=:]\s*[{"'`]*(/(?:projects|blog|tools|demos)/[A-Za-z0-9_./-]*)|\]\((/(?:projects|blog|tools|demos)/[^)\s#?]*)''')
scan2 = [f for f in (ROOT / 'src').rglob('*') if f.suffix in ('.ts', '.tsx', '.json', '.md') and '_archive' not in f.parts and f.name != 'redirects.json']
scan2 += [ROOT / 'public/index.html'] + list((ROOT / 'public/demos').glob('*/index.html'))
for f in scan2:
    for m in link_re.finditer(f.read_text()):
        u = (m.group(1) or m.group(2)).rstrip('/')
        if u.startswith('/demos/') or u.startswith('/tools/') and not u.endswith('.html'):
            base = '/'.join(u.split('/')[:3])
        else:
            base = u
        if any(base == x or u == x for x in removed) or u.startswith('/tools'):
            fail(f'{f.relative_to(ROOT)}: links to removed work {u}')
        elif u.startswith('/projects/') and u.split('/')[2] not in live_slugs:
            fail(f'{f.relative_to(ROOT)}: links to unknown project {u}')
        elif u.startswith('/blog/') and u.split('/')[2] not in live_posts:
            fail(f'{f.relative_to(ROOT)}: links to unknown post {u}')

for w in warns: print('WARN', w)
for m in fails: print('FAIL', m)
print(f'{len(fails)} fail, {len(warns)} warn')
sys.exit(1 if fails else 0)
