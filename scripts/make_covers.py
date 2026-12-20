#!/usr/bin/env python3
"""Project covers for /projects and the home grid (docs/BRAND_STANDARD.md §9). One look for every cover:

    1200 × 675 WebP, background #0d0f14, 64 px side margins,
    label   : DejaVu Sans Mono Bold 17 px, amber #f5a524, upper case, top-left (y = 56 px)
    headline: DejaVu Sans Bold 40 px, #e9ebee, ≤ 2 lines, states the measured result
    figure  : ONE chart or diagram from the project's own numbers, below the headline (y ≈ 250–620 px),
              series blue #7cc4f0 then amber #f5a524; pass/fail green #4ade80 / red #f87171; grid #23272f; text #a9b0bb

Kinds
  study    : matplotlib chart/diagram from the numbers in the linked post or repo README (never invented).
  library  : solid-colour wordmark with two plain geometric shapes (one colour per library, LIB_COLOURS).
  (Tool screenshot covers and the covers of work removed on 2026-12-20 are in git history; see _archive/.)

    python3 scripts/make_covers.py                 # all study covers
    python3 scripts/make_covers.py rag outreach    # only these

Writes public/images/covers/<key>.webp.
"""
import io
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "images" / "covers"
W, H, DPI = 1200, 675, 100
BG, FG, MUTED, GRID = "#0d0f14", "#e9ebee", "#a9b0bb", "#23272f"
BLUE, AMBER, OK, BAD = "#7cc4f0", "#f5a524", "#4ade80", "#f87171"
MARGIN = 64
LIB_COLOURS = ["#1f4e8c", "#7a3e12", "#1b5e3b", "#5b2a6e"]  # restrained, one per library


# ----------------------------------------------------------------------------------------------- shared frame
def frame(label, headline):
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    plt.rcParams.update({"font.family": "DejaVu Sans", "text.color": FG, "axes.labelcolor": MUTED,
                         "xtick.color": MUTED, "ytick.color": MUTED, "axes.edgecolor": GRID})
    fig = plt.figure(figsize=(W / DPI, H / DPI), dpi=DPI, facecolor=BG)
    px = lambda x, y: (x / W, 1 - y / H)  # noqa: E731  (pixel → figure coords, y from the top)
    fig.text(*px(MARGIN, 56), label.upper(), family="DejaVu Sans Mono", weight="bold", size=13, color=AMBER, va="center")
    fig.text(*px(MARGIN, 96), headline, weight="bold", size=30, color=FG, va="top", linespacing=1.25)
    return fig, plt


def chart_axes(fig, top=262, bottom=612, left=MARGIN + 40, right=W - MARGIN):
    ax = fig.add_axes([left / W, 1 - bottom / H, (right - left) / W, (bottom - top) / H], facecolor=BG)
    for s in ("top", "right"):
        ax.spines[s].set_visible(False)
    for s in ("left", "bottom"):
        ax.spines[s].set_color(GRID)
    ax.tick_params(labelsize=12, length=0, pad=8)
    ax.grid(axis="y", color=GRID, lw=1)
    ax.set_axisbelow(True)
    return ax


def save(fig, plt, key):
    OUT.mkdir(parents=True, exist_ok=True)
    buf = io.BytesIO()
    fig.savefig(buf, format="png", dpi=DPI, facecolor=BG)
    plt.close(fig)
    from PIL import Image
    im = Image.open(buf).convert("RGB")
    assert im.size == (W, H), im.size
    path = OUT / f"{key}.webp"
    im.save(path, "WEBP", quality=88)
    print(path.relative_to(ROOT), f"{path.stat().st_size // 1024} KB")


def box(ax, x, y, w, h, text, colour=BLUE, fill=None, size=13):
    from matplotlib.patches import FancyBboxPatch
    ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0,rounding_size=0.12", fc=fill or BG, ec=colour, lw=1.6))
    ax.text(x + w / 2, y + h / 2, text, ha="center", va="center", size=size, color=FG)


