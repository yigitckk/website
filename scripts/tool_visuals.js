#!/usr/bin/env node
/*
 * Product-page visuals for the static tools, generated from the tools' own engines (no hand drawing):
 *   public/tools/sheet-nesting/hero.svg  – the tool's sample DXF (×6, 60 parts): rows of bounding boxes vs the tool's nest
 *   public/tools/cut-list/hero.svg       – the study's combined letter-return list (107 strips): FFD vs the tool's best plan
 * Colours are CSS custom properties with light fallbacks, so the SVG follows the page theme when inlined
 * and still renders when used as <img>. Re-run after an engine change:  node scripts/tool_visuals.js
 * Prints the numbers each figure shows; the captions in the tool pages must match them.
 */
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const DXF = require(path.join(root, 'public/tools/sheet-nesting/dxf.js'));
const Nest = require(path.join(root, 'public/tools/sheet-nesting/nest.js'));
const Cut = require(path.join(root, 'public/tools/cut-list/engine.js'));

const r1 = (v) => Math.round(v * 10) / 10;
const STYLE = `<style>
.sh{fill:var(--sheet,#eef2f6);stroke:var(--sheetline,#94a3b8);stroke-width:1}
.pt{fill:var(--piece,#dbe8f6);stroke:var(--pieceline,#0b5cad);stroke-width:.8}
.bx{fill:none;stroke:var(--sheetline,#94a3b8);stroke-width:.6;stroke-dasharray:3 2}
.pc{fill:var(--pieceline,#0b5cad);opacity:.6}.kp{fill:var(--ok,#1b7f3b);opacity:.45}.sc{fill:var(--bad,#c62828);opacity:.45}
.lb{font:600 19px Inter,system-ui,sans-serif;fill:var(--fg,#16181d)}
.mu{font:15px Inter,system-ui,sans-serif;fill:var(--muted,#4b5563)}
</style>`;

// ---------------------------------------------------------------- sheet nesting
function nestingFigure() {
  const text = fs.readFileSync(path.join(root, 'public/tools/sheet-nesting/sample-sign.dxf'), 'utf8');
  const parsed = DXF.parse(text, { units: 'auto' });
  const layers = new Set(DXF.defaultLayers(parsed.layers));
  const base = DXF.buildParts(parsed.loops.filter((l) => layers.has(l.layer)), 0.01);
  const QTY = 6, W = 2440, H = 1220, gap = 5, margin = 5; // the tool's sample run: qty 6, default settings
  const parts = [];
  for (let q = 0; q < QTY; q++) base.forEach((p, k) => parts.push({ id: `1:${k}:${q}`, shape: `1:${k}`, outer: p.outer, holes: p.holes, area: p.area, w: p.w, h: p.h }));
  const res = Nest.nestBest(parts, { W, H, gap, margin, cell: 2.5, rots: [0, 90, 180, 270], orders: ['area'] });
  const byId = new Map(parts.map((p) => [p.id, p]));
  const toolSheets = Array.from({ length: res.sheets }, () => []);
  for (const q of res.placements) toolSheets[q.sheet].push(Nest.placedRings(byId.get(q.id), q));

  // baseline: rows of bounding rectangles, tallest first, no rotation (how parts are often laid out by hand)
  const rows = [];
  const order = parts.slice().sort((a, b) => b.h - a.h || b.w - a.w);
  let sheet = [], x = margin, y = margin, rowH = 0;
  const handSheets = [sheet];
  for (const p of order) {
    if (x + p.w > W - margin) { x = margin; y += rowH + gap; rowH = 0; }
    if (y + p.h > H - margin) { sheet = []; handSheets.push(sheet); x = margin; y = margin; rowH = 0; }
    const b = bboxOf(p.outer);
    const rings = [p.outer].concat(p.holes || []).map((r) => r.map(([px, py]) => [px - b.x0 + x, py - b.y0 + y]));
    sheet.push({ rings, box: [x, y, p.w, p.h] });
    x += p.w + gap; rowH = Math.max(rowH, p.h);
  }
  rows.push({ label: `Rows of bounding boxes: ${handSheets.length} sheets`, sub: 'tallest first, no rotation', sheets: handSheets.map((s) => s.map((it) => ({ rings: it.rings, box: it.box }))) });
  rows.push({ label: `This tool: ${res.sheets} sheets`, sub: 'true shape, letters in each other’s counters', sheets: toolSheets.map((s) => s.map((rings) => ({ rings }))) });

  const VW = 640, pad = 0, cols = Math.max(handSheets.length, res.sheets), sgap = 10;
  const sw = (VW - (cols - 1) * sgap) / cols, s = sw / W, sh = H * s;
  let out = '', Y = 0;
  for (const row of rows) {
    out += `<text class="lb" x="0" y="${Y + 19}">${row.label}</text><text class="mu" x="0" y="${Y + 40}">${row.sub}</text>`;
    Y += 50;
    row.sheets.forEach((items, i) => {
      const X0 = pad + i * (sw + sgap);
      out += `<rect class="sh" x="${r1(X0)}" y="${r1(Y)}" width="${r1(sw)}" height="${r1(sh)}" rx="2"/>`;
      for (const it of items) {
        if (it.box) out += `<rect class="bx" x="${r1(X0 + it.box[0] * s)}" y="${r1(Y + (H - it.box[1] - it.box[3]) * s)}" width="${r1(it.box[2] * s)}" height="${r1(it.box[3] * s)}"/>`;
        const d = it.rings.map((r) => 'M' + simplify(r, 4 / s).map(([px, py]) => `${r1(X0 + px * s)} ${r1(Y + (H - py) * s)}`).join('L') + 'Z').join('');
        out += `<path class="pt" fill-rule="evenodd" d="${d}"/>`;
      }
    });
    Y += sh + 22;
  }
  const VH = Math.ceil(Y - 8);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VW} ${VH}" width="${VW}" height="${VH}" role="img" aria-labelledby="nestT"><title id="nestT">The tool's sample file, 60 letter parts on 2440 × 1220 mm sheets: rows of bounding boxes need ${handSheets.length} sheets, the tool's true-shape nest needs ${res.sheets}.</title>${STYLE}${out}</svg>\n`;
  fs.writeFileSync(path.join(root, 'public/tools/sheet-nesting/hero.svg'), svg);
  const area = res.metrics.partArea, usable = (W - 2 * margin) * (H - 2 * margin);
  console.log(`nesting: ${parts.length} parts, rows ${handSheets.length} sheets, tool ${res.sheets} sheets, util ${res.metrics.util.toFixed(1)}%, area floor ${Math.ceil(area / usable - 1e-9)} sheet(s), svg ${svg.length} B`);
}

