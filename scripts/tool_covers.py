#!/usr/bin/env python3
"""Product covers for the two static tools, built from the engine figures in public/tools/<slug>/hero.svg
(run `node scripts/tool_visuals.js` first). Typography + the real figure; no imagery.

    python3 scripts/tool_covers.py

Writes public/images/projects/<project>/cover.webp (1600×900, figure-first: cards on /tools, /projects and home) and
og.jpg (1200×630, title + figure for link previews).
Needs google-chrome (headless) and Pillow.
"""
import pathlib, subprocess, tempfile
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
TOOLS = [
    ('sheet-nesting', 'sheet-nesting-tool', 'Sheet Nesting',
     'True-shape DXF nesting for sign & laser shops.', 'Same 60 letters: 3 sheets in rows → 2 nested.'),
    ('cut-list', 'cut-list-tool', 'Cut List Optimiser',
     'Bars, tubes & raceways, with proof of how close to optimal.', '107 strips: 45 with first-fit → 44, the lower bound.'),
]
CSS = """
*{box-sizing:border-box;margin:0}
html,body{width:%(w)dpx;height:%(h)dpx;background:#f7f7f5;font-family:Inter,-apple-system,"Segoe UI",Roboto,sans-serif;color:#16181d}
.wrap{display:grid;grid-template-columns:%(left)dpx 1fr;gap:%(gap)dpx;align-items:center;height:100%%;padding:%(pad)dpx}
.k{font:600 %(k)dpx ui-monospace,Menlo,monospace;color:#a8520a;letter-spacing:.02em;margin-bottom:%(sp)dpx}
h1{font-size:%(h1)dpx;line-height:1.1;letter-spacing:-.02em;margin-bottom:%(sp)dpx}
p{font-size:%(p)dpx;line-height:1.35;color:#4b5563}
.n{margin-top:%(sp)dpx;font-weight:600;color:#16181d;font-size:%(p)dpx;line-height:1.35}
.fig{background:#fff;border:2px solid #e3e3df;border-radius:14px;padding:%(fp)dpx}
.fig svg{width:100%%;height:auto;display:block}
.fig{--sheet:#eef2f6;--sheetline:#94a3b8;--piece:#dbe8f6;--pieceline:#0b5cad}
"""

COVER_CSS = """
*{box-sizing:border-box;margin:0}
html,body{width:1600px;height:900px;background:#f7f7f5;font-family:Inter,-apple-system,"Segoe UI",Roboto,sans-serif;color:#16181d}
.wrap{display:flex;flex-direction:column;height:100%;padding:52px 64px 56px}
.t{display:flex;justify-content:space-between;align-items:baseline;gap:24px;margin-bottom:28px}
.k{font:600 30px ui-monospace,Menlo,monospace;color:#a8520a}
.n{font-size:30px;font-weight:600}
.fig{flex:1;display:flex;align-items:center;justify-content:center;background:#fff;border:2px solid #e3e3df;border-radius:16px;padding:28px;min-height:0}
.fig svg{max-width:100%;max-height:100%;width:auto;height:100%}
.fig{--sheet:#eef2f6;--sheetline:#94a3b8;--piece:#dbe8f6;--pieceline:#0b5cad}
"""

def render_cover(slug, name, num, out_png):
    import re
    svg = (ROOT / f'public/tools/{slug}/hero.svg').read_text()
    svg = re.sub(r' width="\d+" height="\d+"', '', svg, count=1)
    html = f'<!doctype html><html><head><meta charset="utf-8"><style>{COVER_CSS}</style></head><body><div class="wrap">' \
           f'<div class="t"><div class="k">{name} · free tool</div><div class="n">{num}</div></div><div class="fig">{svg}</div></div></body></html>'
    with tempfile.NamedTemporaryFile('w', suffix='.html', delete=False) as f:
        f.write(html); tmp = f.name
    try:
        subprocess.run(['google-chrome', '--headless=new', '--disable-gpu', '--hide-scrollbars', '--window-size=1600,900',
                        f'--screenshot={out_png}', f'file://{tmp}'], check=True, capture_output=True, timeout=60)
    finally:
        pathlib.Path(tmp).unlink()

def render(slug, name, line, num, w, h, out_png, scale):
    svg = (ROOT / f'public/tools/{slug}/hero.svg').read_text()
    svg = svg.replace(' width="640"', '', 1)
    import re
    svg = re.sub(r' height="\d+"', '', svg, count=1)
    css = CSS % dict(w=w, h=h, left=int(520 * scale), gap=int(56 * scale), pad=int(72 * scale), k=int(22 * scale), sp=int(18 * scale),
                     h1=int(64 * scale), p=int(27 * scale), fp=int(22 * scale))
    html = f'<!doctype html><html><head><meta charset="utf-8"><style>{css}</style></head><body><div class="wrap"><div>' \
           f'<div class="k">yigitc.tech/tools · free</div><h1>{name}</h1><p>{line}</p><p class="n">{num}</p></div>' \
           f'<div class="fig">{svg}</div></div></body></html>'
    with tempfile.NamedTemporaryFile('w', suffix='.html', delete=False) as f:
        f.write(html); tmp = f.name
    try:
        subprocess.run(['google-chrome', '--headless=new', '--disable-gpu', '--hide-scrollbars', f'--window-size={w},{h}',
                        f'--screenshot={out_png}', f'file://{tmp}'], check=True, capture_output=True, timeout=60)
    finally:
        pathlib.Path(tmp).unlink()

for slug, proj, name, line, num in TOOLS:
    d = ROOT / f'public/images/projects/{proj}'
    d.mkdir(parents=True, exist_ok=True)
    tmp = d / '_cover.png'
    render_cover(slug, name, num, tmp)
    Image.open(tmp).convert('RGB').save(d / 'cover.webp', 'WEBP', quality=86, method=6)
    render(slug, name, line, num, 1200, 630, tmp, 0.78)
    Image.open(tmp).convert('RGB').save(d / 'og.jpg', 'JPEG', quality=86, optimize=True)
    tmp.unlink()
    print(proj, (d / 'cover.webp').stat().st_size, (d / 'og.jpg').stat().st_size)
