"""Real-data charts for yigitc.tech blog posts (light, minimal, readable at 720 px).
Run locally: python3 scripts/blog_charts.py [queueing rag segments intermittent]
Inputs: the rag demo DATA, ~/online_retail.csv (user segmentation), ~/dev/intermittent-demand-audit/out/*.csv."""
import json, os, re
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

OUT = '/home/yigit/website/wt-blogviz/public/images/blog'
INK, MUTED, GRID = '#1f2328', '#57606a', '#e6e8eb'
BLUE, AMBER = '#1f5fbf', '#b45309'
plt.rcParams.update({
    'font.family': 'DejaVu Sans', 'font.size': 13, 'axes.edgecolor': '#c9ced4', 'axes.labelcolor': INK,
    'xtick.color': MUTED, 'ytick.color': MUTED, 'axes.titlesize': 15, 'axes.titleweight': 'bold',
    'axes.titlecolor': INK, 'axes.titlelocation': 'left', 'axes.titlepad': 14,
    'axes.spines.top': False, 'axes.spines.right': False, 'axes.grid': True, 'grid.color': GRID,
    'grid.linewidth': 0.8, 'axes.axisbelow': True, 'legend.frameon': False, 'savefig.facecolor': 'white',
})

def save(fig, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    fig.savefig(path, dpi=150, bbox_inches='tight', pad_inches=0.25)
    plt.close(fig)
    print('wrote', path)

# ---------- 1. queueing: Wq vs utilisation, theory + Lindley-recursion simulation ----------
def queueing():
    rng = np.random.default_rng(42)
    rho = np.linspace(0.30, 0.96, 300)
    mm1 = rho / (1 - rho)            # mean job = 1 h, so Wq in hours
    md1 = mm1 / 2                    # CV_s = 0 → half the wait (Kingman/P-K, exact for M/D/1)
    sim_rho = np.array([0.5, 0.6, 0.7, 0.8, 0.85, 0.9, 0.95])
    sim_w = []
    for r in sim_rho:
        n = 400_000
        a = rng.exponential(1 / r, n); s = rng.exponential(1.0, n)
        w = np.empty(n); w[0] = 0.0
        for i in range(1, n):
            w[i] = max(0.0, w[i - 1] + s[i - 1] - a[i])
        sim_w.append(w[n // 10:].mean())   # drop warm-up
    sim_w = np.array(sim_w)
    fig, ax = plt.subplots(figsize=(9, 4.8))
    ax.plot(rho * 100, mm1, color=BLUE, lw=2.4, label='M/M/1 formula  ρ/(1−ρ)  (random job lengths)')
    ax.plot(rho * 100, md1, color=AMBER, lw=2.0, ls='--', label='fixed 1-hour jobs (CV = 0): half the wait')
    ax.scatter(sim_rho * 100, sim_w, s=42, color=INK, zorder=5, label='simulation, 400k jobs per point')
    for r, txt in [(0.8, '80% busy → 4 h'), (0.9, '90% → 9 h'), (0.95, '95% → 19 h')]:
        y = r / (1 - r)
        ax.annotate(txt, (r * 100, y), xytext=(-12, 6), textcoords='offset points', ha='right', fontsize=12.5, color=INK, fontweight='bold')
    ax.set_xlim(30, 97); ax.set_ylim(0, 24)
    ax.set_xlabel('Machine utilisation ρ (%)'); ax.set_ylabel('Average wait in queue (hours)')
    ax.set_title('One machine, 1-hour average jobs: the wait explodes past ~80% busy')
    ax.legend(loc='upper left', fontsize=11.5)
    save(fig, f'{OUT}/queueing/wait-vs-utilisation.png')
    print('sim', dict(zip(sim_rho.round(2), sim_w.round(2))))

# ---------- 2. RAG chunk size: hit within a 512-word budget, BM25 vs dense, from the demo's DATA ----------
def rag():
    html = open('/home/yigit/website/wt-blogviz/public/demos/rag-chunk-size/index.html').read()
    d = json.loads(re.search(r'const DATA = (\{.*?\});\n', html, re.S).group(1))
    CH = ['32', '64', '128', '256', '512', 'paragraph']
    get = lambda ret, ch: next(r for r in d['results'] if r['retriever'] == ret and r['chunking'] == ch)
    rets = sorted({r['retriever'] for r in d['results']})
    print('retrievers', rets)
    bm = [get('bm25', c)['hit_budget'] for c in CH]
    de = [get([r for r in rets if r != 'bm25'][0], c)['hit_budget'] for c in CH]
    labels = ['32\nwords', '64', '128', '256', '512', 'para-\ngraph']
    x = np.arange(len(CH)); w = 0.36
    fig, ax = plt.subplots(figsize=(9, 4.8))
    b1 = ax.bar(x - w / 2, np.array(bm) * 100, w, color=BLUE, label='BM25 (keyword)')
    b2 = ax.bar(x + w / 2, np.array(de) * 100, w, color=AMBER, label='Dense (nomic-embed-text)')
    for bars in (b1, b2):
        for b in bars:
            ax.text(b.get_x() + b.get_width() / 2, b.get_height() + 1.2, f'{b.get_height():.0f}', ha='center', fontsize=11.5, color=INK)
    ax.set_xticks(x, labels); ax.set_ylim(0, 105); ax.set_ylabel('Answer inside retrieved context (%)')
    ax.set_xlabel('Chunk size'); ax.grid(axis='x', visible=False)
    ax.set_title(f"{d['params']['n_questions']} SQuAD questions, context fixed at {d['params']['budget_words']} words", pad=36)
    ax.legend(loc='lower left', bbox_to_anchor=(0, 1.0), fontsize=11.5, ncol=2, borderaxespad=0.2)
    save(fig, f'{OUT}/chunk-size/hit-within-budget.png')
    print('bm25', bm, 'dense', de)

# ---------- 3. user segmentation: re-run the notebook's RFM + KMeans(k=4) and plot segment profiles ----------
def segments():
    import pandas as pd
    from sklearn.preprocessing import StandardScaler
    from sklearn.cluster import KMeans
    df = pd.read_csv('/home/yigit/online_retail.csv', encoding='latin1')
    df = df.dropna(subset=['Customer ID']); df = df[df['Quantity'] > 0].copy()
    df['InvoiceDate'] = pd.to_datetime(df['InvoiceDate']); df['TotalPrice'] = df['Quantity'] * df['Price']
    ref = df['InvoiceDate'].max() + pd.Timedelta(days=1)
    rfm = df.groupby('Customer ID').agg(Recency=('InvoiceDate', lambda s: (ref - s.max()).days),
                                        Frequency=('Invoice', 'nunique'), Monetary=('TotalPrice', 'sum'))
    X = StandardScaler().fit_transform(np.log1p(rfm))
    rfm['Cluster'] = KMeans(n_clusters=4, random_state=42, n_init=10).fit_predict(X)
    prof = rfm.groupby('Cluster').agg(Recency=('Recency', 'mean'), Frequency=('Frequency', 'mean'),
                                      Monetary=('Monetary', 'median'), n=('Recency', 'size')).sort_values('Monetary', ascending=False)
    print(prof.round(1)); print('customers', len(rfm))
    fig, axes = plt.subplots(1, 3, figsize=(11, 4.2))
    names = [f'S{i + 1}\n{int(n):,}' for i, n in enumerate(prof['n'])]
    cols = ['#1f5fbf', '#4f86d6', '#b45309', '#8c959f']
    for ax, (col, lab) in zip(axes, [('Recency', 'Days since last order (mean)'), ('Frequency', 'Orders (mean)'), ('Monetary', 'Total spend, £ (median)')]):
        bars = ax.bar(names, prof[col], color=cols)
        for b in bars:
            v = b.get_height(); ax.text(b.get_x() + b.get_width() / 2, v * 1.02, f'{v:,.0f}', ha='center', fontsize=11, color=INK)
        ax.set_title(lab, fontsize=12.5, loc='left'); ax.grid(axis='x', visible=False)
        ax.tick_params(axis='x', labelsize=10.5); ax.set_ylim(0, prof[col].max() * 1.18)
    fig.suptitle(f'Four RFM segments from K-Means (k = 4), {len(rfm):,} UK retail customers', x=0.01, ha='left',
                 fontsize=14, fontweight='bold', color=INK)
    fig.text(0.01, -0.04, 'Segments sorted by spend; second line is customer count. Same pipeline as the post: log1p → standardise → K-Means.',
             fontsize=10.5, color=MUTED)
    fig.tight_layout()
    save(fig, f'{OUT}/user-segmentation/rfm-segment-profiles.png')

# ---------- 4. intermittent demand: same CSVs as the audit repo's charts_en.py, house style ----------
def intermittent():
    import pandas as pd
    from matplotlib.ticker import FuncFormatter
    src = '/home/yigit/dev/intermittent-demand-audit/out'
    LAB = {"düzgün (smooth)": "smooth", "düzensiz (erratic)": "erratic", "aralıklı (intermittent)": "intermittent",
           "yığınsal (lumpy)": "lumpy", "ölü (hiç hareket yok)": "dead (no movement)"}
    COL = {"intermittent": BLUE, "lumpy": AMBER, "smooth": "#1a7f37", "erratic": "#8250df"}
    df = pd.read_csv(f'{src}/01_parca_siniflandirma.csv'); df['cls'] = df['sinif'].map(LAB).fillna(df['sinif'])
    sub = df[np.isfinite(df['adi'])]
    fig, ax = plt.subplots(figsize=(9, 5.4))
    for k in ['intermittent', 'lumpy', 'smooth', 'erratic']:
        g = sub[sub['cls'] == k]
        ax.scatter(g['adi'], g['cv2'], s=9 if k in ('intermittent', 'lumpy') else 28, alpha=0.45 if k in ('intermittent', 'lumpy') else 0.95,
                   color=COL[k], label=f'{k} ({len(g):,})', linewidths=0)
    ax.axvline(1.32, color=MUTED, lw=1, ls='--'); ax.axhline(0.49, color=MUTED, lw=1, ls='--')
    ax.set_xscale('log'); ax.set_yscale('log')
    ax.text(1.36, 0.52, 'ADI 1.32 / CV² 0.49 cut-offs', color=MUTED, fontsize=11, va='bottom')
    ax.set_xlabel('ADI: average months between demands (log); dashed lines = 1.32 / 0.49 cut-offs'); ax.set_ylabel('CV²: variability of non-zero demand (log)')
    ax.set_title(f'{len(sub):,} moving parts on the Syntetos–Boylan–Croston plane')
    lg = ax.legend(loc='upper right', fontsize=11.5, markerscale=2.2)
    for h in lg.legend_handles: h.set_alpha(1)
    save(fig, f'{OUT}/intermittent/classification-en.png')

    m = pd.read_csv(f'{src}/08_secim_sonrasi_karsilastirma.csv')
    NAME = {"secilen": "per-part selection", "hareketli_ort12": "moving average (12 m)", "hareketli_ort6": "moving average (6 m)",
            "tsb_a0.2_b0.05": "TSB", "naive_ortalama": "naive mean (ERP-style)", "sba_a0.1": "SBA", "croston_a0.1": "Croston"}
    m['label'] = m['yaklasim'].map(NAME).fillna(m['yaklasim']); m = m.sort_values('test_mase_ortalama', ascending=False)
    fig, ax = plt.subplots(figsize=(9, 4.6))
    ax.barh(m['label'], m['test_mase_ortalama'], color=[AMBER if y == 'secilen' else '#8c959f' for y in m['yaklasim']], height=0.62)
    for i, v in enumerate(m['test_mase_ortalama']):
        ax.text(v + 0.015, i, f'{v:.3f}', va='center', fontsize=12, color=INK)
    ax.grid(axis='y', visible=False)
    ax.set_xlim(0, m['test_mase_ortalama'].max() * 1.13)
    ax.set_xlabel('Mean MASE, final 12 months held out (lower is better)')
    ax.set_title('Method comparison on 2,674 parts')
    ax.tick_params(axis='y', labelsize=12.5, colors=INK)
    save(fig, f'{OUT}/intermittent/methods-en.png')

    c = pd.read_csv(f'{src}/04_servis_stok_egrisi.csv')
    fig, ax = plt.subplots(figsize=(9, 4.8))
    ax.plot(c['baglanan_sermaye_eur'], c['karsilama_orani'] * 100, '-o', color=BLUE, lw=2.2, ms=5)
    for pct in (95, 99):
        r = c.iloc[(c['karsilama_orani'] - pct / 100).abs().argsort()].iloc[0]
        x, y = r['baglanan_sermaye_eur'], r['karsilama_orani'] * 100
        ax.scatter([x], [y], s=110, facecolors='none', edgecolors=AMBER, linewidths=2, zorder=5)
        ax.annotate(f"{y:.0f}% fill rate → €{x:,.0f}", (x, y), xytext=(10, -22), textcoords='offset points', fontsize=12.5, color=INK, fontweight='bold')
    ax.xaxis.set_major_formatter(FuncFormatter(lambda v, _: f'€{v/1000:.0f}k'))
    ax.set_xlabel('Capital tied up in stock (at €40 per part)'); ax.set_ylabel('Fill rate (%)')
    ax.set_title('Service level vs tied-up capital, 200 fastest-moving parts')
    save(fig, f'{OUT}/intermittent/service-capital-en.png')

if __name__ == '__main__':
    import sys
    for f in (sys.argv[1:] or ['queueing', 'rag', 'segments']):
        globals()[f]()
