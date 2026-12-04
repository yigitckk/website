/* Minimal DXF reader for sheet nesting (MIT, yigitc.tech).
 * Reads ASCII DXF (R12 … 2018): HEADER $INSUNITS/$MEASUREMENT, BLOCKS + INSERT,
 * LWPOLYLINE (bulges), POLYLINE/VERTEX, LINE, ARC, CIRCLE, ELLIPSE, SPLINE.
 * Curves are flattened to polylines (chord error <= tol, in mm). Open pieces
 * on the same layer are chained end-to-end into closed loops. Loops are then
 * nested by containment: even depth = part outline, odd depth = hole (counter)
 * of its parent, so an island inside a hole becomes its own part.
 * Works in the browser, in a Web Worker and in Node (module.exports).
 */
(function (root) {
  'use strict';

  const UNIT_MM = { 1: 25.4, 2: 304.8, 4: 1, 5: 10, 6: 1000, 8: 0.0000254, 9: 0.0254, 10: 914.4 };
  const UNIT_NAME = { 1: 'inch', 2: 'feet', 4: 'mm', 5: 'cm', 6: 'm', 8: 'microinch', 9: 'mil', 10: 'yard' };

  // ---------- tokenizer ----------
  function tokenize(text) {
    const lines = text.split(/\r\n|\r|\n/);
    const out = [];
    for (let i = 0; i + 1 < lines.length; i += 2) {
      const code = parseInt(lines[i].trim(), 10);
      if (Number.isNaN(code)) { i -= 1; continue; } // resync on junk line
      out.push([code, lines[i + 1].trim()]);
    }
    return out;
  }

  // group the token stream into entities: [{type, codes:[[c,v],...]}]
  function readEntities(toks, start, stopAt) {
    const ents = [];
    let i = start, cur = null;
    for (; i < toks.length; i++) {
      const [c, v] = toks[i];
      if (c === 0) {
        if (cur) ents.push(cur);
        if (stopAt.includes(v)) return { ents, next: i };
        cur = { type: v, codes: [] };
      } else if (cur) cur.codes.push([c, v]);
    }
    if (cur) ents.push(cur);
    return { ents, next: i };
  }

  function parseStructure(text) {
    const toks = tokenize(text);
    const header = {};
    const blocks = {};
    let entities = [];
    for (let i = 0; i < toks.length; i++) {
      if (toks[i][0] !== 0 || toks[i][1] !== 'SECTION') continue;
      const name = toks[i + 1] && toks[i + 1][1];
      if (name === 'HEADER') {
        let j = i + 2, key = null;
        for (; j < toks.length && !(toks[j][0] === 0 && toks[j][1] === 'ENDSEC'); j++) {
          const [c, v] = toks[j];
          if (c === 9) key = v;
          else if (key && header[key] === undefined) header[key] = v;
        }
        i = j;
      } else if (name === 'BLOCKS') {
        let j = i + 2;
        while (j < toks.length && !(toks[j][0] === 0 && toks[j][1] === 'ENDSEC')) {
          if (toks[j][0] === 0 && toks[j][1] === 'BLOCK') {
            let bname = '', bx = 0, by = 0, k = j + 1;
            for (; k < toks.length && toks[k][0] !== 0; k++) {
              if (toks[k][0] === 2) bname = toks[k][1];
              else if (toks[k][0] === 10) bx = +toks[k][1];
              else if (toks[k][0] === 20) by = +toks[k][1];
            }
            const r = readEntities(toks, k, ['ENDBLK', 'ENDSEC']);
            blocks[bname] = { base: [bx, by], ents: r.ents };
            j = r.next + 1;
          } else j++;
        }
        i = j;
      } else if (name === 'ENTITIES') {
        const r = readEntities(toks, i + 2, ['ENDSEC']);
        entities = r.ents;
        i = r.next;
      }
    }
    return { header, blocks, entities };
  }

  // ---------- geometry helpers ----------
  function arcSegs(r, sweep, tol) {
    if (r <= tol) return Math.max(1, Math.ceil(Math.abs(sweep) / (Math.PI / 2)));
    const step = 2 * Math.acos(Math.max(-1, 1 - tol / r));
    return Math.max(2, Math.ceil(Math.abs(sweep) / Math.max(step, 1e-3)));
  }
  // points of an arc (centre cx,cy, radius r, from a0 sweeping by sw radians), excluding the start point
  function arcPts(cx, cy, r, a0, sw, tol, out) {
    const n = Math.min(4096, arcSegs(r, sw, tol));
    for (let k = 1; k <= n; k++) { const a = a0 + sw * k / n; out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  }
  // bulge segment p0->p1 (bulge = tan(sweep/4)), appends points after p0 up to and incl. p1
  function bulgePts(p0, p1, b, tol, out) {
    if (!b || Math.abs(b) < 1e-9) { out.push(p1); return; }
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1], d = Math.hypot(dx, dy);
    if (d < 1e-12) return;
    const sw = 4 * Math.atan(b), r = d * (1 + b * b) / (4 * Math.abs(b));
    const mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2;
    const s = (1 - b * b) / (4 * b); // signed distance (in chord lengths) from mid to centre along left normal
    const cx = mx - dy * s, cy = my + dx * s;
    const a0 = Math.atan2(p0[1] - cy, p0[0] - cx);
    arcPts(cx, cy, r, a0, sw, tol, out);
    out[out.length - 1] = p1;
  }
  function deBoor(k, x, t, c, w) { // evaluate NURBS of degree k at x
    let s = k;
    for (let i = k; i < t.length - k - 1; i++) if (x >= t[i] && x <= t[i + 1]) { s = i; if (x < t[i + 1]) break; }
    const d = [];
    for (let j = 0; j <= k; j++) { const p = c[j + s - k], ww = w ? w[j + s - k] : 1; d.push([p[0] * ww, p[1] * ww, ww]); }
    for (let r = 1; r <= k; r++) for (let j = k; j >= r; j--) {
      const den = t[j + 1 + s - r] - t[j + s - k];
      const a = den === 0 ? 0 : (x - t[j + s - k]) / den;
      for (let q = 0; q < 3; q++) d[j][q] = (1 - a) * d[j - 1][q] + a * d[j][q];
    }
    return [d[k][0] / d[k][2], d[k][1] / d[k][2]];
  }

  const num = (codes, c, def) => { for (const [k, v] of codes) if (k === c) return +v; return def; };
  const str = (codes, c, def) => { for (const [k, v] of codes) if (k === c) return v; return def; };
  const all = (codes, c) => codes.filter(([k]) => k === c).map(([, v]) => +v);

  // ---------- entity -> paths (in drawing units, entity OCS mirrored if extrusion z<0) ----------
  // returns [{pts:[[x,y]..], closed:bool}]
  function entityPaths(e, tol, vertices) {
    const C = e.codes, out = [];
    const mir = num(C, 230, 1) < 0; // arbitrary-axis OCS with -Z: x is mirrored
    const fix = (pts) => mir ? pts.map(p => [-p[0], p[1]]) : pts;
    switch (e.type) {
      case 'LINE': out.push({ pts: [[num(C, 10, 0), num(C, 20, 0)], [num(C, 11, 0), num(C, 21, 0)]], closed: false, world: true }); break;
      case 'CIRCLE': {
        const cx = num(C, 10, 0), cy = num(C, 20, 0), r = num(C, 40, 0);
        if (r > 0) { const pts = [[cx + r, cy]]; arcPts(cx, cy, r, 0, 2 * Math.PI, tol, pts); pts.pop(); out.push({ pts: fix(pts), closed: true }); }
        break;
      }
      case 'ARC': {
        const cx = num(C, 10, 0), cy = num(C, 20, 0), r = num(C, 40, 0);
        const a0 = num(C, 50, 0) * Math.PI / 180; let a1 = num(C, 51, 360) * Math.PI / 180;
        while (a1 <= a0) a1 += 2 * Math.PI;
        const pts = [[cx + r * Math.cos(a0), cy + r * Math.sin(a0)]]; arcPts(cx, cy, r, a0, a1 - a0, tol, pts);
        out.push({ pts: fix(pts), closed: false }); break;
      }
      case 'ELLIPSE': {
        const cx = num(C, 10, 0), cy = num(C, 20, 0), mx = num(C, 11, 1), my = num(C, 21, 0), ratio = num(C, 40, 1);
        let p0 = num(C, 41, 0), p1 = num(C, 42, 2 * Math.PI); while (p1 <= p0) p1 += 2 * Math.PI;
        const R = Math.hypot(mx, my), n = arcSegs(R, p1 - p0, tol), pts = [];
        for (let k = 0; k <= n; k++) { const t = p0 + (p1 - p0) * k / n, c = Math.cos(t), s = Math.sin(t) * ratio;
          pts.push([cx + mx * c - my * s, cy + my * c + mx * s]); }
        const full = Math.abs(p1 - p0 - 2 * Math.PI) < 1e-6; if (full) pts.pop();
        out.push({ pts: fix(pts), closed: full }); break;
      }
      case 'LWPOLYLINE': {
        const closed = (num(C, 70, 0) & 1) === 1; const vs = [];
        for (const [k, v] of C) {
          if (k === 10) vs.push({ x: +v, y: 0, b: 0 });
          else if (k === 20 && vs.length) vs[vs.length - 1].y = +v;
          else if (k === 42 && vs.length) vs[vs.length - 1].b = +v;
        }
        out.push(...polyFromVerts(vs, closed, tol, fix)); break;
      }
      case 'POLYLINE': {
        const fl = num(C, 70, 0);
        if (fl & (16 | 64)) break; // polygon mesh / polyface: not a 2D contour
        const vs = (vertices || []).filter(v => !(num(v.codes, 70, 0) & 16))
          .map(v => ({ x: num(v.codes, 10, 0), y: num(v.codes, 20, 0), b: num(v.codes, 42, 0) }));
        out.push(...polyFromVerts(vs, (fl & 1) === 1, tol, fix)); break;
      }
      case 'SPLINE': {
        const fl = num(C, 70, 0), deg = num(C, 71, 3), knots = all(C, 40), wts = all(C, 41);
        const cp = [], fp = []; let lastCode = 0;
        for (const [k, v] of C) {
          if (k === 10) cp.push([+v, 0]); else if (k === 20 && lastCode === 10) cp[cp.length - 1][1] = +v;
          else if (k === 11) fp.push([+v, 0]); else if (k === 21 && lastCode === 11) fp[fp.length - 1][1] = +v;
          lastCode = k;
        }
        let pts = [];
        if (cp.length > deg && knots.length === cp.length + deg + 1) {
          const w = wts.length === cp.length ? wts : null;
          const t0 = knots[deg], t1 = knots[knots.length - deg - 1];
          let len = 0; for (let i = 1; i < cp.length; i++) len += Math.hypot(cp[i][0] - cp[i - 1][0], cp[i][1] - cp[i - 1][1]);
          const n = Math.min(4000, Math.max(cp.length * 8, Math.ceil(len / Math.max(tol * 20, 1e-3))));
          for (let i = 0; i <= n; i++) pts.push(deBoor(deg, t0 + (t1 - t0) * i / n, knots, cp, w));
        } else pts = fp.length ? fp : cp;
        if (pts.length < 2) break;
        const closed = (fl & 1) === 1 || Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]) < 1e-9;
        if (closed && pts.length > 2) pts.pop();
        out.push({ pts: fix(pts), closed }); break;
      }
      default: break;
    }
    return out;
  }
  function polyFromVerts(vs, closed, tol, fix) {
    if (vs.length < 2) return [];
    const pts = [[vs[0].x, vs[0].y]];
    const n = closed ? vs.length : vs.length - 1;
    for (let i = 0; i < n; i++) { const a = vs[i], b = vs[(i + 1) % vs.length]; bulgePts([a.x, a.y], [b.x, b.y], a.b, tol, pts); }
    if (closed) pts.pop();
    // an "open" polyline whose ends meet is closed
    if (!closed && pts.length > 3 && Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]) < 1e-6) { pts.pop(); closed = true; }
    return [{ pts: fix(pts), closed }];
  }

  // affine 2D: [a,b,c,d,e,f] -> x' = a x + c y + e ; y' = b x + d y + f
  const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
  const apply = (m, p) => [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]];

  // walk entities (recursing into INSERTs), collecting {layer, pts, closed} in drawing units
  function collect(struct, tol) {
    const out = [];
    const skipped = {};
    function walk(ents, M, parentLayer, depth) {
      if (depth > 12) return;
      for (let i = 0; i < ents.length; i++) {
        const e = ents[i];
        let layer = str(e.codes, 8, '0');
        if (layer === '0' && parentLayer) layer = parentLayer;
        if (e.type === 'INSERT') {
          const b = struct.blocks[str(e.codes, 2, '')]; if (!b) continue;
          const sx = num(e.codes, 41, 1), sy = num(e.codes, 42, 1), rot = num(e.codes, 50, 0) * Math.PI / 180;
          const cols = Math.max(1, num(e.codes, 70, 1)), rows = Math.max(1, num(e.codes, 71, 1));
          const cs = num(e.codes, 44, 0), rs = num(e.codes, 45, 0);
          const mirX = num(e.codes, 230, 1) < 0 ? -1 : 1;
          for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
            const T = [mirX, 0, 0, 1, 0, 0];
            const P = [1, 0, 0, 1, num(e.codes, 10, 0) * mirX, num(e.codes, 20, 0)];
            const R = [Math.cos(rot), Math.sin(rot), -Math.sin(rot), Math.cos(rot), 0, 0];
            const A = [1, 0, 0, 1, c * cs, r * rs];
            const S = [sx, 0, 0, sy, 0, 0];
            const B = [1, 0, 0, 1, -b.base[0], -b.base[1]];
            const L = mul(M, mul(T, mul(P, mul(R, mul(A, mul(S, B))))));
            walk(b.ents, L, layer, depth + 1);
          }
          continue;
        }
        let verts = null;
        if (e.type === 'POLYLINE') { verts = []; while (i + 1 < ents.length && ents[i + 1].type === 'VERTEX') verts.push(ents[++i]); if (i + 1 < ents.length && ents[i + 1].type === 'SEQEND') i++; }
        if (e.type === 'VERTEX' || e.type === 'SEQEND') continue;
        // scale of M (for chord tolerance)
        const sc = Math.sqrt(Math.abs(M[0] * M[3] - M[1] * M[2])) || 1;
        const paths = entityPaths(e, tol / sc, verts);
        if (!paths.length && !['LINE', 'CIRCLE', 'ARC', 'ELLIPSE', 'LWPOLYLINE', 'POLYLINE', 'SPLINE'].includes(e.type)) skipped[e.type] = (skipped[e.type] || 0) + 1;
        for (const p of paths) out.push({ layer, closed: p.closed, pts: p.pts.map(q => apply(M, q)) });
      }
    }
    walk(struct.entities, [1, 0, 0, 1, 0, 0], null, 0);
    return { paths: out, skipped };
  }

  // chain open paths into closed loops (per layer)
  function chain(paths, eps) {
    const loops = [], open = [];
    const byLayer = {};
    for (const p of paths) {
      if (p.closed) { if (p.pts.length >= 3) loops.push({ layer: p.layer, pts: p.pts }); }
      else (byLayer[p.layer] = byLayer[p.layer] || []).push(p.pts);
    }
    const key = (pt) => Math.round(pt[0] / eps) + ',' + Math.round(pt[1] / eps);
    for (const layer in byLayer) {
      // drop zero-length pieces (e.g. the closing segment of an exploded closed polyline)
      const segs = byLayer[layer].filter(s => s.length >= 2 && s.some(q => Math.hypot(q[0] - s[0][0], q[1] - s[0][1]) > eps));
      const used = new Uint8Array(segs.length);
      const ends = new Map();
      const addEnd = (pt, i, end) => { // index neighbouring buckets too, so near-misses across a rounding boundary still match
        const kx = Math.round(pt[0] / eps), ky = Math.round(pt[1] / eps);
        const k = kx + ',' + ky; if (!ends.has(k)) ends.set(k, []); ends.get(k).push([i, end]);
      };
      segs.forEach((s, i) => { addEnd(s[0], i, 0); addEnd(s[s.length - 1], i, 1); });
      const find = (pt, self) => {
        const kx = Math.round(pt[0] / eps), ky = Math.round(pt[1] / eps);
        let best = null, bd = Infinity;
        for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
          const l = ends.get((kx + dx) + ',' + (ky + dy)); if (!l) continue;
          for (const [i, end] of l) { if (used[i] || i === self) continue;
            const q = end ? segs[i][segs[i].length - 1] : segs[i][0], d = Math.hypot(q[0] - pt[0], q[1] - pt[1]);
            if (d <= eps && d < bd) { bd = d; best = [i, end]; } }
        }
        return best;
      };
      for (let i = 0; i < segs.length; i++) {
        if (used[i]) continue; used[i] = 1;
        let pts = segs[i].slice();
        for (let guard = 0; guard < segs.length; guard++) {
          const tail = pts[pts.length - 1];
          if (pts.length > 2 && Math.hypot(tail[0] - pts[0][0], tail[1] - pts[0][1]) <= eps) break;
          const nx = find(tail, -1); if (!nx) break;
          used[nx[0]] = 1; const s = nx[1] ? segs[nx[0]].slice().reverse() : segs[nx[0]];
          for (let k = 1; k < s.length; k++) pts.push(s[k]);
        }
        const tail = pts[pts.length - 1];
        if (pts.length > 3 && Math.hypot(tail[0] - pts[0][0], tail[1] - pts[0][1]) <= eps) { pts.pop(); loops.push({ layer, pts }); }
        else open.push({ layer, pts });
      }
    }
    return { loops, open };
  }

  function area(pts) { let a = 0; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) a += (pts[j][0] - pts[i][0]) * (pts[j][1] + pts[i][1]); return a / 2; }
  function bbox(pts) { let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity; for (const [x, y] of pts) { if (x < a) a = x; if (y < b) b = y; if (x > c) c = x; if (y > d) d = y; } return [a, b, c, d]; }
  function inside(pt, pts) {
    let c = false; const x = pt[0], y = pt[1];
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const yi = pts[i][1], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (pts[j][0] - pts[i][0]) * (y - yi) / (yj - yi) + pts[i][0]) c = !c;
    }
    return c;
  }
  function dedupe(pts, eps) { // drop consecutive duplicates
    const out = [];
    for (const p of pts) { const q = out[out.length - 1]; if (!q || Math.abs(p[0] - q[0]) > eps || Math.abs(p[1] - q[1]) > eps) out.push(p); }
    while (out.length > 2 && Math.abs(out[0][0] - out[out.length - 1][0]) <= eps && Math.abs(out[0][1] - out[out.length - 1][1]) <= eps) out.pop();
    return out;
  }

  // loops (mm) -> parts [{outer, holes, area, w, h, layer}]
  function buildParts(loops, minArea) {
    const L = loops.map(l => ({ ...l, a: Math.abs(area(l.pts)), bb: bbox(l.pts) })).filter(l => l.a > (minArea || 0)).sort((x, y) => y.a - x.a);
    for (let i = 0; i < L.length; i++) {
      const me = L[i]; me.parent = -1; me.depth = 0;
      // smallest containing loop = the last (smallest-area) one before i that contains me
      for (let j = i - 1; j >= 0; j--) {
        const o = L[j];
        if (me.bb[0] < o.bb[0] - 1e-9 || me.bb[1] < o.bb[1] - 1e-9 || me.bb[2] > o.bb[2] + 1e-9 || me.bb[3] > o.bb[3] + 1e-9) continue;
        // test a few vertices; majority vote guards against touching/shared vertices
        const n = me.pts.length, probes = [0, Math.floor(n / 3), Math.floor(2 * n / 3)];
        let v = 0; for (const k of probes) if (inside(me.pts[k], o.pts)) v++;
        if (v >= 2) { me.parent = j; me.depth = o.depth + 1; break; }
      }
    }
    const parts = [], idx = new Map();
    L.forEach((l, i) => { if (l.depth % 2 === 0) { idx.set(i, parts.length); parts.push({ outer: l.pts, holes: [], layer: l.layer }); } });
    L.forEach((l) => { if (l.depth % 2 === 1 && idx.has(l.parent)) parts[idx.get(l.parent)].holes.push(l.pts); });
    for (const p of parts) {
      const bb = bbox(p.outer);
      p.area = Math.abs(area(p.outer)) - p.holes.reduce((s, h) => s + Math.abs(area(h)), 0);
      p.w = bb[2] - bb[0]; p.h = bb[3] - bb[1]; p.bb = bb;
    }
    return parts;
  }

  /** Parse DXF text.
   * opts: { tol: chord tolerance mm (0.05), units: 'auto'|'mm'|'inch'|'cm' }
   * returns { unitsDetected, unitScale, layers:{name:{loops, open}}, loops:[{layer, pts(mm)}], open, skipped } */
  function parse(text, opts) {
    opts = opts || {};
    const struct = parseStructure(text);
    const ins = parseInt(struct.header.$INSUNITS, 10);
    const meas = parseInt(struct.header.$MEASUREMENT, 10);
    let detected = UNIT_MM[ins] ? UNIT_NAME[ins] : (meas === 0 ? 'inch' : null);
    const unitsUsed = opts.units && opts.units !== 'auto' ? opts.units : (detected || 'mm');
    const scale = { mm: 1, inch: 25.4, cm: 10, m: 1000, feet: 304.8, microinch: 0.0000254, mil: 0.0254, yard: 914.4 }[unitsUsed] || 1;
    const tol = (opts.tol || 0.05) / scale;
    const { paths, skipped } = collect(struct, tol);
    const { loops, open } = chain(paths, Math.max(1e-6, (opts.joinTol || 0.05) / scale));
    const mm = loops.map(l => ({ layer: l.layer, pts: dedupe(l.pts.map(p => [p[0] * scale, p[1] * scale]), 1e-4) })).filter(l => l.pts.length >= 3);
    const layers = {};
    for (const l of mm) (layers[l.layer] = layers[l.layer] || { loops: 0, open: 0 }).loops++;
    for (const o of open) (layers[o.layer] = layers[o.layer] || { loops: 0, open: 0 }).open++;
    return { unitsDetected: detected, unitsUsed, unitScale: scale, layers, loops: mm, openCount: open.length, skipped };
  }

  function defaultLayers(layers) {
    const names = Object.keys(layers).filter(n => layers[n].loops > 0);
    const face = names.filter(n => /^FACE_CUT$/i.test(n));
    if (face.length) return face;
    const cut = names.filter(n => /CUT/i.test(n) && !/BACK/i.test(n));
    if (cut.length) return cut;
    return names;
  }

  const api = { parse, buildParts, defaultLayers, area, bbox, inside, _parseStructure: parseStructure };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DXF = api;
})(typeof self !== 'undefined' ? self : this);
