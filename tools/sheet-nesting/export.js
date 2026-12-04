/* Writers for nested layouts: DXF (R12 ASCII, mm, $INSUNITS=4) and SVG. MIT, yigitc.tech. */
(function (root) {
  'use strict';
  const f = (v) => (Math.round(v * 10000) / 10000).toString();

  /** sheets: [{W, H, rings:[[ [x,y],... ], ...] , offsetX?}] — every ring is a closed cut contour.
   * opts: {outline:true} adds the sheet rectangle on layer NEST_SHEET. */
  function toDXF(sheets, opts) {
    opts = opts || {};
    const L = [];
    const p = (c, v) => { L.push(String(c)); L.push(String(v)); };
    let maxX = 0, maxY = 0;
    for (const s of sheets) { maxX = Math.max(maxX, (s.offsetX || 0) + s.W); maxY = Math.max(maxY, s.H); }
    p(0, 'SECTION'); p(2, 'HEADER');
    p(9, '$ACADVER'); p(1, 'AC1009');
    p(9, '$INSUNITS'); p(70, 4);
    p(9, '$MEASUREMENT'); p(70, 1);
    p(9, '$EXTMIN'); p(10, 0); p(20, 0); p(30, 0);
    p(9, '$EXTMAX'); p(10, f(maxX)); p(20, f(maxY)); p(30, 0);
    p(0, 'ENDSEC');
    p(0, 'SECTION'); p(2, 'TABLES');
    p(0, 'TABLE'); p(2, 'LAYER'); p(70, 2);
    p(0, 'LAYER'); p(2, 'NEST_CUT'); p(70, 0); p(62, 1); p(6, 'CONTINUOUS');
    p(0, 'LAYER'); p(2, 'NEST_SHEET'); p(70, 0); p(62, 8); p(6, 'CONTINUOUS');
    p(0, 'ENDTAB');
    p(0, 'ENDSEC');
    p(0, 'SECTION'); p(2, 'ENTITIES');
    const poly = (ring, layer, dx) => {
      p(0, 'POLYLINE'); p(8, layer); p(66, 1); p(10, 0); p(20, 0); p(30, 0); p(70, 1);
      for (const [x, y] of ring) { p(0, 'VERTEX'); p(8, layer); p(10, f(x + dx)); p(20, f(y)); p(30, 0); }
      p(0, 'SEQEND'); p(8, layer);
    };
    for (const s of sheets) {
      const dx = s.offsetX || 0;
      if (opts.outline !== false) poly([[0, 0], [s.W, 0], [s.W, s.H], [0, s.H]], 'NEST_SHEET', dx);
      for (const r of s.rings) poly(r, 'NEST_CUT', dx);
    }
    p(0, 'ENDSEC'); p(0, 'EOF');
    return L.join('\n') + '\n';
  }

  /** SVG in mm, y flipped so it looks like the DXF. parts: [{rings, color}] */
  function toSVG(sheet, parts, opts) {
    opts = opts || {};
    const W = sheet.W, H = sheet.H;
    const d = (rings) => rings.map(r => 'M' + r.map(([x, y]) => f(x) + ' ' + f(H - y)).join('L') + 'Z').join('');
    let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${f(W)}mm" height="${f(H)}mm" viewBox="0 0 ${f(W)} ${f(H)}">\n`;
    if (opts.title) s += `<title>${String(opts.title).replace(/[<&>]/g, '')}</title>\n`;
    s += `<rect x="0" y="0" width="${f(W)}" height="${f(H)}" fill="${opts.sheetFill || 'none'}" stroke="#94a3b8" stroke-width="1"/>\n`;
    s += `<g id="NEST_CUT" fill-rule="evenodd" stroke="#111827" stroke-width="0.5">\n`;
    for (const p of parts) s += `<path d="${d(p.rings)}" fill="${p.color || 'none'}"/>\n`;
    s += '</g>\n</svg>\n';
    return s;
  }

  const api = { toDXF, toSVG };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.NestExport = api;
})(typeof self !== 'undefined' ? self : this);
