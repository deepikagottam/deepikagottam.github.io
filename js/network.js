// Hero background: a sparse layered neural network with signals ("data streams")
// travelling along its edges. Nodes near the pointer light up. Pauses off-screen,
// on hidden tabs, and renders a single still frame for reduced-motion users.

export function initNetwork(canvas, { reducedMotion }) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const ACCENT = [124, 140, 255];
  const CYAN = [94, 230, 255];
  let w = 0, h = 0, dpr = 1;
  let nodes = [], edges = [], pulses = [];
  let pointer = { x: -9999, y: -9999 };
  let running = false, raf = 0, last = 0;

  function build() {
    const rect = canvas.getBoundingClientRect();
    w = rect.width; h = rect.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const mobile = w < 760;
    const layers = mobile ? 5 : 8;
    const perLayer = mobile ? [3, 5, 6, 5, 3] : [4, 6, 8, 9, 9, 8, 6, 4];
    nodes = []; edges = [];
    const x0 = mobile ? w * 0.06 : w * 0.18;
    const x1 = w * 0.97;
    const layerNodes = [];
    for (let l = 0; l < layers; l++) {
      const count = perLayer[l];
      const x = x0 + ((x1 - x0) * l) / (layers - 1);
      const span = h * (mobile ? 0.62 : 0.72);
      const top = (h - span) / 2 + h * 0.02;
      const col = [];
      for (let i = 0; i < count; i++) {
        const y = top + (span * (i + 0.5)) / count + (Math.random() - 0.5) * 18;
        const n = { x: x + (Math.random() - 0.5) * 26, y, r: 1.4 + Math.random() * 1.2, phase: Math.random() * Math.PI * 2, glow: 0, layer: l };
        nodes.push(n); col.push(n);
      }
      layerNodes.push(col);
    }
    for (let l = 0; l < layers - 1; l++) {
      for (const a of layerNodes[l]) {
        for (const b of layerNodes[l + 1]) {
          if (Math.random() < 0.42) edges.push({ a, b, w: Math.random() });
        }
      }
    }
    pulses = [];
  }

  // Fade the network out toward the left so the headline stays readable.
  const fade = (x) => {
    const t = Math.min(1, Math.max(0, (x / w - 0.12) / 0.5));
    return w < 760 ? 0.55 : 0.15 + 0.85 * t;
  };

  function spawnPulse() {
    // Start in the first layer and hop forward along edges.
    const starts = edges.filter((e) => e.a.layer === 0);
    const e = starts[(Math.random() * starts.length) | 0];
    if (e) pulses.push({ e, t: 0, speed: 0.5 + Math.random() * 0.5, color: Math.random() < 0.3 ? CYAN : ACCENT });
  }

  function draw(dt) {
    ctx.clearRect(0, 0, w, h);

    // proximity glow
    for (const n of nodes) {
      const d = Math.hypot(n.x - pointer.x, n.y - pointer.y);
      const target = d < 160 ? 1 - d / 160 : 0;
      n.glow += (target - n.glow) * Math.min(1, dt * 6);
    }

    // edges
    ctx.lineWidth = 1;
    for (const e of edges) {
      const f = fade((e.a.x + e.b.x) / 2);
      const g = Math.max(e.a.glow, e.b.glow);
      const alpha = (0.05 + e.w * 0.07 + g * 0.35) * f;
      ctx.strokeStyle = `rgba(${ACCENT[0]},${ACCENT[1]},${ACCENT[2]},${alpha})`;
      ctx.beginPath(); ctx.moveTo(e.a.x, e.a.y); ctx.lineTo(e.b.x, e.b.y); ctx.stroke();
    }

    // pulses travelling along edges
    for (let i = pulses.length - 1; i >= 0; i--) {
      const p = pulses[i];
      p.t += dt * p.speed;
      if (p.t >= 1) {
        p.e.b.glow = Math.max(p.e.b.glow, 0.6);
        const next = edges.filter((e) => e.a === p.e.b);
        if (next.length && Math.random() < 0.85) { p.e = next[(Math.random() * next.length) | 0]; p.t = 0; }
        else { pulses.splice(i, 1); continue; }
      }
      const x = p.e.a.x + (p.e.b.x - p.e.a.x) * p.t;
      const y = p.e.a.y + (p.e.b.y - p.e.a.y) * p.t;
      const f = fade(x);
      const tx = p.e.a.x + (p.e.b.x - p.e.a.x) * Math.max(0, p.t - 0.18);
      const ty = p.e.a.y + (p.e.b.y - p.e.a.y) * Math.max(0, p.t - 0.18);
      const grad = ctx.createLinearGradient(tx, ty, x, y);
      grad.addColorStop(0, `rgba(${p.color.join(',')},0)`);
      grad.addColorStop(1, `rgba(${p.color.join(',')},${0.75 * f})`);
      ctx.strokeStyle = grad; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(x, y); ctx.stroke();
      ctx.fillStyle = `rgba(${p.color.join(',')},${0.95 * f})`;
      ctx.beginPath(); ctx.arc(x, y, 1.6, 0, Math.PI * 2); ctx.fill();
    }

    // nodes
    const now = performance.now() / 1000;
    for (const n of nodes) {
      const f = fade(n.x);
      const breathe = 0.5 + 0.5 * Math.sin(now * 0.8 + n.phase);
      const a = (0.25 + breathe * 0.2 + n.glow * 0.6) * f;
      if (n.glow > 0.05) {
        ctx.fillStyle = `rgba(${CYAN.join(',')},${n.glow * 0.12 * f})`;
        ctx.beginPath(); ctx.arc(n.x, n.y, 10 * n.glow + 4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = `rgba(${n.glow > 0.3 ? CYAN.join(',') : '200,206,255'},${a})`;
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r + n.glow * 1.4, 0, Math.PI * 2); ctx.fill();
      n.glow *= 0.995;
    }
  }

  let spawnClock = 0;
  function frame(ts) {
    const dt = Math.min(0.05, (ts - last) / 1000 || 0.016);
    last = ts;
    spawnClock += dt;
    if (spawnClock > 0.45 && pulses.length < 14) { spawnClock = 0; spawnPulse(); }
    draw(dt);
    if (running) raf = requestAnimationFrame(frame);
  }

  function start() { if (running || reducedMotion) return; running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
  function stop() { running = false; cancelAnimationFrame(raf); }

  build();
  if (reducedMotion) { draw(0.016); }

  const hero = canvas.parentElement;
  hero.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    pointer = { x: e.clientX - r.left, y: e.clientY - r.top };
    if (reducedMotion) draw(1);
  }, { passive: true });
  hero.addEventListener('pointerleave', () => { pointer = { x: -9999, y: -9999 }; if (reducedMotion) draw(1); });

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { build(); if (reducedMotion) draw(0.016); }, 150);
  });

  const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()), { threshold: 0.01 });
  io.observe(canvas);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
}