function bboxOf(r) { let x0 = Infinity, y0 = Infinity; for (const [x, y] of r) { if (x < x0) x0 = x; if (y < y0) y0 = y; } return { x0, y0 }; }
// drop points closer than tol to the previous kept point (figure only; keeps file size small)
function simplify(r, tol) {
  const out = [r[0]];
  for (let i = 1; i < r.length; i++) { const [a, b] = out[out.length - 1]; if (Math.hypot(r[i][0] - a, r[i][1] - b) >= tol) out.push(r[i]); }
  return out.length >= 3 ? out : r;
}

// ---------------------------------------------------------------- cut list
function cutFigure() {
  const src = path.join(process.env.HOME, 'projects/cut-stock-1d/data/realistic/returns_all.json');
  const J = JSON.parse(fs.readFileSync(src, 'utf8'));
  const items = J.items.slice().sort((a, b) => b[0] - a[0]);
  const inst = { lengths: items.map((i) => i[0]), demand: items.map((i) => i[1]), stocks: J.stocks.map((s) => ({ length: s.length, cost: s.cost, qty: null })), kerf: J.kerf || 0, trim: 0, minReuse: J.min_reuse || 0 };
  const R = Cut.solveAll(inst, { iters: 3000, seed: 1 });
  const ffd = R.methods.FFD.eval, best = R.methods[R.best].eval;
  const L = inst.stocks[0].length, lbBars = Math.round(R.lb / inst.stocks[0].cost);
  const pieces = inst.demand.reduce((a, b) => a + b, 0);
  const panels = [
    { label: `First-fit decreasing: ${ffd.n} strips`, sub: 'the usual method', ev: ffd },
    { label: `This tool: ${best.n} strips`, sub: best.n <= lbBars ? `= lower bound: provably optimal` : `lower bound ${lbBars}`, ev: best },
  ];
  // vertical strips, pieces stacked from the bottom; leftovers on top (kept offcut / scrap)
  const VW = 640, colW = 305, cgap = VW - 2 * colW, BH = 150, top = 52;
  const n = Math.max(ffd.n, best.n), bw = colW / n * 0.78, step = colW / n, s = BH / L;
  let out = '';
  panels.forEach((p, k) => {
    const X0 = k * (colW + cgap);
    out += `<text class="lb" x="${X0}" y="19">${p.label}</text><text class="mu" x="${X0}" y="40">${p.sub}</text>`;
    const bars = p.ev.bars.slice().sort((a, b) => a.left - b.left);
    bars.forEach((b, i) => {
      const x = r1(X0 + i * step);
      out += `<rect class="sh" x="${x}" y="${top}" width="${r1(bw)}" height="${BH}" stroke-width=".5"/>`;
      let y = top + BH;
      const ls = b.items.map((it) => inst.lengths[it]).sort((m, q) => q - m);
      for (const len of ls) { const h = len * s; out += `<rect class="pc" x="${x}" y="${r1(y - h + .5)}" width="${r1(bw)}" height="${r1(Math.max(.5, h - 1))}"/>`; y -= h + inst.kerf * s; }
      if (b.left > 0) out += `<rect class="${b.keep ? 'kp' : 'sc'}" x="${x}" y="${top}" width="${r1(bw)}" height="${r1(Math.max(0, y - top))}"/>`;
    });
  });
  const VH = top + BH + 4;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VW} ${VH}" width="${VW}" height="${VH}" role="img" aria-labelledby="cutT"><title id="cutT">${pieces} letter-return strips cut from ${L} mm stock: first-fit decreasing needs ${ffd.n} strips, the tool's best plan needs ${best.n}, the lower bound is ${lbBars}.</title>${STYLE}${out}</svg>\n`;
  fs.writeFileSync(path.join(root, 'public/tools/cut-list/hero.svg'), svg);
  console.log(`cut-list: ${pieces} pieces, FFD ${ffd.n}, best ${R.best} ${best.n}, LB ${lbBars} (lp ${R.lp && R.lp.toFixed(2)}), svg ${svg.length} B`);
}

nestingFigure();
cutFigure();
