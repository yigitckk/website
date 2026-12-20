/* Cut-list engine: 1D cutting stock with kerf, multiple stock lengths/costs and offcut stock.
   FFD, BFD, column generation (revised simplex + bounded-knapsack pricing) with round-down + FFD,
   and an ALNS improvement step. Integer lengths in, integer lengths out (the page scales mm × 10).
   Mirrors cutstock/core.py + cutstock/cg.py of the Python benchmark (same RNG, same tie rules), so
   FFD/BFD/ALNS reproduce the Python bars exactly. MIT, yigitc.tech. UMD: page, Web Worker and Node. */
// ===ENGINE-START===
(function (root) {
  'use strict';
  const EPS = 1e-9;

  function mulberry32(seed) {
    let a = seed >>> 0;
    const f = () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    f.int = (n) => Math.floor(f() * n);
    return f;
  }

  /** inst: {lengths[], demand[], stocks:[{length,cost,qty|null}], kerf, trim, minReuse}; lengths sorted desc. */
  function prepare(inst) {
    const kerf = inst.kerf || 0, trim = inst.trim || 0;
    return Object.assign({}, inst, {
      kerf, trim, minReuse: inst.minReuse || 0,
      w: inst.lengths.map((l) => l + kerf),
      caps: inst.stocks.map((s) => s.length - trim + kerf),
      stocks: inst.stocks.map((s) => ({ length: s.length, cost: +s.cost, qty: s.qty == null || s.qty === '' ? null : +s.qty })),
    });
  }

  function itemList(I) {
    const out = [];
    I.demand.forEach((d, i) => { for (let k = 0; k < d; k++) out.push(i); });
    out.sort((a, b) => (I.w[b] - I.w[a]) || (a - b));
    return out;
  }

  function pickNewStock(I, wt, used) {
    let best = -1;
    I.stocks.forEach((st, s) => {
      if (I.caps[s] < wt || (st.qty !== null && used[s] >= st.qty)) return;
      if (best < 0) { best = s; return; }
      const a = st.cost * I.caps[best], b = I.stocks[best].cost * I.caps[s];
      if (a < b - EPS || (Math.abs(a - b) <= EPS && I.caps[s] > I.caps[best])) best = s;
    });
    return best;
  }

  function usedCounts(I, bars) {
    const used = I.stocks.map(() => 0);
    for (const b of bars) used[b[0]]++;
    return used;
  }

  function downsize(I, bars) {
    const used = usedCounts(I, bars);
    for (const b of bars) {
      const cur = b[0];
      let best = cur;
      I.stocks.forEach((st, s) => {
        if (s === cur || I.caps[s] < b[2] || (st.qty !== null && used[s] >= st.qty)) return;
        const cb = I.stocks[best].cost;
        if (st.cost < cb - EPS || (Math.abs(st.cost - cb) <= EPS && best !== cur && I.caps[s] < I.caps[best])) best = s;
      });
      if (best !== cur) { used[cur]--; used[best]++; b[0] = best; }
    }
    return bars;
  }

  function costOf(I, bars) { let c = 0; for (const b of bars) c += I.stocks[b[0]].cost; return c; }

  function secondary(I, bars) {
    const lmax = Math.max(...I.caps);
    let s = 0;
    for (const b of bars) s += b[2] * b[2] / I.caps[b[0]];
    return s / lmax;
  }

  function lbL1(I) {
    let tot = 0;
    I.demand.forEach((d, i) => { tot += I.w[i] * d; });
    if (I.stocks.length === 1) return Math.ceil(tot / I.caps[0] - EPS) * I.stocks[0].cost;
    let rate = Infinity;
    I.stocks.forEach((st, s) => { rate = Math.min(rate, st.cost / I.caps[s]); });
    return tot * rate;
  }

  function greedy(I, bestFit) {
    const bars = [], used = I.stocks.map(() => 0);
    for (const i of itemList(I)) {
      const wi = I.w[i];
      let tgt = -1;
      if (bestFit) {
        let res = null;
        for (let k = 0; k < bars.length; k++) {
          const r = I.caps[bars[k][0]] - bars[k][2] - wi;
          if (r >= 0 && (res === null || r < res)) { res = r; tgt = k; }
        }
      } else {
        for (let k = 0; k < bars.length; k++) if (I.caps[bars[k][0]] - bars[k][2] >= wi) { tgt = k; break; }
      }
      if (tgt < 0) {
        const s = pickNewStock(I, wi, used);
        if (s < 0) throw new Error('A piece of ' + I.lengths[i] + ' fits no available stock length.');
        used[s]++;
        bars.push([s, [], 0]); tgt = bars.length - 1;
      }
      bars[tgt][1].push(i); bars[tgt][2] += wi;
    }
    return downsize(I, bars);
  }
  const ffd = (I) => greedy(I, false);
  const bfd = (I) => greedy(I, true);

  const clone = (bars) => bars.map((b) => [b[0], b[1].slice(), b[2]]);

  function alns(I, init, iters, seed, stopAt, onProgress) {
    const rng = mulberry32(seed), w = I.w, caps = I.caps;
    let cur = clone(init), curC = costOf(I, cur), curS = secondary(I, cur);
    let best = clone(cur), bestC = curC, bestS = curS;
    const T0 = 0.05;
    let it = 0;
    for (it = 0; it < iters; it++) {
      if (stopAt != null && bestC <= stopAt + EPS) break;
      if (onProgress && it % 250 === 0) onProgress(it, iters, bestC);
      const T = T0 * (1 - it / iters) + 1e-6;
      const cand = clone(cur);
      let pool = [];
      const nb = cand.length;
      const q = 1 + rng.int(Math.min(3, nb));
      if (rng() < 0.5) {
        const order = [...Array(nb).keys()].sort((a, b) => (cand[a][2] / caps[cand[a][0]] - cand[b][2] / caps[cand[b][0]]) || (a - b));
        const kill = order.slice(0, q).sort((a, b) => b - a);
        for (const k of kill) { pool = pool.concat(cand[k][1]); cand.splice(k, 1); }
      } else {
        for (let r = 0; r < q; r++) {
          if (!cand.length) break;
          const k = rng.int(cand.length);
          pool = pool.concat(cand[k][1]); cand.splice(k, 1);
        }
      }
      const extra = rng.int(4);
      for (let r = 0; r < extra; r++) {
        if (!cand.length) break;
        const k = rng.int(cand.length), b = cand[k];
        const j = rng.int(b[1].length);
        const i = b[1].splice(j, 1)[0];
        b[2] -= w[i];
        pool.push(i);
        if (!b[1].length) cand.splice(k, 1);
      }
      if (rng() < 0.7) pool.sort((a, b) => (w[b] - w[a]) || (a - b));
      else for (let a = pool.length - 1; a > 0; a--) { const j = rng.int(a + 1); const t = pool[a]; pool[a] = pool[j]; pool[j] = t; }
      const used = usedCounts(I, cand);
      for (const i of pool) {
        const wi = w[i];
        let tgt = -1, res = null;
        for (let k = 0; k < cand.length; k++) {
          const r = caps[cand[k][0]] - cand[k][2] - wi;
          if (r >= 0 && (res === null || r < res)) { res = r; tgt = k; }
        }
        if (tgt < 0) {
          const s = pickNewStock(I, wi, used);
          used[s]++;
          cand.push([s, [], 0]); tgt = cand.length - 1;
        }
        cand[tgt][1].push(i); cand[tgt][2] += wi;
      }
      downsize(I, cand);
      const c = costOf(I, cand), s2 = secondary(I, cand);
      let acc = false;
      if (c < curC - EPS) acc = true;
      else if (Math.abs(c - curC) <= EPS) {
        if (s2 >= curS - 1e-12) acc = true;
        else if (rng() < Math.exp((s2 - curS) / T)) acc = true;
      }
      if (acc) {
        cur = cand; curC = c; curS = s2;
        if (c < bestC - EPS || (Math.abs(c - bestC) <= EPS && s2 > bestS + 1e-12)) { best = clone(cand); bestC = c; bestS = s2; }
      }
    }
    return { bars: best, iters: it + (it < iters ? 1 : 0) };
  }

  // ------------------------------------------------------------ column generation (revised simplex)
  function knapsack(values, weights, bounds, cap) {
    const chunks = [];
    for (let i = 0; i < values.length; i++) {
      let ub = bounds[i];
      if (values[i] <= 1e-12 || ub <= 0 || weights[i] > cap) continue;
      let k = 1;
      while (ub > 0) { const m = Math.min(k, ub); chunks.push([i, m]); ub -= m; k *= 2; }
    }
    const W1 = cap + 1;
    const dp = new Float64Array(W1);
    const take = new Uint8Array(chunks.length * W1);
    for (let c = 0; c < chunks.length; c++) {
      const [i, m] = chunks[c], W = weights[i] * m, V = values[i] * m, off = c * W1;
      for (let r = cap; r >= W; r--) {
        const cand = dp[r - W] + V;
        if (cand > dp[r] + 1e-12) { dp[r] = cand; take[off + r] = 1; }
      }
    }
    let r = 0;
    for (let k = 1; k < W1; k++) if (dp[k] > dp[r]) r = k;
    const best = dp[r], counts = new Array(values.length).fill(0);
    for (let c = chunks.length - 1; c >= 0; c--) {
      if (take[c * W1 + r]) { const [i, m] = chunks[c]; counts[i] += m; r -= weights[i] * m; }
    }
    return { value: best, counts };
  }

  function invert(M) {
    const n = M.length, A = M.map((r, i) => { const x = new Float64Array(2 * n); x.set(r); x[n + i] = 1; return x; });
    for (let c = 0; c < n; c++) {
      let p = c;
      for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
      if (Math.abs(A[p][c]) < 1e-14) throw new Error('singular basis');
      [A[c], A[p]] = [A[p], A[c]];
      const d = A[c][c];
      for (let k = 0; k < 2 * n; k++) A[c][k] /= d;
      for (let r = 0; r < n; r++) {
        if (r === c || A[r][c] === 0) continue;
        const f = A[r][c];
        for (let k = 0; k < 2 * n; k++) A[r][k] -= f * A[c][k];
      }
    }
    return A.map((r) => Float64Array.from(r.subarray(n)));
  }

  /** Gilmore–Gomory LP by column generation. Rows: demand (>=), then one row per limited stock (<=).
      Returns {lp, patterns:[{stock, a, x}], iters}. */
  function columnGeneration(I, opts) {
    opts = opts || {};
    const maxIter = opts.maxIter || 200000, m = I.w.length;
    const lim = [];
    I.stocks.forEach((st, s) => { if (st.qty !== null) lim.push(s); });
    const R = m + lim.length, limRow = {};
    lim.forEach((s, k) => { limRow[s] = m + k; });
    const colVec = (c) => {
      const v = new Float64Array(R);
      if (c.kind === 'p') { c.a.forEach((k, i) => { v[i] = k; }); if (c.stock in limRow) v[limRow[c.stock]] = 1; }
      else if (c.kind === 's') v[c.i] = -1;
      else v[c.i] = 1;
      return v;
    };
    // initial basis: homogeneous patterns on the cheapest-per-length unlimited stock, slacks for limited rows
    const unl = I.stocks.map((st, s) => s).filter((s) => I.stocks[s].qty === null);
    if (!unl.length) throw new Error('Column generation needs at least one stock length with unlimited quantity.');
    const basis = [];
    for (let i = 0; i < m; i++) {
      let home = -1;
      for (const s of unl) {
        if (I.caps[s] < I.w[i]) continue;
        if (home < 0 || I.stocks[s].cost * I.caps[home] < I.stocks[home].cost * I.caps[s] - EPS) home = s;
      }
      if (home < 0) throw new Error('A piece of ' + I.lengths[i] + ' fits no unlimited stock length.');
      const a = new Array(m).fill(0); a[i] = Math.min(I.demand[i], Math.floor(I.caps[home] / I.w[i]));
      basis.push({ kind: 'p', stock: home, a, cost: I.stocks[home].cost });
    }
    lim.forEach((s, k) => basis.push({ kind: 't', i: m + k, cost: 0 }));
    const b = new Float64Array(R);
    I.demand.forEach((d, i) => { b[i] = d; });
    lim.forEach((s, k) => { b[m + k] = I.stocks[s].qty; });
    let Binv = invert(basis.map((c) => colVec(c)).reduce((M, v, j) => { v.forEach((x, r) => { M[r][j] = x; }); return M; }, [...Array(R)].map(() => new Float64Array(R))));
    const mulB = (v) => { const out = new Float64Array(R); for (let r = 0; r < R; r++) { let s = 0; const row = Binv[r]; for (let k = 0; k < R; k++) s += row[k] * v[k]; out[r] = s; } return out; };
    let xB = mulB(b);
    let iter = 0, sinceRefactor = 0, converged = false, farley = -Infinity;
    const pool = [], poolKey = new Set();
    const t0 = Date.now(), timeLimit = opts.timeLimitMs || Infinity;
    const ubs = I.stocks.map((st, s) => I.w.map((wi, i) => Math.min(I.demand[i], Math.floor(I.caps[s] / wi))));
    for (; iter < maxIter; iter++) {
      // duals y = c_B^T B^-1
      const y = new Float64Array(R);
      for (let r = 0; r < R; r++) { const c = basis[r].cost; if (c) { const row = Binv[r]; for (let k = 0; k < R; k++) y[k] += c * row[k]; } }
      let enter = null, best = -1e-9;
      for (let i = 0; i < m; i++) if (y[i] < best) { best = y[i]; enter = { kind: 's', i, cost: 0 }; }
      for (let k = 0; k < lim.length; k++) if (-y[m + k] < best) { best = -y[m + k]; enter = { kind: 't', i: m + k, cost: 0 }; }
      if (!enter) {
        // cheap partial pricing first: columns generated earlier that have left the basis
        let bestRc = 0;
        for (const c of pool) {
          let v = c.cost - (c.stock in limRow ? y[limRow[c.stock]] : 0);
          for (const [i, k] of c.nz) v -= k * y[i];
          if (v < bestRc - 1e-9 * Math.max(1, c.cost)) { bestRc = v; enter = c; }
        }
      }
      if (!enter) {
        if (Date.now() - t0 > timeLimit) break;
        const yv = Array.from(y.subarray(0, m)).map((v) => Math.max(0, v));
        let bestRc = 0, theta = Infinity;
        I.stocks.forEach((st, s) => {
          const ks = knapsack(yv, I.w, ubs[s], I.caps[s]);
          const val = ks.value + (s in limRow ? y[limRow[s]] : 0);
          if (val > 1e-12) theta = Math.min(theta, st.cost / val);
          const rc = st.cost - val;
          if (rc < bestRc - 1e-9 * Math.max(1, st.cost)) { bestRc = rc; enter = { kind: 'p', stock: s, a: ks.counts, cost: st.cost }; }
        });
        if (theta < Infinity) {
          let z = 0;
          basis.forEach((c, r) => { z += c.cost * xB[r]; });
          farley = Math.max(farley, theta * z);
        }
        if (enter) {
          const key = enter.stock + ':' + enter.a.join(',');
          if (!poolKey.has(key)) {
            poolKey.add(key);
            enter.nz = [];
            enter.a.forEach((k, i) => { if (k) enter.nz.push([i, k]); });
            pool.push(enter);
          }
        }
      }
      if (!enter) { converged = true; break; }
      const u = mulB(colVec(enter));
      let rr = -1, theta = Infinity;
      for (let r = 0; r < R; r++) {
        if (u[r] > 1e-11) {
          const t = xB[r] / u[r];
          if (t < theta - 1e-12 || (Math.abs(t - theta) <= 1e-12 && u[r] > u[rr])) { theta = t; rr = r; }
        }
      }
      if (rr < 0) throw new Error('LP unbounded (should not happen)');
      const piv = u[rr], prow = Binv[rr];
      for (let k = 0; k < R; k++) prow[k] /= piv;
      xB[rr] /= piv;
      for (let r = 0; r < R; r++) {
        if (r === rr || u[r] === 0) continue;
        const f = u[r], row = Binv[r];
        for (let k = 0; k < R; k++) row[k] -= f * prow[k];
        xB[r] -= f * xB[rr];
      }
      basis[rr] = enter;
      if (++sinceRefactor >= 50) {
        sinceRefactor = 0;
        const M = [...Array(R)].map(() => new Float64Array(R));
        basis.forEach((c, j) => colVec(c).forEach((x, r) => { M[r][j] = x; }));
        Binv = invert(M); xB = mulB(b);
      }
      if (opts.onProgress && iter % 20 === 0) opts.onProgress(iter);
    }
    let lp = 0;
    const patterns = [];
    basis.forEach((c, r) => {
      lp += c.cost * xB[r];
      if (c.kind === 'p' && xB[r] > 1e-9) patterns.push({ stock: c.stock, a: c.a.slice(), x: xB[r] });
    });
    // converged: lp is the LP optimum. Stopped early: lp is only an upper estimate; farley is a valid lower bound.
    return { lp: converged ? lp : null, lpUpper: lp, farley: converged ? lp : farley, converged, patterns, iters: iter, columns: pool.length };
  }

  function toBars(I, patterns, counts) {
    const bars = [];
    patterns.forEach((p, k) => {
      for (let n = 0; n < counts[k]; n++) {
        const items = [];
        p.a.forEach((c, i) => { for (let j = 0; j < c; j++) items.push(i); });
        bars.push([p.stock, items, items.reduce((s, i) => s + I.w[i], 0)]);
      }
    });
    const have = new Array(I.w.length).fill(0);
    for (const b of bars) for (const i of b[1]) have[i]++;
    for (let i = 0; i < I.w.length; i++) {
      let extra = have[i] - I.demand[i];
      const order = bars.slice().sort((a, b) => a[2] - b[2]);
      for (const b of order) {
        while (extra > 0 && b[1].includes(i)) { b[1].splice(b[1].indexOf(i), 1); b[2] -= I.w[i]; extra--; }
      }
    }
    return downsize(I, bars.filter((b) => b[1].length));
  }

  function roundDownFFD(I, cg) {
    const bars = toBars(I, cg.patterns, cg.patterns.map((p) => Math.floor(p.x + 1e-9)));
    const have = new Array(I.w.length).fill(0);
    for (const b of bars) for (const i of b[1]) have[i]++;
    const used = usedCounts(I, bars);
    const rest = Object.assign({}, I, {
      demand: I.demand.map((d, i) => d - have[i]),
      stocks: I.stocks.map((st, s) => Object.assign({}, st, { qty: st.qty === null ? null : st.qty - used[s] })),
    });
    const more = rest.demand.some((d) => d > 0) ? greedy(rest, false) : [];
    return downsize(I, bars.concat(more));
  }

  function lpBound(I, lp) {
    const costs = new Set(I.stocks.map((s) => s.cost));
    if (costs.size === 1 && I.stocks.every((s) => s.qty === null)) {
      const c = I.stocks[0].cost;
      return Math.ceil(lp / c - 1e-6) * c;
    }
    return lp;
  }

  function evaluate(I, bars) {
    let bought = 0, piece = 0, kept = 0;
    const used = I.stocks.map(() => 0), cnt = new Array(I.w.length).fill(0);
    const out = bars.map((b) => {
      const [s, items, load] = b;
      if (load > I.caps[s]) throw new Error('bar over capacity');
      used[s]++;
      items.forEach((i) => cnt[i]++);
      const L = I.stocks[s].length, pl = items.reduce((t, i) => t + I.lengths[i], 0);
      const left = Math.max(0, L - I.trim - pl - items.length * I.kerf);
      const keep = I.minReuse > 0 && left >= I.minReuse;
      bought += L; piece += pl; if (keep) kept += left;
      return { stock: s, items: items.slice(), left, keep };
    });
    if (cnt.some((c, i) => c !== I.demand[i])) throw new Error('demand not met exactly');
    I.stocks.forEach((st, s) => { if (st.qty !== null && used[s] > st.qty) throw new Error('stock availability exceeded'); });
    const waste = bought - piece - kept;
    return { bars: out, n: bars.length, cost: costOf(I, bars), bought, piece, kept, waste, wastePct: bought ? 100 * waste / bought : 0, used };
  }

  /** Everything the tool needs in one call. */
  function solveAll(inst, opts) {
    opts = opts || {};
    const I = prepare(inst), prog = opts.onProgress || (() => {});
    const t = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
    const res = { methods: {} };
    let t0 = t();
    const f = ffd(I); res.methods.FFD = { bars: f, ms: t() - t0 };
    t0 = t();
    const b = bfd(I); res.methods.BFD = { bars: b, ms: t() - t0 };
    prog('cg', 0);
    t0 = t();
    let cg = null;
    try {
      cg = columnGeneration(I, { timeLimitMs: opts.cgTimeMs || 15000, onProgress: (k) => prog('cg', k) });
      res.methods.CG = { bars: roundDownFFD(I, cg), ms: t() - t0 };
      res.lp = cg.lp; res.cgConverged = cg.converged; res.cgIters = cg.iters;
      res.lb = Math.max(lbL1(I), cg.converged ? lpBound(I, cg.lp) : lpBound(I, cg.farley));
    } catch (e) { res.cgError = String(e.message || e); res.lb = lbL1(I); }
    // pick plans by cost, then less waste (scrap + kerf), then more kept offcut
    const key = (bars) => { const e = evaluate(I, bars); return [e.cost, e.waste, -e.kept]; };
    const better = (a, b2) => {
      const ka = key(a), kb = key(b2);
      if (Math.abs(ka[0] - kb[0]) > EPS) return ka[0] < kb[0];
      return ka[1] < kb[1] || (ka[1] === kb[1] && ka[2] < kb[2]);
    };
    let start = f;
    for (const k of ['BFD', 'CG']) if (res.methods[k] && better(res.methods[k].bars, start)) start = res.methods[k].bars;
    t0 = t();
    const a = alns(I, start, opts.iters || 3000, opts.seed || 1, res.lb, (it, n) => prog('alns', it, n));
    res.methods.ALNS = { bars: a.bars, ms: t() - t0, iters: a.iters };
    for (const k of Object.keys(res.methods)) res.methods[k].eval = evaluate(I, res.methods[k].bars);
    let bestK = 'FFD';
    for (const k of ['BFD', 'CG', 'ALNS']) if (res.methods[k] && better(res.methods[k].bars, res.methods[bestK].bars)) bestK = k;
    res.best = bestK;
    res.inst = I;
    return res;
  }

  const api = { mulberry32, prepare, itemList, ffd, bfd, alns, knapsack, columnGeneration, roundDownFFD, lpBound, lbL1, costOf, secondary, evaluate, solveAll };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CutEngine = api;
})(typeof self !== 'undefined' ? self : this);
// ===ENGINE-END===
