/* Web Worker: runs the cut-list engine off the UI thread. MIT, yigitc.tech. */
importScripts('engine.js');
self.onmessage = (e) => {
  const { inst, opt } = e.data;
  let last = 0;
  try {
    const res = self.CutEngine.solveAll(inst, {
      ...opt,
      onProgress: (stage, done, total) => {
        const now = Date.now();
        if (now - last > 100) { last = now; self.postMessage({ type: 'progress', stage, done, total }); }
      },
    });
    delete res.inst;
    for (const k of Object.keys(res.methods)) delete res.methods[k].bars;
    self.postMessage({ type: 'done', res });
  } catch (err) {
    self.postMessage({ type: 'error', message: String((err && err.message) || err) });
  }
};
