/* Web Worker: runs the nesting off the UI thread. MIT, yigitc.tech. */
importScripts('nest.js');
self.onmessage = (e) => {
  const { parts, opt } = e.data;
  let last = 0;
  try {
    const res = self.Nest.nestBest(parts, {
      ...opt,
      onProgress: (done, total, order) => {
        const now = Date.now();
        if (now - last > 80 || done === total) { last = now; self.postMessage({ type: 'progress', done, total, order }); }
      },
    });
    self.postMessage({ type: 'done', res });
  } catch (err) {
    self.postMessage({ type: 'error', message: String(err && err.message || err) });
  }
};
