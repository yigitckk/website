/* True-shape bottom-left nesting on a raster grid (MIT, yigitc.tech).
 * Same rule as the letter-nesting case study (nesting/raster.py):
 *  - the sheet's usable area is a grid of `cell`-mm squares;
 *  - each part, in each allowed 90-degree rotation, is rasterised CONSERVATIVELY:
 *    a cell is marked if its centre lies within gap/2 + cell*sqrt(1/2) of the part
 *    (or inside it). Two parts with disjoint masks are therefore >= gap apart;
 *  - holes stay empty, so small parts can drop into letter counters;
 *  - parts go largest first into the first sheet with room, at the left-most and
 *    then lowest free position (keeps the offcut in one piece at the right end).
 * Pure JS (no canvas), so it runs in a Web Worker and under Node.
 */
(function (root) {
  'use strict';

  function rotPts(pts, rot) {
    const out = new Array(pts.length);
    for (let i = 0; i < pts.length; i++) { const x = pts[i][0], y = pts[i][1];
      out[i] = rot === 0 ? [x, y] : rot === 90 ? [-y, x] : rot === 180 ? [-x, -y] : [y, -x]; }
    return out;
  }
  // rotate part rings and shift so the outer bbox min corner is at (0,0)
  function orient(part, rot) {
    const rings = [part.outer, ...part.holes].map(r => rotPts(r, rot));
    let mx = Infinity, my = Infinity, Mx = -Infinity, My = -Infinity;
    for (const [x, y] of rings[0]) { if (x < mx) mx = x; if (y < my) my = y; if (x > Mx) Mx = x; if (y > My) My = y; }
    for (const r of rings) for (const v of r) { v[0] -= mx; v[1] -= my; }
    return { rings, w: Mx - mx, h: My - my };
  }

  // conservative mask: rows of [start,end) spans
  function mask(g, grow, c) {
    const nx = Math.max(1, Math.ceil((g.w + 2 * grow) / c)), ny = Math.max(1, Math.ceil((g.h + 2 * grow) / c));
    const R = grow + c * 0.7072, R2 = R * R;
    const m = new Uint8Array(nx * ny);
    const cx = i => -grow + (i + 0.5) * c, cy = j => -grow + (j + 0.5) * c;
    // 1) interior (even-odd over all rings), scanline at cell-centre rows
    const xs = [];
    for (let j = 0; j < ny; j++) {
      const y = cy(j); xs.length = 0;
      for (const r of g.rings) for (let a = 0, b = r.length - 1; a < r.length; b = a++) {
        const y1 = r[a][1], y2 = r[b][1];
        if ((y1 > y) !== (y2 > y)) xs.push(r[a][0] + (y - y1) * (r[b][0] - r[a][0]) / (y2 - y1));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const i0 = Math.max(0, Math.ceil((xs[k] + grow) / c - 0.5)), i1 = Math.min(nx - 1, Math.floor((xs[k + 1] + grow) / c - 0.5));
        for (let i = i0; i <= i1; i++) m[j * nx + i] = 1;
      }
    }
    // 2) band of radius R around every edge
    for (const r of g.rings) for (let a = 0, b = r.length - 1; a < r.length; b = a++) {
      const x1 = r[b][0], y1 = r[b][1], x2 = r[a][0], y2 = r[a][1];
      const dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy;
      const j0 = Math.max(0, Math.floor((Math.min(y1, y2) - R + grow) / c - 0.5)), j1 = Math.min(ny - 1, Math.ceil((Math.max(y1, y2) + R + grow) / c - 0.5));
      for (let j = j0; j <= j1; j++) {
        const py = cy(j);
        // x-range of the capsule at this y (conservative, from bbox), then exact distance test
        const i0 = Math.max(0, Math.floor((Math.min(x1, x2) - R + grow) / c - 0.5)), i1 = Math.min(nx - 1, Math.ceil((Math.max(x1, x2) + R + grow) / c - 0.5));
        for (let i = i0; i <= i1; i++) {
          const o = j * nx + i; if (m[o]) continue;
          const px = cx(i);
          let t = L2 > 0 ? ((px - x1) * dx + (py - y1) * dy) / L2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = x1 + t * dx - px, ey = y1 + t * dy - py;
          if (ex * ex + ey * ey <= R2) m[o] = 1;
        }
      }
    }
    // runLo[j*nx+i]: first row of the vertical run of set cells that contains (i,j).
    // Used to skip positions exactly: if mask cell (i,j) hits an occupied grid cell at
    // row Y, every y with y+j' = Y for j' in that run also collides.
    const runLo = new Int32Array(nx * ny);
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const o = j * nx + i; if (m[o]) runLo[o] = j > 0 && m[o - nx] ? runLo[o - nx] : j; }
    const rows = [];
    let cells = 0;
    for (let j = 0; j < ny; j++) { const sp = []; let s = -1;
      for (let i = 0; i <= nx; i++) { const on = i < nx && m[j * nx + i] === 1;
        if (on && s < 0) s = i; if (!on && s >= 0) { sp.push(s, i); cells += i - s; s = -1; } }
      rows.push(sp); }
    const order = []; const mid = ny >> 1; // test middle rows first: fail fast
    for (let k = 0; k < 2 * ny; k++) { const r = k % 2 ? mid + ((k + 1) >> 1) : mid - (k >> 1); if (r >= 0 && r < ny && !order.includes(r)) order.push(r); }
    return { nx, ny, rows, order, cells, runLo };
  }

  const ORDERS = {
    area: (a, b) => b.w * b.h - a.w * a.h,
    height: (a, b) => Math.min(b.w, b.h) - Math.min(a.w, a.h) || b.w * b.h - a.w * a.h,
    length: (a, b) => Math.max(b.w, b.h) - Math.max(a.w, a.h) || b.w * b.h - a.w * a.h,
    true_area: (a, b) => b.area - a.area,
  };

  /** Nest parts onto identical sheets.
   * parts: [{id, outer, holes, area, w, h}] in mm (each copy is its own entry)
   * opt: {W, H, margin, gap, cell, rots:[0,90,180,270], order:'area'|..., onProgress(done,total)}
   * returns {placements:[{id, sheet, rot, x, y}], sheets, failed:[ids], ms} — (x,y) = where the
   * rotated part's bbox min corner goes, sheet coords in mm with origin at bottom-left. */
  function nest(parts, opt) {
    const t0 = Date.now();
    const W = opt.W, H = opt.H, margin = opt.margin || 0, gap = opt.gap || 0, c = opt.cell || 2.5;
    const rots = opt.rots && opt.rots.length ? opt.rots : [0, 90, 180, 270];
    const grow = gap / 2;
    const GW = Math.floor((W - 2 * margin + 2 * grow) / c), GH = Math.floor((H - 2 * margin + 2 * grow) / c), GW1 = GW + 1;
    const ord = parts.slice().sort(ORDERS[opt.order || 'area']);
    const sheets = [], placements = [], failed = [];
    const mcache = opt.maskCache || new Map(); // key: shape key + rot
    const newSheet = () => ({ occ: new Uint8Array(GW * GH), P: new Int32Array(GH * GW1), free: GW * GH, failedShapes: new Set() });
    const refresh = (sh, y0, y1) => { for (let y = y0; y < y1; y++) { let acc = 0; const o = y * GW, po = y * GW1; sh.P[po] = 0;
      for (let x = 0; x < GW; x++) { acc += sh.occ[o + x]; sh.P[po + x + 1] = acc; } } };
    let done = 0;
    for (const p of ord) {
      const ms = [];
      for (const rot of rots) {
        const key = (p.shape || p.id) + '|' + rot;
        let M = mcache.get(key);
        if (!M) { M = mask(orient(p, rot), grow, c); mcache.set(key, M); }
        if (M.nx <= GW && M.ny <= GH) ms.push({ rot, M });
      }
      let placed = false;
      if (ms.length) for (let si = 0; si <= sheets.length && !placed; si++) {
        if (si === sheets.length) sheets.push(newSheet());
        const sh = sheets[si]; let best = null;
        // exact pruning: a sheet only gets fuller, so a shape that failed here fails again,
        // and a part needs at least as many free cells as its smallest mask
        const skey = p.shape || p.id;
        if (sh.failedShapes.has(skey)) continue;
        if (Math.min(...ms.map(o => o.M.cells)) > sh.free) { sh.failedShapes.add(skey); continue; }
        for (const { rot, M } of ms) {
          const xmax = best ? Math.min(best.x, GW - M.nx) : GW - M.nx;
          let found = null;
          for (let x = 0; x <= xmax && !found; x++) {
            for (let y = 0; y <= GH - M.ny; y++) {
              let ok = true;
              for (let k = 0; k < M.order.length && ok; k++) { const r = M.order[k], sp = M.rows[r], base = (y + r) * GW1 + x;
                for (let t = 0; t < sp.length; t += 2) {
                  const p0 = sh.P[base + sp[t]];
                  if (sh.P[base + sp[t + 1]] - p0 > 0) {
                    ok = false;
                    // first occupied cell in the span (binary search on the row prefix sum)
                    let lo = sp[t], hi = sp[t + 1] - 1;
                    while (lo < hi) { const md = (lo + hi) >> 1; if (sh.P[base + md + 1] - p0 > 0) hi = md; else lo = md + 1; }
                    const skip = r - M.runLo[r * M.nx + lo]; // rows of the same vertical run above r also collide
                    y += skip;
                    break;
                  }
                }
              }
              if (ok) { found = { x, y }; break; }
            }
          }
          if (found && (!best || found.x < best.x || (found.x === best.x && found.y < best.y))) best = { x: found.x, y: found.y, rot, M };
        }
        if (best) {
          const { x, y, M } = best;
          for (let r = 0; r < M.ny; r++) { const sp = M.rows[r], o = (y + r) * GW + x;
            for (let t = 0; t < sp.length; t += 2) for (let i = sp[t]; i < sp[t + 1]; i++) sh.occ[o + i] = 1; }
          refresh(sh, y, y + M.ny);
          sh.free -= M.cells;
          placements.push({ id: p.id, sheet: si, rot: best.rot, x: margin - grow + x * c + grow, y: margin - grow + y * c + grow });
          placed = true;
        } else sh.failedShapes.add(skey);
      }
      if (!placed) failed.push(p.id);
      done++;
      if (opt.onProgress) opt.onProgress(done, ord.length);
    }
    // drop trailing empty sheets (created for parts that never fit)
    let nSheets = placements.length ? 1 + Math.max(...placements.map(q => q.sheet)) : 0;
    return { placements, sheets: nSheets, failed, ms: Date.now() - t0, cell: c };
  }

  /** metrics: sheets, utilisation of bought sheets, and material consumed if the
   * offcut right of the last part (+margin) is kept. */
  function metrics(res, parts, W, H, margin) {
    const byId = new Map(parts.map(p => [p.id, p]));
    const n = res.sheets, right = new Array(n).fill(0); let area = 0;
    const perSheet = Array.from({ length: n }, () => ({ parts: 0, area: 0 }));
    for (const q of res.placements) {
      const p = byId.get(q.id); const w = q.rot % 180 ? p.h : p.w;
      right[q.sheet] = Math.max(right[q.sheet], q.x + w); area += p.area;
      perSheet[q.sheet].parts++; perSheet[q.sheet].area += p.area;
    }
    const usedLen = right.map(r => Math.min(W, r + margin));
    const consumed = usedLen.reduce((s, r) => s + r * H, 0);
    perSheet.forEach((s, i) => { s.util = 100 * s.area / (W * H); s.usedLen = usedLen[i]; });
    return { sheets: n, partArea: area, sheetArea: n * W * H, util: n ? 100 * area / (n * W * H) : 0, consumed, utilConsumed: consumed ? 100 * area / consumed : 0, perSheet };
  }

  /** Several part orders, keep the best (fewest sheets, then least consumed material). */
  function nestBest(parts, opt) {
    const t0 = Date.now();
    const orders = opt.orders || ['area'];
    const cache = new Map();
    let best = null; const tried = [];
    orders.forEach((o, k) => {
      if (k > 0 && opt.budgetMs && Date.now() - t0 > opt.budgetMs) return;
      const r = nest(parts, { ...opt, order: o, maskCache: cache, onProgress: opt.onProgress ? (d, n) => opt.onProgress(k * n + d, orders.length * n, o) : null });
      const m = metrics(r, parts, opt.W, opt.H, opt.margin || 0);
      tried.push({ order: o, sheets: m.sheets, consumed: m.consumed, failed: r.failed.length, ms: r.ms });
      if (!best || r.failed.length < best.r.failed.length || (r.failed.length === best.r.failed.length && (m.sheets < best.m.sheets || (m.sheets === best.m.sheets && m.consumed < best.m.consumed - 1e-6)))) best = { r, m, order: o };
    });
    return { ...best.r, metrics: best.m, order: best.order, tried, ms: Date.now() - t0 };
  }

  /** placed rings in sheet coordinates (mm) for a placement */
  function placedRings(part, q) {
    const g = orient(part, q.rot);
    return g.rings.map(r => r.map(([x, y]) => [x + q.x, y + q.y]));
  }

  const api = { nest, nestBest, metrics, orient, mask, placedRings, ORDERS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Nest = api;
})(typeof self !== 'undefined' ? self : this);
