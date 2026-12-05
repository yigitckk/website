/* yigitc.tech — product-page helpers for the static tools (docs/BRAND_STANDARD.md §7). No dependencies.
 *  - <figure class="fig" data-inline-svg> with an <img src="x.svg">: replaced by the inline SVG so its colours follow the theme
 *    (the <img> stays as the no-JS fallback).
 *  - <button data-click="idA idB" data-scroll="id">: clicks the tool's own buttons in order (e.g. load the sample, run),
 *    then scrolls to the result. */
(function () {
  'use strict';
  document.querySelectorAll('figure[data-inline-svg] img[src$=".svg"]').forEach(function (img) {
    fetch(img.getAttribute('src')).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) {
      if (t.indexOf('<svg') !== 0) return;
      var box = document.createElement('div');
      box.innerHTML = t;
      var svg = box.firstElementChild;
      svg.removeAttribute('width'); svg.removeAttribute('height');
      img.replaceWith(svg);
    }).catch(function () { /* keep the <img> */ });
  });
  document.querySelectorAll('[data-click]').forEach(function (b) {
    b.addEventListener('click', function () {
      b.getAttribute('data-click').split(/\s+/).forEach(function (id) { var el = document.getElementById(id); if (el && !el.disabled) el.click(); });
      var to = document.getElementById(b.getAttribute('data-scroll') || '');
      if (!to) return;
      var go = function () { to.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); };
      if (!to.classList.contains('hidden')) return go();
      // result card still hidden: scroll once the run has shown it (give up after 30 s)
      var mo = new MutationObserver(function () { if (!to.classList.contains('hidden')) { mo.disconnect(); go(); } });
      mo.observe(to, { attributes: true, attributeFilter: ['class'] });
      setTimeout(function () { mo.disconnect(); }, 30000);
    });
  });
})();
