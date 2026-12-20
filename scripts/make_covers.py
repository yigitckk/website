#!/usr/bin/env python3
"""Project covers for /projects and the home grid (docs/BRAND_STANDARD.md §9). One look for every cover:

    1200 × 675 WebP, background #0d0f14, 64 px side margins,
    label   : DejaVu Sans Mono Bold 17 px, amber #f5a524, upper case, top-left (y = 56 px)
    headline: DejaVu Sans Bold 40 px, #e9ebee, ≤ 2 lines, states the measured result
    figure  : ONE chart or diagram from the project's own numbers, below the headline (y ≈ 250–620 px),
              series blue #7cc4f0 then amber #f5a524; pass/fail green #4ade80 / red #f87171; grid #23272f; text #a9b0bb

Kinds
  study    : matplotlib chart/diagram from the numbers in the linked post or repo README (never invented).
  tool     : a real dark-mode headless screenshot of a live static page under public/, framed like a landing shot.
  library  : solid-colour wordmark with two plain geometric shapes (one colour per library, LIB_COLOURS).

    python3 scripts/make_covers.py                 # all study covers
    python3 scripts/make_covers.py rag x402        # only these
    uv run --with playwright python scripts/make_covers.py --tools   # tool screenshots (needs /usr/bin/google-chrome)

Writes public/images/covers/<key>.webp.
"""
import io
import sys
import threading
import functools
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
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


def forecasting():
    # src/blog/forecasting-a-part-that-moves-twice-a-year.md, test MASE (mean), lower is better
    rows = [("per-part selection", 0.892), ("moving average, 12 mo", 0.922), ("TSB", 1.001),
            ("naive mean (ERP-style)", 1.070), ("SBA", 1.313), ("Croston", 1.349)]
    fig, plt = frame("Intermittent demand · 2,674 real part series", "Choosing the method per part cuts\nerror 16.6% against an ERP-style average")
    ax = chart_axes(fig, left=MARGIN + 230)
    ax.grid(axis="y", visible=False)
    ax.grid(axis="x", color=GRID, lw=1)
    names = [r[0] for r in rows][::-1]
    vals = [r[1] for r in rows][::-1]
    cols = [BLUE if n == "per-part selection" else AMBER if "ERP" in n else "#3a4150" for n in names]
    ax.barh(names, vals, color=cols, height=0.62)
    for i, v in enumerate(vals):
        ax.text(v + 0.015, i, f"{v:.3f}", va="center", size=12, color=FG)
    ax.set_xlim(0, 1.5)
    ax.tick_params(axis="y", labelsize=13, labelcolor=FG)
    ax.set_xlabel("test MASE, mean over parts (lower is better)", size=12, labelpad=8)
    save(fig, plt, "intermittent-demand")


def des():
    # src/blog/discrete-event-simulation-second-machine.md, late jobs by orders/day
    lam = ["3.8", "4.0", "4.2"]
    one = [4.0, 7.6, 14.2]
    two = [0.04, 0.04, 0.05]
    fig, plt = frame("Discrete-event simulation · SimPy", "A second router pays once a late\njob costs more than about $270")
    ax = chart_axes(fig)
    import numpy as np
    x = np.arange(3)
    ax.bar(x - 0.19, one, 0.36, color=AMBER, label="1 router")
    ax.bar(x + 0.19, [max(v, 0.15) for v in two], 0.36, color=BLUE, label="2 routers")
    for i, v in enumerate(one):
        ax.text(i - 0.19, v + 0.4, f"{v:.1f}%", ha="center", size=13, color=FG)
        ax.text(i + 0.19, 0.6, f"{two[i]:.2f}%", ha="center", size=11, color=MUTED)
    ax.set_xticks(x, [f"{v} orders/day" for v in lam])
    ax.set_ylim(0, 16)
    ax.set_yticks([0, 5, 10, 15], ["0%", "5%", "10%", "15%"])
    ax.set_ylabel("late jobs", size=12)
    ax.legend(frameon=False, loc="upper left", fontsize=12, labelcolor=FG)
    save(fig, plt, "des-second-machine")


def cutting():
    # src/blog/cutting-stock-ffd-vs-column-generation.md: optimum reached on N of 75 public instances
    meth = ["first-fit decreasing", "column generation", "ALNS"]
    vals = [18, 28, 32]
    fig, plt = frame("1D cutting stock · 75 public instances", "Known optimum reached on\n18 → 28 → 32 of 75 instances")
    ax = chart_axes(fig)
    ax.bar(meth, vals, color=["#3a4150", BLUE, BLUE], width=0.5)
    for i, v in enumerate(vals):
        ax.text(i, v + 1, f"{v} / 75", ha="center", size=14, color=FG)
    ax.set_ylim(0, 40)
    ax.set_ylabel("instances solved to the optimum", size=12)
    ax.tick_params(axis="x", labelsize=13, labelcolor=FG)
    save(fig, plt, "cutting-stock")


def nesting():
    # src/blog/nesting-letter-parts-heuristic-vs-or-tools.md: 109 letter faces
    meth = ["rows by hand", "CP-SAT on rectangles", "true-shape heuristic"]
    vals = [4, 3, 2]
    fig, plt = frame("Nesting · 109 real letter faces", "4 sheets by hand, 2 with a\ntrue-shape heuristic (£291 → £146)")
    ax = chart_axes(fig)
    ax.bar(meth, vals, color=["#3a4150", "#3a4150", BLUE], width=0.5)
    for i, v in enumerate(vals):
        ax.text(i, v + 0.1, f"{v} sheets", ha="center", size=14, color=FG)
    ax.set_ylim(0, 5)
    ax.set_yticks([0, 1, 2, 3, 4])
    ax.set_ylabel("acrylic sheets used", size=12)
    ax.tick_params(axis="x", labelsize=13, labelcolor=FG)
    save(fig, plt, "letter-nesting")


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


