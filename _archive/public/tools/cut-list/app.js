/* Cut List Optimiser UI (MIT, yigitc.tech). Parses the list, runs engine.js in a Web Worker,
 * renders cut patterns, prints a cut sheet and exports CSV. Nothing leaves the browser. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const UNIT = { mm: 1, cm: 10, m: 1000, in: 25.4 };
  // real lengths from the benchmark (mm): a month of sign raceways, one week of steel frame members
  const SAMPLES = {
    race: { unit: 'mm', kerf: 4, reuse: 500, stocks: [{ length: 6000, cost: '', qty: '' }],
      items: [[5946,1],[5603,1],[5416,1],[5381,1],[5009,3],[4835,4],[4718,2],[4576,1],[4551,2],[4498,1],[4023,1],[3958,1],[3838,1],[3770,1],[3471,2],[3436,1],[3307,2],[3215,1],[3077,2],[3038,1],[2792,2],[2754,1],[2748,1],[2676,1],[2655,3],[2561,1],[2507,1],[2449,1],[2406,1],[2374,1],[2320,1],[2295,1],[2177,2],[2101,2],[2096,1],[1975,1],[1875,1],[1761,1],[1480,1],[1414,3],[1276,1],[1180,1],[1177,1],[1151,1],[1127,1],[946,1],[603,1],[525,1],[507,1]] },
    frame: { unit: 'mm', kerf: 3, reuse: 600, stocks: [{ length: 6000, cost: '', qty: '' }, { length: 2400, cost: 0, qty: 3 }, { length: 1800, cost: 0, qty: 4 }],
      items: [[5501,2,'rail'],[4955,4,'rail'],[4838,2,'rail'],[4696,2,'rail'],[4078,2,'rail'],[3531,4,'rail'],[3367,4,'rail'],[3158,2,'rail'],[2868,2,'rail'],[2775,2,'rail'],[2297,2,'rail'],[1377,4,'rail'],[1297,2,'rail'],[1247,2,'rail'],[833,11,'upright'],[731,40,'upright'],[528,6,'upright'],[477,4,'upright'],[426,6,'upright'],[325,6,'upright']] },
  };
  let worker = null, running = false, R = null, shown = null, job = null;

  try {
    const q = new URLSearchParams(location.search).get('theme'), c = localStorage.getItem('themeChoice');
    if (!q && c !== 'light' && c !== 'dark') matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      document.documentElement.setAttribute('data-theme', e.matches ? 'dark' : 'light'); });
  } catch (e) { /* ignore */ }

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const num = (s) => { const t = String(s).trim(); if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(t)) return NaN; return parseFloat(t); };
  const fmtL = (mm) => { const u = $('unit').value, v = mm / UNIT[u]; return (u === 'mm' ? Math.round(v * 10) / 10 : u === 'm' ? +v.toFixed(4) : +v.toFixed(2)).toLocaleString('en-GB', { maximumFractionDigits: 4 }); };
  const money = (v) => $('cur').value + v.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  // ---------- stock table ----------
  function addStockRow(s) {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td><input type="number" class="sl" min="1" step="any" value="${s.length ?? ''}" aria-label="Stock length"></td>
      <td><input type="number" class="sc" min="0" step="0.01" value="${s.cost ?? ''}" placeholder="–" aria-label="Price per bar (optional)"></td>
      <td><input type="number" class="sq" min="0" step="1" value="${s.qty ?? ''}" placeholder="∞" aria-label="Bars available (empty = unlimited)"></td>
      <td><button class="btn sm rm" aria-label="Remove stock length">✕</button></td>`;
    tr.querySelector('.rm').onclick = () => { tr.remove(); };
    $('stock').querySelector('tbody').appendChild(tr);
  }
  $('addStock').onclick = () => addStockRow({ length: '', cost: '', qty: '' });
  $('addOffcut').onclick = () => addStockRow({ length: '', cost: 0, qty: 1 });

  // ---------- list parsing ----------
  function parseList(text) {
    const k = UNIT[$('unit').value], items = [], errs = [];
    text.split(/\r?\n/).forEach((line, n) => {
      const raw = line.trim();
      if (!raw || raw.startsWith('#')) return;
      let parts = raw.split(/[,;\t]/).map((x) => x.trim());
      if (parts.length === 1) parts = raw.split(/\s+/);
      const L = num(parts[0]), q = parts.length > 1 ? num(parts[1]) : 1;
      if (!isFinite(L)) { if (n > 0 || !/[a-z]/i.test(raw)) errs.push(`line ${n + 1}: “${raw.slice(0, 40)}” has no length`); return; }
      if (!(L > 0) || !(q >= 1) || Math.round(q) !== q) { errs.push(`line ${n + 1}: length and a whole quantity ≥ 1 needed`); return; }
      items.push({ mm: L * k, qty: q, label: parts.slice(2).join(' ').slice(0, 40) });
    });
    return { items, errs };
  }
  function summary() {
    const { items, errs } = parseList($('list').value);
    const n = items.reduce((s, i) => s + i.qty, 0), tot = items.reduce((s, i) => s + i.mm * i.qty, 0);
    $('listMsg').innerHTML = items.length
      ? `${n} pieces in ${items.length} sizes, ${(tot / 1000).toLocaleString('en-GB', { maximumFractionDigits: 2 })} m in total.` + (errs.length ? ` <span class="err">Skipped: ${esc(errs.slice(0, 3).join('; '))}${errs.length > 3 ? '…' : ''}</span>` : '')
      : (errs.length ? `<span class="err">${esc(errs.slice(0, 3).join('; '))}</span>` : 'One size per line: <code>length, quantity</code> and an optional label. Commas, semicolons or tabs; a header row is fine.');
  }
  $('list').addEventListener('input', summary);
  $('unit').addEventListener('change', summary);

  function loadSample(key) {
    const s = SAMPLES[key];
    $('unit').value = s.unit; $('kerf').value = s.kerf; $('reuse').value = s.reuse; $('trim').value = 0;
    $('list').value = 'length, qty, label\n' + s.items.map((r) => r.join(', ')).join('\n');
    $('stock').querySelector('tbody').innerHTML = '';
    s.stocks.forEach(addStockRow);
    summary(); syncUnits();
  }
  $('sampleRace').onclick = () => loadSample('race');
  $('sampleFrame').onclick = () => loadSample('frame');
  $('clear').onclick = () => { $('list').value = ''; summary(); };
  function readFile(f) {
    if (!f) return;
    if (f.size > 5e6) { $('listMsg').innerHTML = '<span class="err">File over 5 MB, skipped.</span>'; return; }
    const r = new FileReader();
    r.onload = () => { $('list').value = String(r.result); summary(); };
    r.readAsText(f);
  }
  const drop = $('drop');
  drop.onclick = () => $('file').click();
  drop.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('file').click(); } };
  drop.ondragover = (e) => { e.preventDefault(); drop.classList.add('over'); };
  drop.ondragleave = () => drop.classList.remove('over');
  drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove('over'); readFile(e.dataTransfer.files[0]); };
  $('file').onclick = (e) => e.stopPropagation();
  $('file').onchange = (e) => { readFile(e.target.files[0]); e.target.value = ''; };
  const syncUnits = () => document.querySelectorAll('.u').forEach((s) => { s.textContent = $('unit').selectedOptions[0].textContent; });
  $('unit').addEventListener('change', syncUnits);

  // ---------- build the engine instance ----------
  function buildJob() {
    const { items, errs } = parseList($('list').value);
    if (!items.length) throw new Error(errs[0] || 'Add at least one piece length.');
    const k = UNIT[$('unit').value];
    const stocks = [];
    for (const tr of $('stock').querySelectorAll('tbody tr')) {
      const L = num(tr.querySelector('.sl').value), c = tr.querySelector('.sc').value.trim(), q = tr.querySelector('.sq').value.trim();
      if (!isFinite(L) || L <= 0) continue;
      stocks.push({ mm: L * k, price: c === '' ? null : num(c), qty: q === '' ? null : Math.max(0, Math.floor(num(q))) });
    }
    if (!stocks.length) throw new Error('Add at least one stock length.');
    if (!stocks.some((s) => s.qty === null)) throw new Error('At least one stock length needs unlimited availability (leave “Available” empty).');
    const kerf = Math.max(0, num($('kerf').value) || 0) * k, trim = Math.max(0, num($('trim').value) || 0) * k, reuse = Math.max(0, num($('reuse').value) || 0) * k;
    // integer engine units: whole mm when everything is whole mm, else 0.1 mm
    const all = items.map((i) => i.mm).concat(stocks.map((s) => s.mm), [kerf, trim, reuse]);
    const scale = all.every((v) => Math.abs(v - Math.round(v)) < 1e-6) ? 1 : 10;
    const toU = (mm) => Math.round(mm * scale);
    const priced = stocks.every((s) => s.price !== null && isFinite(s.price)) && stocks.some((s) => s.price > 0);
    const order = items.map((it, i) => i).sort((a, b) => items[b].mm - items[a].mm || a - b);
    const maxCap = Math.max(...stocks.map((s) => toU(s.mm) - toU(trim)));
    const tooLong = items.filter((it) => toU(it.mm) > maxCap);
    if (tooLong.length) throw new Error(`${tooLong.length} size(s) are longer than every stock bar (e.g. ${fmtL(tooLong[0].mm)}). Split them first.`);
    const n = items.reduce((s, i) => s + i.qty, 0);
    if (n > 20000) throw new Error('Over 20,000 pieces: split the list into batches.');
    return {
      scale, priced, items: order.map((i) => items[i]), stocks,
      inst: {
        lengths: order.map((i) => toU(items[i].mm)), demand: order.map((i) => items[i].qty),
        // no prices: minimise metres of stock bought instead
        stocks: stocks.map((s) => ({ length: toU(s.mm), cost: priced ? s.price : (s.price === 0 && s.qty !== null ? 0 : s.mm / 1000), qty: s.qty })),
        kerf: toU(kerf), trim: toU(trim), minReuse: toU(reuse),
      },
    };
  }

  // ---------- run ----------
  function stop(text) {
    running = false; $('run').disabled = false; $('cancel').classList.add('hidden');
    setProgress(null, text);
  }
  $('cancel').onclick = () => { if (worker) { worker.terminate(); worker = null; } stop('Cancelled.'); };
  function setProgress(frac, text) {
    $('prog').style.display = frac === null ? 'none' : 'block';
    $('prog').firstElementChild.style.width = Math.round((frac || 0) * 100) + '%';
    $('runMsg').textContent = text || '';
  }
  $('run').onclick = () => {
    if (running) return;
    try { job = buildJob(); } catch (e) { $('runMsg').innerHTML = `<span class="err">${esc(e.message)}</span>`; return; }
    running = true; $('run').disabled = true; $('cancel').classList.remove('hidden');
    setProgress(0.05, 'Running FFD, BFD and column generation…');
    if (worker) worker.terminate();
    worker = new Worker('worker.js');
    const t0 = performance.now();
    worker.onmessage = (e) => {
      const m = e.data;
      if (m.type === 'progress') {
        if (m.stage === 'cg') setProgress(0.15, `Column generation: ${m.done} simplex steps…`);
        else setProgress(0.3 + 0.7 * m.done / m.total, `Improving: ${m.done} / ${m.total} iterations…`);
      } else if (m.type === 'done') {
        stop(`Done in ${((performance.now() - t0) / 1000).toFixed(1)} s.`);
        R = m.res; shown = R.best; render();
      } else {
        stop(''); $('runMsg').innerHTML = `<span class="err">${esc(m.message)}</span>`;
      }
    };
    worker.postMessage({ inst: job.inst, opt: { iters: +$('effort').value, seed: 1 } });
  };

  // ---------- render ----------
  const U = (u) => u / job.scale; // engine units -> mm
  const NAMES = { FFD: 'First-fit decreasing', BFD: 'Best-fit decreasing', CG: 'Column generation + rounding', ALNS: 'Improvement (ALNS), from the best of the above' };
  function costText(ev) { return job.priced ? money(ev.cost) : ev.cost.toLocaleString('en-GB', { maximumFractionDigits: 2 }) + ' m'; }

  function render() {
    $('resCard').classList.remove('hidden');
    $('printDate').textContent = new Date().toISOString().slice(0, 10);
    const ev = R.methods[shown].eval, n = ev.n;
    const byStock = ev.used.map((c, s) => c ? `${c} × ${fmtL(job.stocks[s].mm)}` : '').filter(Boolean).join(', ');
    $('sBars').textContent = n; $('sBarsS').textContent = byStock;
    $('sCost').textContent = costText(ev);
    $('sCostS').textContent = job.priced ? `${(ev.bought / job.scale / 1000).toLocaleString('en-GB', { maximumFractionDigits: 2 })} m of stock` : 'of new stock (add prices to see cost)';
    $('sWaste').textContent = ev.wastePct.toFixed(1) + ' %';
    const keptBars = ev.bars.filter((b) => b.keep);
    $('sKept').textContent = (ev.kept / job.scale / 1000).toLocaleString('en-GB', { maximumFractionDigits: 2 }) + ' m';
    $('sKeptS').textContent = keptBars.length ? `${keptBars.length} piece(s) ≥ ${fmtL(job.inst.minReuse / job.scale)}` : 'none';
    const lb = R.lb;
    if (lb > 0) {
      const gap = 100 * (ev.cost - lb) / lb;
      $('sGap').textContent = gap < 0.005 ? '0 %' : '≤ ' + gap.toFixed(1) + ' %';
      const unitCost = job.inst.stocks.length === 1 && !job.priced;
      $('sGapS').textContent = gap < 0.005 ? 'provably optimal' : `lower bound ${unitCost ? Math.round(lb / job.inst.stocks[0].cost) + ' bars' : job.priced ? money(lb) : (lb).toFixed(2) + ' m'}${R.cgConverged === false ? ' (approx.)' : ''}`;
    } else { $('sGap').textContent = '–'; $('sGapS').textContent = ''; }
    showVerdict(ev);
    // methods table
    const tb = $('methods').querySelector('tbody');
    tb.innerHTML = '';
    for (const k of ['FFD', 'BFD', 'CG', 'ALNS']) {
      const m = R.methods[k];
      const tr = document.createElement('tr');
      if (!m) { tr.innerHTML = `<td>${NAMES[k]}</td><td colspan="6" class="msg">${esc(R.cgError || 'not run')}</td>`; tb.appendChild(tr); continue; }
      if (k === R.best) tr.className = 'best';
      const e = m.eval;
      tr.innerHTML = `<td>${NAMES[k]}${k === R.best ? ' ★' : ''}</td><td class="num">${e.n}</td><td class="num">${costText(e)}</td><td class="num">${e.wastePct.toFixed(1)} %</td>
        <td class="num">${(e.kept / job.scale / 1000).toLocaleString('en-GB', { maximumFractionDigits: 2 })} m</td><td class="num">${m.ms < 1000 ? Math.max(1, Math.round(m.ms)) + ' ms' : (m.ms / 1000).toFixed(1) + ' s'}</td>
        <td><input type="radio" name="show" value="${k}" ${k === shown ? 'checked' : ''} aria-label="Show ${k} plan"></td>`;
      tb.appendChild(tr);
    }
    tb.querySelectorAll('input[name=show]').forEach((r) => { r.onchange = () => { shown = r.value; render(); }; });
    renderPatterns(ev);
  }

  // plain-language verdict: the plan's cost against the LP lower bound (single stock length → whole bars)
  function showVerdict(ev) {
    const v = $('verdict'), lb = R.lb, st = job.inst.stocks, ffd = R.methods.FFD.eval;
    if (!(lb > 0)) { v.className = 'verdict hidden'; return; }
    const oneStock = st.length === 1 && st[0].cost > 0, approx = R.cgConverged === false ? ' (approximate: the list was too large to finish the bound)' : '';
    const bars = (k) => `${k} bar${k === 1 ? '' : 's'}`;
    const lbBars = oneStock ? Math.ceil(lb / st[0].cost - 1e-6) : 0, gap = 100 * (ev.cost - lb) / lb;
    const lbText = oneStock ? bars(lbBars) : job.priced ? money(lb) : lb.toLocaleString('en-GB', { maximumFractionDigits: 2 }) + ' m of stock';
    let cls, tag, main;
    if (gap < 0.005 || (oneStock && ev.n <= lbBars)) { cls = 'ok'; tag = 'Optimal'; main = oneStock ? `No plan can use fewer bars: ${bars(ev.n)} is the lower bound.` : `No plan can cost less: this equals the lower bound (${lbText}).`; }
    else if (oneStock && ev.n - lbBars === 1) { cls = 'near'; tag = 'Within 1 bar'; main = `Within 1 bar of the best possible: the lower bound is ${lbText}${approx}. The bound can't always be reached, so this may already be optimal.`; }
    else if (!oneStock && gap <= 1) { cls = 'near'; tag = 'Within ' + gap.toFixed(1) + ' %'; main = `Within ${gap.toFixed(1)} % of the lowest possible cost (lower bound ${lbText}${approx}).`; }
    else { cls = 'heur'; tag = 'Heuristic'; main = `Heuristic result: lower bound ${lbText}${approx}. A cheaper plan may exist; try Thorough search effort.`; }
    const saved = ffd.n - ev.n;
    const sub = saved > 0 ? `First-fit decreasing, the usual method, needs ${bars(ffd.n)}: this plan saves ${bars(saved)}.`
      : ffd.cost - ev.cost > 1e-6 ? `Cheaper than first-fit decreasing, the usual method (${costText(ffd)}).`
      : 'First-fit decreasing, the usual method, already reaches this here, as it did on 13 of 18 sign-shop lists in my study.';
    v.className = 'verdict ' + cls;
    v.innerHTML = `<span class="tag">${esc(tag)}</span><div><p>${esc(main)}</p><p class="sub">${esc(sub)} <a href="#optimal">What this means</a></p></div>`;
  }

  function groups(ev) {
    const map = new Map();
    ev.bars.forEach((b, idx) => {
      const items = b.items.slice().sort((x, y) => job.inst.lengths[y] - job.inst.lengths[x] || x - y);
      const key = b.stock + '|' + items.join(',');
      if (!map.has(key)) map.set(key, { stock: b.stock, items, left: b.left, keep: b.keep, count: 0, bars: [] });
      const g = map.get(key); g.count++; g.bars.push(idx + 1);
    });
    return [...map.values()].sort((a, b) => b.count - a.count || job.inst.stocks[b.stock].length - job.inst.stocks[a.stock].length);
  }

  function renderPatterns(ev) {
    const host = $('pats');
    host.innerHTML = '';
    const gs = groups(ev);
    let barNo = 1;
    gs.forEach((g, gi) => {
      const L = job.inst.stocks[g.stock].length, kerf = job.inst.kerf, trim = job.inst.trim;
      const div = document.createElement('div');
      div.className = 'pat';
      const letter = gi < 26 ? String.fromCharCode(65 + gi) : 'P' + (gi + 1);
      const from = barNo, to = barNo + g.count - 1; barNo += g.count;
      const isOff = job.stocks[g.stock].qty !== null;
      let html = `<div class="head"><b>${letter} · cut ${g.count} bar${g.count > 1 ? 's' : ''} like this</b><span>bars ${from}${to > from ? '–' + to : ''} · stock ${fmtL(U(L))}${isOff ? ' (from the rack)' : ''} · ${g.items.length} cut${g.items.length > 1 ? 's' : ''} · leftover ${fmtL(U(g.left))} ${g.left > 0 ? (g.keep ? 'kept' : 'scrap') : ''}</span></div><div class="bar" role="img" aria-label="Cutting pattern ${letter}">`;
      if (trim > 0) html += `<div class="kerf" style="flex:0 0 ${100 * trim / L}%"></div>`;
      g.items.forEach((i, j) => {
        const pl = job.inst.lengths[i];
        const lab = job.items[i].label;
        html += `<div class="pc" style="flex:0 0 ${100 * pl / L}%" title="${esc(fmtL(U(pl)) + (lab ? ' · ' + lab : ''))}">${esc(fmtL(U(pl)))}</div>`;
        const isLastExact = j === g.items.length - 1 && g.left === 0;
        if (kerf > 0 && !isLastExact) html += `<div class="kerf" style="flex:0 0 ${Math.max(0.15, 100 * kerf / L)}%"></div>`;
      });
      if (g.left > 0) html += `<div class="left ${g.keep ? 'keep' : 'scrap'}" style="flex:1 1 auto">${100 * g.left / L > 7 ? esc(fmtL(U(g.left))) : ''}</div>`;
      html += '</div>';
      const seq = g.items.map((i) => fmtL(U(job.inst.lengths[i])) + (job.items[i].label ? ` (${esc(job.items[i].label)})` : ''));
      html += `<div class="cuts">Cut: ${seq.join(' → ')}</div>`;
      div.innerHTML = html;
      host.appendChild(div);
    });
  }

  // ---------- export ----------
  function download(name, text) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' }));
    a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  const csvq = (s) => /[",\n]/.test(s) ? '"' + String(s).replace(/"/g, '""') + '"' : String(s);
  $('csvBars').onclick = () => {
    if (!R) return;
    const ev = R.methods[shown].eval, u = $('unit').value;
    const rows = [['bar', 'pattern', `stock_${u}`, 'from_rack', 'cuts', `pieces_${u}`, `leftover_${u}`, 'leftover']];
    let no = 1;
    groups(ev).forEach((g, gi) => {
      const letter = gi < 26 ? String.fromCharCode(65 + gi) : 'P' + (gi + 1);
      for (let k = 0; k < g.count; k++) {
        rows.push([no++, letter, fmtL(U(job.inst.stocks[g.stock].length)), job.stocks[g.stock].qty !== null ? 'yes' : 'no', g.items.length,
          g.items.map((i) => fmtL(U(job.inst.lengths[i]))).join(' + '), fmtL(U(g.left)), g.left > 0 ? (g.keep ? 'keep' : 'scrap') : '']);
      }
    });
    download(`cut-list_bars_${new Date().toISOString().slice(0, 10)}.csv`, rows.map((r) => r.map(csvq).join(',')).join('\n') + '\n');
  };
  $('csvPieces').onclick = () => {
    if (!R) return;
    const ev = R.methods[shown].eval, u = $('unit').value;
    const rows = [['bar', 'cut_no', `length_${u}`, 'label', `stock_${u}`]];
    let no = 1;
    groups(ev).forEach((g) => {
      for (let k = 0; k < g.count; k++, no++) g.items.forEach((i, j) => rows.push([no, j + 1, fmtL(U(job.inst.lengths[i])), job.items[i].label || '', fmtL(U(job.inst.stocks[g.stock].length))]));
    });
    download(`cut-list_cuts_${new Date().toISOString().slice(0, 10)}.csv`, rows.map((r) => r.map(csvq).join(',')).join('\n') + '\n');
  };
  $('print').onclick = () => window.print();

  // ---------- init ----------
  addStockRow({ length: 6000, cost: '', qty: '' });
  summary();
})();
