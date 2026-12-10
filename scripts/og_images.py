#!/usr/bin/env python3
"""Typographic Open Graph cards (1200 × 630) for the site's index pages and the nesting tool.

No imagery, no generated art: monogram, page name, one plain sentence, one measured line.
Re-run after changing positioning copy:  python3 scripts/og_images.py [card ...]
Needs python playwright and Google Chrome (executable_path below). Writes public/images/og/*.png.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright

OUT = Path(__file__).resolve().parent.parent / "public" / "images" / "og"
CHROME = "/usr/bin/google-chrome"

MARK = """<svg viewBox="0 0 32 32" width="64" height="64"><rect width="32" height="32" rx="7" fill="#22252c"/>
<g fill="none" stroke="#f5a524" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
<path d="M5.5 8.5 10 15l4.5-6.5M10 15v8.5"/><path d="M26.5 11.2a5.6 6.4 0 1 0 0 8.6"/><path d="M22 22.6v1.6l-1.6 1.6"/></g></svg>"""

CARDS = {
    "home": ("Yiğit Çelik", "Applied AI and ML: forecasting, optimisation and AI agent systems, measured on real data.",
             "Forecasting · optimisation · AI agents — tested against a baseline"),
    "now": ("Now", "Launching a free sheet-nesting tool, measured material & quote audits, a weekly optimisation / applied-AI ladder, and research in Lisbon.",
            "Updated December 2026"),
    "ideas": ("Ideas & directions", "Tools, measured studies and research directions for operations — each marked exploring, building or shipped.",
              "Operations research · applied AI · decision science"),
    "blog": ("Writing", "Measured case studies and learning notes: problem → approach → measured result → limits.",
             "Nesting · simulation · queueing · forecasting · RAG"),
    "projects": ("Projects", "Optimisation & decision science, sign CAD and fabrication files, product visualisation.",
                 "Each with the problem, the approach and a measured result"),
    "sheet-nesting": ("Sheet Nesting", "Free true-shape DXF nesting for sign & laser shops. Runs in your browser; files never leave your computer.",
                      "109 real letter faces: 2 sheets where hand-laid rows needed 4"),
    "nesting-study": ("Nesting letter parts", "Same 109 acrylic letter faces, three methods: rows by hand, CP-SAT on bounding rectangles, a true-shape heuristic.",
                      "4 sheets → 3 → 2 · measured, with the limits"),
    "cut-list": ("Cut List Optimiser", "Free 1D cutting for bars, tubes and raceways: cut patterns, waste, cost and the gap to the best possible. Runs in your browser.",
                 "Same engine as the benchmark: FFD, column generation, ALNS"),
    "cutting-stock-study": ("Cutting bars to length", "First-fit decreasing vs column generation vs ALNS on 75 public instances and 18 sign-shop lists built from real job geometry.",
                            "Optimum on 18 → 28 → 32 of 75 · 45 bars → 44 = bound"),
}

HTML = """<!doctype html><html><head><meta charset="utf-8"><style>
html,body{{margin:0;width:1200px;height:630px;background:#16181d;color:#e9ebee;font-family:Lato,'Liberation Sans',sans-serif}}
.wrap{{box-sizing:border-box;height:630px;padding:72px 80px;display:flex;flex-direction:column;justify-content:space-between;
border-left:10px solid #f5a524}}
.top{{display:flex;align-items:center;gap:20px;font:600 26px 'DejaVu Sans Mono',monospace;color:#a9b0bb}}
h1{{font-size:{size}px;line-height:1.05;margin:0 0 22px;font-weight:900;letter-spacing:-.02em}}
p{{font-size:34px;line-height:1.35;margin:0;color:#e9ebee;max-width:980px}}
.foot{{font:500 24px 'DejaVu Sans Mono',monospace;color:#f5a524}}
</style></head><body><div class="wrap"><div class="top">{mark}<span>yigitc.tech</span></div>
<div><h1>{title}</h1><p>{text}</p></div><div class="foot">{foot}</div></div></body></html>"""


def main(only=None) -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=CHROME)
        page = browser.new_page(viewport={"width": 1200, "height": 630})
        for name, (title, text, foot) in CARDS.items():
            if only and name not in only:
                continue
            size = 92 if len(title) < 14 else 76
            page.set_content(HTML.format(mark=MARK, title=title, text=text, foot=foot, size=size))
            page.screenshot(path=str(OUT / f"{name}.png"))
            print("wrote", OUT / f"{name}.png")
        browser.close()


if __name__ == "__main__":
    import sys
    main(sys.argv[1:] or None)  # optional card names, e.g.  python3 scripts/og_images.py cut-list