def job_queue():
    # github.com/yigitckk/job-queue: job states
    fig, plt = frame("Job queue · PostgreSQL, no broker", "Atomic claims, bounded retries,\na dead-letter table")
    ax = diagram_axes(fig)
    box(ax, 0.1, 1.9, 2.0, 0.9, "queued", BLUE)
    box(ax, 3.6, 1.9, 2.0, 0.9, "running", BLUE)
    box(ax, 7.6, 2.6, 2.6, 0.9, "done", OK)
    box(ax, 7.6, 0.4, 2.6, 0.9, "dead letter", BAD)
    arrow(ax, (2.15, 2.35), (3.55, 2.35), "SKIP LOCKED", MUTED, dy=0.1)
    arrow(ax, (5.65, 2.55), (7.55, 3.0))
    ax.text(6.4, 2.95, "ok", size=11, color=OK, family="DejaVu Sans Mono", ha="center")
    arrow(ax, (5.65, 2.1), (7.55, 0.9))
    ax.text(6.9, 1.75, "max retries", size=11, color=BAD, family="DejaVu Sans Mono", ha="left")
    ax.annotate("", xy=(1.1, 1.85), xytext=(4.6, 1.85), arrowprops=dict(arrowstyle="-|>", color=AMBER, lw=1.5, connectionstyle="arc3,rad=-0.45"))
    ax.text(2.85, 0.75, "retry with backoff", ha="center", size=11, color=AMBER, family="DejaVu Sans Mono")
    save(fig, plt, "job-queue")


STUDIES = {"rag": rag, "forecasting": forecasting, "des": des, "cutting": cutting, "nesting": nesting,
           "x402": x402, "cad": cad_checker, "job-queue": job_queue}


# ----------------------------------------------------------------------------------------------- library covers
def library(key, name, colour):
    """Solid-colour wordmark cover with two plain shapes. Used for published packages only."""
    from PIL import Image, ImageDraw, ImageFont
    im = Image.new("RGB", (W, H), colour)
    d = ImageDraw.Draw(im)
    d.ellipse((W - 420, -140, W + 120, 400), outline=(255, 255, 255), width=3)
    d.rectangle((W - 300, H - 230, W - 120, H - 50), outline=(255, 255, 255), width=3)
    font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf", 72)
    d.text((MARGIN, H / 2), name, font=font, fill=(255, 255, 255), anchor="lm")
    OUT.mkdir(parents=True, exist_ok=True)
    im.save(OUT / f"{key}.webp", "WEBP", quality=90)


# ----------------------------------------------------------------------------------------------- tool covers
TOOLS = {"sheet-nesting-tool": ("/tools/sheet-nesting/", "Sheet Nesting · free browser tool"),
         "cut-list-tool": ("/tools/cut-list/", "Cut List Optimiser · free browser tool")}


def tools():
    from PIL import Image, ImageDraw, ImageFont, ImageFilter
    from playwright.sync_api import sync_playwright
    handler = functools.partial(SimpleHTTPRequestHandler, directory=str(ROOT / "public"))
    SimpleHTTPRequestHandler.log_message = lambda *a, **k: None
    srv = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{srv.server_address[1]}"
    mono = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf", 17)
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path="/usr/bin/google-chrome")
        page = b.new_page(viewport={"width": 1440, "height": 900}, color_scheme="dark", device_scale_factor=1)
        page.add_init_script("localStorage.setItem('themeChoice','dark')")
        for key, (url, label) in TOOLS.items():
            page.goto(base + url, wait_until="networkidle")
            page.wait_for_timeout(400)
            shot = Image.open(io.BytesIO(page.screenshot())).convert("RGB")
            # landing-shot frame: label top-left, the page as a rounded window rising from the bottom edge
            canvas = Image.new("RGB", (W, H), BG)
            d = ImageDraw.Draw(canvas)
            d.text((MARGIN, 44), label.upper(), font=mono, fill=AMBER)
            win_w = W - 2 * MARGIN
            s = shot.resize((win_w, int(shot.height * win_w / shot.width)), Image.LANCZOS)
            top = 92
            s = s.crop((0, 0, win_w, H - top + 20))
            mask = Image.new("L", s.size, 0)
            ImageDraw.Draw(mask).rounded_rectangle((0, 0, s.width - 1, s.height + 40), radius=14, fill=255)
            canvas.paste(s, (MARGIN, top), mask)
            ImageDraw.Draw(canvas).rounded_rectangle((MARGIN - 1, top - 1, MARGIN + win_w, H + 40), radius=14, outline="#343944", width=2)
            out = OUT / f"{key}.webp"
            OUT.mkdir(parents=True, exist_ok=True)
            canvas.save(out, "WEBP", quality=88)
            print(out.relative_to(ROOT), f"{out.stat().st_size // 1024} KB")
        b.close()
    srv.shutdown()


if __name__ == "__main__":
    args = sys.argv[1:]
    if "--tools" in args:
        tools()
    else:
        for k in (args or STUDIES):
            STUDIES[k]()