def arrow(ax, a, b, text="", colour=MUTED, dy=0.18, size=11):
    ax.annotate("", xy=b, xytext=a, arrowprops=dict(arrowstyle="-|>", color=colour, lw=1.5, shrinkA=0, shrinkB=0))
    if text:
        ax.text((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + dy, text, ha="center", va="bottom", size=size, color=colour, family="DejaVu Sans Mono")


def diagram_axes(fig, top=250, bottom=630):
    ax = fig.add_axes([MARGIN / W, 1 - bottom / H, (W - 2 * MARGIN) / W, (bottom - top) / H], facecolor=BG)
    ax.set_xlim(0, 10.72)
    ax.set_ylim(0, 3.8)
    ax.axis("off")
    return ax


# ----------------------------------------------------------------------------------------------- study covers
def rag():
    # src/blog/chunk-size-vs-retrieval-quality.md, table "hit within the 512-word budget"
    sizes = ["32", "64", "128", "256", "512"]
    dense = [83.7, 87.3, 77.7, 66.0, 48.3]
    bm25 = [79.0, 86.7, 85.3, 86.3, 76.3]
    fig, plt = frame("RAG ablation · 300 SQuAD questions", "512-word chunks drop dense\nretrieval from 87% to 48%")
    ax = chart_axes(fig)
    x = range(len(sizes))
    ax.plot(x, dense, color=BLUE, lw=3, marker="o", ms=8)
    ax.plot(x, bm25, color=AMBER, lw=3, marker="o", ms=8, ls=(0, (5, 3)))
    ax.text(4.08, 48.3, "dense 48%", color=BLUE, size=13, va="center")
    ax.text(4.08, 76.3, "BM25 76%", color=AMBER, size=13, va="center")
    ax.text(1, 91.5, "87%", color=BLUE, size=13, ha="center")
    ax.set_xticks(list(x), [f"{s} words" for s in sizes])
    ax.set_xlim(-0.2, 4.75)
    ax.set_ylim(40, 100)
    ax.set_yticks([40, 60, 80, 100], ["40%", "60%", "80%", "100%"])
    ax.set_xlabel("chunk size (context fixed at 512 words)", size=12, labelpad=8)
    save(fig, plt, "rag-chunk-size")


def x402():
    # github.com/yigitckk/x402-paid-tool: the HTTP 402 handshake, testnet only
    fig, plt = frame("x402 · HTTP 402 Payment Required · testnet", "An API that AI agents\npay per call")
    ax = diagram_axes(fig)
    box(ax, 0.2, 1.3, 2.2, 1.1, "AI agent", BLUE)
    box(ax, 8.3, 1.3, 2.2, 1.1, "TOPSIS API", AMBER)
    arrow(ax, (2.5, 2.75), (8.2, 2.75), "1  GET /rank", MUTED, dy=0.08)
    ax.plot([2.4, 2.5], [2.2, 2.75], color=MUTED, lw=0)
    arrow(ax, (8.2, 2.05), (2.5, 2.05), "2  402 Payment Required", AMBER, dy=0.08)
    arrow(ax, (2.5, 1.35), (8.2, 1.35), "3  retry with a signed USDC authorisation", BLUE, dy=0.08)
    arrow(ax, (8.2, 0.65), (2.5, 0.65), "4  200 OK + ranking", OK, dy=0.08)
    ax.text(5.36, 0.05, "replayed or tampered payments are rejected", ha="center", size=12, color=BAD, family="DejaVu Sans Mono")
    save(fig, plt, "x402-paid-tool")


def cad_checker():
    # github.com/yigitckk/cad-task-prep README: 5 reference models pass, 15 deliberately broken models fail
    fig, plt = frame("Drawing-to-CAD checker · STEP files", "Every deliberately broken\nmodel fails: 15 of 15")
    ax = diagram_axes(fig)
    ax.text(0.1, 3.5, "reference models", size=13, color=MUTED)
    for i in range(5):
        box(ax, 0.1 + i * 0.95, 2.55, 0.8, 0.75, "PASS", OK, size=10)
    ax.text(0.1, 2.1, "broken models: missing counterbore, inches, open shell, mesh as STEP, …", size=13, color=MUTED)
    for i in range(15):
        r, c = divmod(i, 10)
        box(ax, 0.1 + c * 0.95, 1.1 - r * 0.95, 0.8, 0.75, "FAIL", BAD, size=10)
    save(fig, plt, "cad-task-prep")


def outreach():
    # src/data/projects.json "outreach-eval" (from ~/projects/outreach-eval/analysis/02_v1_v2_karsilastirma.md):
    # blind A/B of drafter v1 vs v2 over 30 pairs
    cats = ["v2 better", "v1 better", "both good", "both bad"]
    vals = [8, 0, 0, 22]
    fig, plt = frame("LLM evaluation · blind A/B · 30 pairs", "v2 won every pick, but I would\nsend neither in 22 of 30 pairs")
    ax = chart_axes(fig)
    ax.bar(cats, [max(v, 0.25) for v in vals], color=[BLUE, "#3a4150", "#3a4150", BAD], width=0.5)
    for i, v in enumerate(vals):
        ax.text(i, max(v, 0.25) + 0.6, str(v), ha="center", size=15, color=FG)
    ax.set_ylim(0, 26)
    ax.set_yticks([0, 10, 20])
    ax.set_ylabel("pairs", size=12)
    ax.tick_params(axis="x", labelsize=13, labelcolor=FG)
    save(fig, plt, "outreach-eval")


def lrg():
    # llm-regression-gate v0.1 (not yet public): library wordmark
    library("llm-regression-gate", "llm-regression-gate", LIB_COLOURS[0], size=64)  # 72 px runs into the circle


STUDIES = {"rag": rag, "x402": x402, "cad": cad_checker, "outreach": outreach, "lrg": lrg}


# ----------------------------------------------------------------------------------------------- library covers
def library(key, name, colour, size=72):
    """Solid-colour wordmark cover with two plain shapes, for packages (llm-regression-gate: v0.1, not yet public)."""
    from PIL import Image, ImageDraw, ImageFont
    im = Image.new("RGB", (W, H), colour)
    d = ImageDraw.Draw(im)
    d.ellipse((W - 420, -140, W + 120, 400), outline=(255, 255, 255), width=3)
    d.rectangle((W - 300, H - 230, W - 120, H - 50), outline=(255, 255, 255), width=3)
    font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf", size)
    d.text((MARGIN, H / 2), name, font=font, fill=(255, 255, 255), anchor="lm")
    OUT.mkdir(parents=True, exist_ok=True)
    im.save(OUT / f"{key}.webp", "WEBP", quality=90)


if __name__ == "__main__":
    for k in (sys.argv[1:] or STUDIES):
        STUDIES[k]()
