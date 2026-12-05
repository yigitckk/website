/* Sheet Nesting UI (MIT, yigitc.tech). Everything runs locally: DXF text is read with
 * FileReader, parsed by dxf.js, nested by nest.js in a Web Worker, exported by export.js. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const PALETTE = ['#e8973a', '#3b82c4', '#3aa66a', '#c2569b', '#8a6fd1', '#c9a227', '#2bb3b1', '#d0584a', '#6b8e23', '#9c6b3c'];
  const UNITS = [['auto', 'Auto'], ['mm', 'mm'], ['inch', 'inch'], ['cm', 'cm']];
  const files = [];
  let nextId = 1, result = null, worker = null, running = false;

  // keep following the OS theme unless the site/URL set one explicitly
  try {
    const q = new URLSearchParams(location.search).get('theme'), c = localStorage.getItem('themeChoice');
    if (!q && c !== 'light' && c !== 'dark') matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      document.documentElement.setAttribute('data-theme', e.matches ? 'dark' : 'light'); redraw(); });
  } catch (e) { /* ignore */ }

  const fmt = (v, d = 0) => v.toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- files ----------
  function loadFile(f) {
    const id = nextId++;
    const entry = { id, name: f.name, text: f.text, units: 'auto', qty: 1, color: PALETTE[(id - 1) % PALETTE.length] };
    try {
      entry.parsed = DXF.parse(entry.text, { units: 'auto' });
      entry.layers = new Set(DXF.defaultLayers(entry.parsed.layers));
      rebuild(entry);
    } catch (err) { entry.error = 'Could not read this DXF (' + err.message + ').'; entry.parts = []; entry.layers = new Set(); }
    files.push(entry);
    renderFiles(); markStale();
  }
  function reparse(entry) {
    entry.parsed = DXF.parse(entry.text, { units: entry.units });
    rebuild(entry);
  }
  function rebuild(entry) {
    const loops = entry.parsed.loops.filter((l) => entry.layers.has(l.layer));
    entry.parts = DXF.buildParts(loops, 0.01);
  }
  function readFiles(list) {
    const arr = Array.from(list).filter((f) => /\.dxf$/i.test(f.name));
    if (!arr.length) { $('fileMsg').textContent = 'Only .dxf files can be read.'; return; }
    $('fileMsg').textContent = '';
    arr.forEach((f) => {
      if (f.size > 60e6) { $('fileMsg').textContent = f.name + ' is over 60 MB, skipped.'; return; }
      const r = new FileReader();
      r.onload = () => loadFile({ name: f.name, text: r.result });
      r.onerror = () => { $('fileMsg').textContent = 'Could not read ' + f.name; };
      r.readAsText(f);
    });
  }

  function renderFiles() {
    const tb = $('files').querySelector('tbody');
    $('files').classList.toggle('hidden', !files.length);
    tb.innerHTML = '';
    for (const f of files) {
      const tr = document.createElement('tr');
      const nParts = f.parts.length, nHoles = f.parts.reduce((s, p) => s + p.holes.length, 0);
      let lw = 0, lh = 0; for (const p of f.parts) if (p.w * p.h > lw * lh) { lw = p.w; lh = p.h; }
      const layerNames = f.parsed ? Object.keys(f.parsed.layers).filter((n) => f.parsed.layers[n].loops > 0) : [];
      const notes = [];
      if (f.error) notes.push(`<span class="err">${esc(f.error)}</span>`);
      else {
        if (f.parsed.openCount) notes.push(`${f.parsed.openCount} open contour${f.parsed.openCount > 1 ? 's' : ''} ignored`);
        const sk = Object.entries(f.parsed.skipped).map(([k, v]) => `${v} ${k}`).join(', ');
        if (sk) notes.push('ignored: ' + esc(sk));
        if (!f.parsed.unitsDetected && f.units === 'auto') notes.push('no units in file, assumed mm');
        if (!nParts) notes.push('<span class="err">no closed contours on the selected layers</span>');
      }
      tr.innerHTML = `
        <td class="hide-sm"><canvas width="192" height="96"></canvas></td>
        <td><div class="fname" style="border-left:4px solid ${f.color};padding-left:6px">${esc(f.name)}</div>${notes.length ? `<div class="warn">${notes.join(' · ')}</div>` : ''}</td>
        <td><select data-k="units">${UNITS.map(([v, l]) => `<option value="${v}"${v === f.units ? ' selected' : ''}>${v === 'auto' && f.parsed ? 'Auto (' + (f.parsed.unitsDetected || 'mm?') + ')' : l}</option>`).join('')}</select></td>
        <td><div class="chips">${layerNames.map((n) => `<label class="chip"><input type="checkbox" data-layer="${esc(n)}"${f.layers.has(n) ? ' checked' : ''}>${esc(n)} <span class="n">${f.parsed.layers[n].loops}</span></label>`).join('') || '<span class="msg">–</span>'}</div></td>
        <td class="num">${nParts}${nHoles ? ` <span class="msg">(${nHoles} holes)</span>` : ''}</td>
        <td class="num hide-sm">${nParts ? fmt(lw) + ' × ' + fmt(lh) + ' mm' : '–'}</td>
        <td><input type="number" class="qty" min="0" max="999" step="1" value="${f.qty}" data-k="qty" aria-label="Quantity"></td>
        <td><button class="btn sm" data-k="rm" aria-label="Remove ${esc(f.name)}">✕</button></td>`;
      tr.querySelector('[data-k=units]').onchange = (e) => { f.units = e.target.value; try { reparse(f); } catch (err) { f.error = err.message; } renderFiles(); markStale(); };
      tr.querySelector('[data-k=qty]').onchange = (e) => { f.qty = Math.max(0, Math.min(999, Math.round(+e.target.value || 0))); e.target.value = f.qty; markStale(); updateRunState(); };
      tr.querySelector('[data-k=rm]').onclick = () => { files.splice(files.indexOf(f), 1); renderFiles(); markStale(); };
      tr.querySelectorAll('[data-layer]').forEach((cb) => cb.onchange = () => {
        if (cb.checked) f.layers.add(cb.dataset.layer); else f.layers.delete(cb.dataset.layer);
        rebuild(f); renderFiles(); markStale(); });
      tb.appendChild(tr);
      const cv = tr.querySelector('canvas'); if (cv) thumb(cv, f);
    }
    updateRunState();
  }
  function thumb(cv, f) {
    const ctx = cv.getContext('2d'); ctx.clearRect(0, 0, cv.width, cv.height);
    if (!f.parts.length) return;
    let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
    for (const p of f.parts) { a = Math.min(a, p.bb[0]); b = Math.min(b, p.bb[1]); c = Math.max(c, p.bb[2]); d = Math.max(d, p.bb[3]); }
    const s = Math.min((cv.width - 8) / (c - a || 1), (cv.height - 8) / (d - b || 1));
    const ox = (cv.width - (c - a) * s) / 2, oy = (cv.height - (d - b) * s) / 2;
    ctx.beginPath();
    for (const p of f.parts) for (const r of [p.outer, ...p.holes]) {
      r.forEach(([x, y], i) => { const X = ox + (x - a) * s, Y = cv.height - oy - (y - b) * s; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.closePath(); }
    ctx.fillStyle = f.color; ctx.fill('evenodd');
  }

  // ---------- settings ----------
  function settings() {
    const rots = Array.from(document.querySelectorAll('#rots input:checked')).map((i) => +i.value);
    return { W: +$('W').value, H: +$('H').value, gap: Math.max(0, +$('gap').value || 0), margin: Math.max(0, +$('margin').value || 0),
      cell: +$('cell').value, rots, multi: $('multi').checked };
  }
  function allParts() {
    const out = [];
    for (const f of files) for (let q = 0; q < f.qty; q++) f.parts.forEach((p, k) => out.push({
      id: `${f.id}:${k}:${q}`, shape: `${f.id}:${k}:${f.units}:${[...f.layers].join('|')}`, outer: p.outer, holes: p.holes, area: p.area, w: p.w, h: p.h }));
    return out;
  }
  function updateRunState() {
    const n = files.reduce((s, f) => s + f.parts.length * f.qty, 0), st = settings();
    let msg = '', ok = true;
    if (!n) { ok = false; msg = files.length ? 'No parts selected: check the cut layers and quantities.' : 'Add a DXF file or the sample to start.'; }
    else if (!(st.W > 0 && st.H > 0)) { ok = false; msg = 'Enter the sheet size.'; }
    else if (!st.rots.length) { ok = false; msg = 'Allow at least one rotation.'; }
    else if (!running) msg = `${n} part${n > 1 ? 's' : ''} ready.`;
    $('run').disabled = !ok || running;
    if (!running) $('runMsg').textContent = msg;
  }
  function markStale() { updateRunState(); if (result && !running) $('runMsg').textContent = 'Inputs changed: press “Nest parts” again.'; }

  $('preset').onchange = () => { const v = $('preset').value; if (v !== 'custom') { const [w, h] = v.split('x').map(Number); $('W').value = w; $('H').value = h; } markStale(); };
  ['W', 'H'].forEach((k) => $(k).oninput = () => { $('preset').value = 'custom'; markStale(); });
  ['gap', 'margin', 'cell', 'multi'].forEach((k) => $(k).onchange = markStale);
  document.querySelectorAll('#rots input').forEach((i) => i.onchange = markStale);
  ['price', 'cur'].forEach((k) => $(k).oninput = () => { if (result) showStats(); });

  // ---------- drop zone ----------
  const drop = $('drop');
  drop.onclick = () => $('file').click();
  drop.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('file').click(); } };
  $('file').onchange = (e) => { readFiles(e.target.files); e.target.value = ''; };
  drop.ondragover = (e) => { e.preventDefault(); drop.classList.add('over'); };
  drop.ondragleave = () => drop.classList.remove('over');
  drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove('over'); readFiles(e.dataTransfer.files); };
  $('sample').onclick = () => {
    $('sample').disabled = true;
    fetch('sample-sign.dxf').then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then((t) => { loadFile({ name: 'sample-sign.dxf', text: t }); const f = files[files.length - 1]; f.qty = 6; renderFiles(); run(); })
      .catch((e) => { $('fileMsg').textContent = 'Could not load the sample (' + e.message + ').'; })
      .finally(() => { $('sample').disabled = false; });
  };

  // ---------- run ----------
  function run() {
    const st = settings(), parts = allParts();
    if (!parts.length || running) return;
    running = true; updateRunState();
    $('cancel').classList.remove('hidden'); $('prog').style.display = 'block'; $('prog').firstElementChild.style.width = '0%';
    $('runMsg').textContent = `Nesting ${parts.length} parts…`;
    const opt = { W: st.W, H: st.H, gap: st.gap, margin: st.margin, cell: st.cell, rots: st.rots, orders: st.multi ? ['area', 'length', 'height', 'true_area'] : ['area'] };
    const t0 = performance.now();
    const finish = (res) => {
      running = false; $('cancel').classList.add('hidden'); $('prog').style.display = 'none';
      if (!res) { updateRunState(); return; }
      result = { res, parts, st, byId: new Map(parts.map((p) => [p.id, p])), wall: performance.now() - t0 };
      result.rings = Array.from({ length: res.sheets }, () => []);
      for (const q of res.placements) result.rings[q.sheet].push({ q, rings: Nest.placedRings(result.byId.get(q.id), q), fid: +q.id.split(':')[0] });
      showStats(); drawSheets(); updateRunState();
      $('runMsg').textContent = `Done: ${res.placements.length} parts on ${res.sheets} sheet${res.sheets === 1 ? '' : 's'}.`;
      $('resCard').classList.remove('hidden');
    };
    try {
      worker = new Worker('worker.js');
      worker.onmessage = (e) => {
        const m = e.data;
        if (m.type === 'progress') { $('prog').firstElementChild.style.width = (100 * m.done / m.total).toFixed(1) + '%'; }
        else if (m.type === 'done') { worker.terminate(); worker = null; finish(m.res); }
        else if (m.type === 'error') { worker.terminate(); worker = null; finish(null); $('runMsg').textContent = 'Nesting failed: ' + m.message; }
      };
      worker.onerror = (e) => { if (worker) worker.terminate(); worker = null; e.preventDefault(); runInline(opt, parts, finish); };
      worker.postMessage({ parts, opt });
    } catch (e) { runInline(opt, parts, finish); }
  }
  function runInline(opt, parts, finish) { // fallback when Workers are unavailable (e.g. opened from file://)
    setTimeout(() => { try { finish(Nest.nestBest(parts, opt)); } catch (err) { finish(null); $('runMsg').textContent = 'Nesting failed: ' + err.message; } }, 30);
  }
  $('run').onclick = run;
  $('cancel').onclick = () => { if (worker) { worker.terminate(); worker = null; } running = false; $('cancel').classList.add('hidden'); $('prog').style.display = 'none'; updateRunState(); $('runMsg').textContent = 'Cancelled.'; };

  // ---------- results ----------
  function showStats() {
    const { res, st, wall } = result, m = res.metrics;
    $('sSheets').textContent = res.sheets;
    $('sSheetsS').textContent = `${fmt(st.W)} × ${fmt(st.H)} mm`;
    $('sUtil').textContent = fmt(m.util, 1) + '%';
    $('sUsed').textContent = fmt(m.consumed / 1e6, 2) + ' m²';
    $('sUsedS').textContent = `of ${fmt(m.sheetArea / 1e6, 2)} m² bought · ${fmt(m.utilConsumed, 1)}% used`;
    const price = parseFloat($('price').value), cur = $('cur').value || '';
    if (price > 0) { $('sCost').textContent = cur + fmt(price * res.sheets, 2); $('sCostS').textContent = `${res.sheets} × ${cur}${fmt(price, 2)} · used area ≈ ${cur}${fmt(price * m.consumed / (st.W * st.H), 2)}`; }
    else { $('sCost').textContent = '–'; $('sCostS').textContent = 'enter a sheet price'; }
    $('sParts').textContent = res.placements.length;
    $('sTime').textContent = `${(wall / 1000).toFixed(1)} s · grid ${res.cell} mm${res.tried && res.tried.length > 1 ? ' · best of ' + res.tried.length + ' orders' : ''}`;
    const failNames = {};
    for (const id of res.failed) { const f = files.find((x) => x.id === +id.split(':')[0]); const k = f ? f.name : '?'; failNames[k] = (failNames[k] || 0) + 1; }
    $('failMsg').textContent = res.failed.length ? `${res.failed.length} part${res.failed.length > 1 ? 's do' : ' does'} not fit this sheet inside the margin and ${res.failed.length > 1 ? 'were' : 'was'} left out (${Object.entries(failNames).map(([k, v]) => v + ' from ' + k).join(', ')}).` : '';
    showVerdict();
    $('legend').innerHTML = files.filter((f) => f.qty && f.parts.length).map((f) => `<span><i style="background:${f.color}"></i>${esc(f.name)} × ${f.qty}</span>`).join('');
  }
  // plain-language verdict against the area floor (no layout can use fewer sheets than ceil(part area / usable sheet area))
  function showVerdict() {
    const { res, st } = result, m = res.metrics, n = res.sheets, v = $('verdict');
    const usable = Math.max(1, (st.W - 2 * st.margin) * (st.H - 2 * st.margin));
    const floor = Math.max(1, Math.ceil(m.partArea / usable - 1e-9)), over = n - floor;
    const last = m.perSheet[n - 1], lastPct = last ? last.util : 0;
    const sh = (k) => `${k} sheet${k === 1 ? '' : 's'}`;
    let cls, tag, main, sub;
    if (!n) { v.className = 'verdict hidden'; return; }
    if (over <= 0) { cls = 'ok'; tag = 'Optimal'; main = `No layout can use fewer sheets: the parts' area alone needs ${sh(floor)}.`; sub = 'Only the offcut on the last sheet can still get better (see Material used).'; }
    else if (over === 1) { cls = 'near'; tag = 'Within 1 sheet'; main = `At most 1 sheet above the best possible. The parts' area alone needs ${sh(floor)}; gaps and letter shapes often make that unreachable.`;
      sub = `The last sheet is ${fmt(lastPct, 0)} % full${lastPct < 25 ? ': moving a few parts to the next job would save it' : ''}.`; }
    else { cls = 'heur'; tag = 'Heuristic'; main = `Heuristic result: ${sh(n)}, area floor ${sh(floor)}. A better layout may exist.`; sub = 'Try “4 part orders”, all four rotations or Fine precision; large parts that can\u2019t share a sheet also cause this.'; }
    if (res.failed.length) sub += ` ${res.failed.length} part(s) did not fit and are not counted.`;
    v.className = 'verdict ' + cls;
    v.innerHTML = `<span class="tag">${tag}</span><div><p>${esc(main)}</p><p class="sub">${esc(sub)} <a href="#optimal">What this means</a></p></div>`;
  }
  function drawSheet(cv, i, pxW, opts) {
    const { st } = result; opts = opts || {};
    const pad = opts.pad || 0, s = (pxW - 2 * pad) / st.W, pxH = Math.round(st.H * s + 2 * pad);
    const dpr = opts.dpr || 1;
    cv.width = Math.round(pxW * dpr); cv.height = Math.round(pxH * dpr);
    const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = opts.bg || css('--sheet'); ctx.fillRect(0, 0, pxW, pxH);
    ctx.strokeStyle = opts.line || css('--sheetline'); ctx.lineWidth = 1; ctx.strokeRect(pad + .5, pad + .5, st.W * s - 1, st.H * s - 1);
    if (st.margin > 0) { ctx.setLineDash([4, 4]); ctx.globalAlpha = .5; ctx.strokeRect(pad + st.margin * s, pad + st.margin * s, (st.W - 2 * st.margin) * s, (st.H - 2 * st.margin) * s); ctx.setLineDash([]); ctx.globalAlpha = 1; }
    for (const it of result.rings[i]) {
      const f = files.find((x) => x.id === it.fid);
      ctx.beginPath();
      for (const r of it.rings) { r.forEach(([x, y], k) => { const X = pad + x * s, Y = pad + (st.H - y) * s; k ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.closePath(); }
      ctx.fillStyle = f ? f.color : '#888'; ctx.globalAlpha = .85; ctx.fill('evenodd'); ctx.globalAlpha = 1;
      ctx.strokeStyle = opts.stroke || 'rgba(17,24,39,.75)'; ctx.lineWidth = opts.strokeW || .6; ctx.stroke();
    }
    return cv;
  }
  function drawSheets() {
    const box = $('sheets'); box.innerHTML = '';
    const { res } = result, per = res.metrics.perSheet;
    for (let i = 0; i < res.sheets; i++) {
      const card = document.createElement('div'); card.className = 'sheetcard';
      card.innerHTML = `<canvas role="img" aria-label="Sheet ${i + 1} layout"></canvas>
        <div class="cap"><b>Sheet ${i + 1}</b><span>${per[i].parts} parts · ${fmt(per[i].util, 1)}% · used ${fmt(per[i].usedLen)} mm</span>
        <span class="row"><button class="btn sm" data-x="dxf">DXF</button><button class="btn sm" data-x="svg">SVG</button><button class="btn sm" data-x="png">PNG</button></span></div>`;
      box.appendChild(card);
      card.querySelector('[data-x=dxf]').onclick = () => dlDXF([i], `nest_sheet${i + 1}.dxf`);
      card.querySelector('[data-x=svg]').onclick = () => dlSVG(i);
      card.querySelector('[data-x=png]').onclick = () => dlPNG(i);
    }
    redraw();
  }
  function redraw() {
    if (!result) return;
    document.querySelectorAll('#sheets canvas').forEach((cv, i) => { const w = cv.clientWidth || 460; drawSheet(cv, i, w, { dpr: window.devicePixelRatio || 1 }); cv.style.height = (w * result.st.H / result.st.W) + 'px'; });
  }
  let rT; window.addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(redraw, 120); });

  // ---------- downloads ----------
  function save(blob, name) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  function dlDXF(idx, name) {
    const { st } = result;
    const sheets = idx.map((i, k) => ({ W: st.W, H: st.H, offsetX: k * (st.W + 100), rings: result.rings[i].flatMap((it) => it.rings) }));
    save(new Blob([NestExport.toDXF(sheets, { outline: $('outline').checked })], { type: 'application/dxf' }), name);
  }
  function dlSVG(i) {
    const { st } = result;
    const parts = result.rings[i].map((it) => ({ rings: it.rings, color: (files.find((x) => x.id === it.fid) || {}).color }));
    save(new Blob([NestExport.toSVG({ W: st.W, H: st.H }, parts, { title: `Sheet ${i + 1}`, sheetFill: '#ffffff' })], { type: 'image/svg+xml' }), `nest_sheet${i + 1}.svg`);
  }
  function dlPNG(i) {
    const cv = document.createElement('canvas');
    drawSheet(cv, i, 3000, { pad: 20, bg: '#ffffff', line: '#64748b', stroke: '#111827', strokeW: 1.2 });
    cv.toBlob((b) => save(b, `nest_sheet${i + 1}.png`), 'image/png');
  }
  $('dlAll').onclick = () => dlDXF(result.rings.map((_, i) => i), 'nest_all_sheets.dxf');

  // test hook (used by the headless screenshot run)
  window.__nestTool = { files, loadFile, run, get result() { return result; } };
  updateRunState();
})();
