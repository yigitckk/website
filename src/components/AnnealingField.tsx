// src/components/AnnealingField.tsx — the footer's ambient dot field.
//
// A slowly drifting cost landscape drawn as dithered contour lines (blue = data), with a few simulated-annealing
// walkers (amber) searching it for low ground and leaving a short trail. Moving the pointer over the field drops a
// new basin that the walkers can find. It is the one piece of ambient motion on the site (docs/BRAND_STANDARD.md §10):
// decorative (aria-hidden), runs only while visible, ~30 fps, and renders a single still frame when the visitor
// prefers reduced motion.
import React, { useEffect, useRef } from 'react';
import { Box, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';

type Basin = { x: number; y: number; s: number; a: number; vx: number; vy: number; life?: number };
type Walker = { x: number; y: number; T: number; trail: { x: number; y: number }[]; age: number };

const CELL = 6; // dot pitch in CSS px
const DOT = 1.8; // dot size in CSS px
// 4×4 Bayer matrix, normalised to (0,1)
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

// Seeded PRNG (mulberry32) so the first frame is the same on every load.
const rng = (seed: number) => () => {
  let t = (seed += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const AnnealingField: React.FC<{ height?: number }> = ({ height = 230 }) => {
  const theme = useTheme();
  const dark = theme.palette.mode === 'dark';
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!wrap || !canvas || !ctx) return undefined;

    const reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    // Contour shades, faint → strong; walkers use the accent.
    const blues = dark ? ['#1d3550', '#27507a', '#3570a6', '#4f93cc', '#7cc4f0', '#b5e0f7'] : ['#d3e0ee', '#a9c3e0', '#7aa3d0', '#4a80bf', '#1f64b0', '#0b4f99'];
    const amber = dark ? '#f5a524' : '#a8520a';
    const amberFaint = dark ? 'rgba(245,165,36,0.45)' : 'rgba(168,82,10,0.45)';

    const rand = rng(20261211);
    let W = 0;
    let H = 0;
    let dpr = 1;
    let cols = 0;
    let rows = 0;
    let basins: Basin[] = [];
    let walkers: Walker[] = [];
    let raf = 0;
    let visible = false;
    let last = 0;
    let acc = 0;
    let t = 0;

    const gauss = () => {
      const u = Math.max(1e-9, rand());
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
    };

    // The cost surface: a few drifting Gaussian basins on a gentle wave. Lower = better.
    const wave = (x: number, y: number) => 0.18 * Math.sin(x * 0.011 + t * 0.21) * Math.cos(y * 0.027 - t * 0.13) + 0.08 * Math.sin(x * 0.031 - t * 0.37);
    const basinSum = (x: number, y: number) => {
      let b = 0;
      for (const k of basins) {
        const dx = x - k.x;
        const dy = (y - k.y) * 1.4;
        const d2 = dx * dx + dy * dy;
        if (d2 < 9 * k.s * k.s) b += k.a * Math.exp(-d2 / (2 * k.s * k.s));
      }
      return b;
    };
    const f = (x: number, y: number) => wave(x, y) - basinSum(x, y);

    const spawnWalker = (): Walker => ({ x: rand() * W, y: H * (0.35 + rand() * 0.6), T: 0.25, trail: [], age: 0 });

    const setup = () => {
      const r = wrap.getBoundingClientRect();
      W = Math.max(320, Math.round(r.width));
      H = Math.round(r.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      cols = Math.ceil(W / CELL);
      rows = Math.ceil(H / CELL);
      const n = Math.max(6, Math.min(14, Math.round(W / 110)));
      basins = Array.from({ length: n }, () => ({
        x: rand() * W,
        y: H * (0.35 + rand() * 0.55),
        s: 22 + rand() * 30,
        a: 0.7 + rand() * 0.5,
        vx: (rand() - 0.5) * 6,
        vy: (rand() - 0.5) * 2,
      }));
      walkers = Array.from({ length: Math.max(3, Math.min(6, Math.round(W / 320))) }, spawnWalker);
    };

    const step = (dt: number) => {
      t += dt;
      for (const b of basins) {
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (b.x < -b.s) b.x = W + b.s;
        if (b.x > W + b.s) b.x = -b.s;
        if (b.y < H * 0.3 || b.y > H * 0.95) b.vy = -b.vy;
        if (b.life !== undefined) {
          b.life -= dt;
          b.a = Math.max(0, 1.1 * Math.min(1, b.life / 2));
        }
      }
      basins = basins.filter((b) => b.life === undefined || b.life > 0);
      // Simulated annealing: propose a nearby point, always accept downhill, sometimes uphill (Metropolis), cool down.
      for (let i = 0; i < walkers.length; i++) {
        const w = walkers[i];
        const cur = f(w.x, w.y);
        for (let k = 0; k < 3; k++) {
          const nx = w.x + gauss() * 14;
          const ny = Math.min(H - 4, Math.max(H * 0.25, w.y + gauss() * 8));
          const d = f(nx, ny) - cur;
          if (d < 0 || rand() < Math.exp(-d / Math.max(0.005, w.T))) {
            w.x = nx;
            w.y = ny;
            break;
          }
        }
        w.T *= 0.985;
        w.age += dt;
        w.trail.push({ x: w.x, y: w.y });
        if (w.trail.length > 60) w.trail.shift();
        if (w.age > 14 + rand() * 6 || w.x < -20 || w.x > W + 20) walkers[i] = spawnWalker();
      }
    };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const buckets: number[][] = blues.map(() => []);
      const levels = 5;
      const sat = (z: number) => Math.min(1, Math.max(0, z));
      for (let j = 0; j < rows; j++) {
        const y = j * CELL + CELL / 2;
        const fade = Math.pow(sat((y - H * 0.04) / (H * 0.5)), 1.1); // transparent at the top
        if (fade <= 0) continue;
        for (let i = 0; i < cols; i++) {
          const x = i * CELL + CELL / 2;
          const B = basinSum(x, y);
          const v = wave(x, y) - B;
          const band = v * levels;
          const contour = 1 - sat(Math.abs(band - Math.round(band)) * 3); // 1 on an iso-line
          // Floor: a low ridge line along the bottom edge.
          const h = 16 + 9 * Math.sin(x * 0.013 + t * 0.3) + 5 * Math.sin(x * 0.037 - t * 0.5);
          const ground = 0.55 * Math.exp(-Math.max(0, H - y - h) / 14);
          const I = (0.8 * Math.pow(sat(B / 1.2), 2) + 0.6 * contour * sat(B * 1.6) + ground) * fade;
          if (I <= BAYER[(j & 3) * 4 + (i & 3)] * 0.9) continue;
          const b = Math.min(blues.length - 1, Math.floor(Math.pow(Math.min(1, I), 0.8) * blues.length));
          buckets[b].push(x, y);
        }
      }
      buckets.forEach((pts, b) => {
        if (!pts.length) return;
        ctx.fillStyle = blues[b];
        ctx.beginPath();
        for (let k = 0; k < pts.length; k += 2) ctx.rect(pts[k] - DOT / 2, pts[k + 1] - DOT / 2, DOT, DOT);
        ctx.fill();
      });
      // Walkers: trail snapped to the dot grid, head as a 2×2 dot block.
      for (const w of walkers) {
        ctx.fillStyle = amberFaint;
        ctx.beginPath();
        for (let k = 0; k < w.trail.length; k += 1) {
          const p = w.trail[k];
          const gx = Math.floor(p.x / CELL) * CELL + CELL / 2;
          const gy = Math.floor(p.y / CELL) * CELL + CELL / 2;
          ctx.rect(gx - DOT / 2, gy - DOT / 2, DOT, DOT);
        }
        ctx.fill();
        const gx = Math.floor(w.x / CELL) * CELL + CELL / 2;
        const gy = Math.floor(w.y / CELL) * CELL + CELL / 2;
        ctx.fillStyle = amber;
        ctx.beginPath();
        for (const [ox, oy] of [[0, 0], [CELL, 0], [0, CELL], [CELL, CELL]]) ctx.rect(gx + ox - CELL / 2 - DOT / 2, gy + oy - CELL / 2 - DOT / 2, DOT + 0.6, DOT + 0.6);
        ctx.fill();
      }
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(0.1, (now - (last || now)) / 1000);
      last = now;
      acc += dt;
      if (acc >= 1 / 30) {
        step(acc);
        draw();
        acc = 0;
      }
      if (visible && !(reduce && reduce.matches) && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (!raf && visible && !(reduce && reduce.matches)) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    };

    setup();
    // Settle the landscape a little so the still frame (reduced motion) already shows trails.
    for (let k = 0; k < 40; k++) step(1 / 30);
    draw();

    const io = new IntersectionObserver((e) => {
      visible = e[0]?.isIntersecting ?? false;
      start();
    });
    io.observe(wrap);
    const ro = new ResizeObserver(() => {
      const r = wrap.getBoundingClientRect();
      if (Math.round(r.width) !== W) {
        setup();
        draw();
      }
    });
    ro.observe(wrap);
    const onVis = () => start();
    document.addEventListener('visibilitychange', onVis);
    let lastDrop = 0;
    const onMove = (e: PointerEvent) => {
      if (reduce && reduce.matches) return;
      const now = performance.now();
      if (now - lastDrop < 400) return;
      lastDrop = now;
      const r = canvas.getBoundingClientRect();
      basins.push({ x: e.clientX - r.left, y: Math.max(H * 0.3, e.clientY - r.top), s: 34, a: 1.1, vx: 0, vy: 0, life: 4 });
      if (basins.length > 24) basins.splice(0, basins.length - 24);
      start();
    };
    wrap.addEventListener('pointermove', onMove);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      wrap.removeEventListener('pointermove', onMove);
    };
  }, [dark]);

  return (
    <Box ref={wrapRef} aria-hidden="true" sx={{ position: 'relative', width: '100%', height, overflow: 'hidden', mt: 2 }}>
      <canvas ref={canvasRef} style={{ display: 'block', position: 'absolute', inset: 0 }} />
      <Typography
        component="span"
        sx={{
          position: 'absolute',
          right: { xs: 12, sm: 20 },
          top: 6,
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
          fontSize: '0.68rem',
          color: theme.palette.text.secondary,
          opacity: 0.8,
          pointerEvents: 'none',
          display: { xs: 'none', sm: 'block' },
        }}
      >
        simulated annealing on a drifting cost surface · move the cursor to drop a basin
      </Typography>
    </Box>
  );
};

export default AnnealingField;
