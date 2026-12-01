/* Core features · Auto Split tile: Meshy's official Auto Split dinosaur, cut into its parts.
   Each part follows the path it takes in the official 12-frame clip, but moves at full frame
   rate (no frame flipping), with a slight stagger and a gentle float while apart.
   Parts + paths come from assets/print/official/dino/parts.json. Runs only while on screen. */
(() => {
  const host = document.querySelector('.dino');
  if (!host) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DIR = 'assets/print/official/dino/';
  const ORDER = ['tail', 'pelvis', 'legs', 'ribs', 'purple', 'teeth', 'head'];   // back → front
  const DELAY = { head: 0, teeth: .04, tail: .06, pelvis: .08, ribs: .1, legs: .12, purple: .14 };

  // Catmull-Rom through the 12 tracked positions
  const cr = (p0, p1, p2, p3, t) => .5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
  const at = (path, u) => {
    const n = path.length - 1; u = Math.max(0, Math.min(n, u));
    const i = Math.min(n - 1, Math.floor(u)), t = u - i, g = k => path[Math.max(0, Math.min(n, k))];
    return [0, 1].map(c => cr(g(i - 1)[c], g(i)[c], g(i + 1)[c], g(i + 2)[c], t));
  };
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  // 0–1.2s together · 1.2–3.8s apart · 3.8–6s hold · 6–8.4s back · 8.4–9.4s hold
  const HOLD0 = 1200, OUT = 2600, HOLD1 = 2200, BACK = 2400, HOLD2 = 1000, CYCLE = HOLD0 + OUT + HOLD1 + BACK + HOLD2;
  const amount = (ms, d) => {
    const t = ms % CYCLE, o = d * OUT, b = d * BACK * .6;
    if (t < HOLD0 + o) return 0;
    if (t < HOLD0 + OUT) return ease((t - HOLD0 - o) / (OUT - o));
    if (t < HOLD0 + OUT + HOLD1 + b) return 1;
    if (t < HOLD0 + OUT + HOLD1 + BACK) return 1 - ease((t - HOLD0 - OUT - HOLD1 - b) / (BACK - b));
    return 0;
  };

  let parts = [], W = 0, H = 0, on = false, t0 = 0;
  const size = () => { W = host.clientWidth; H = host.clientHeight; };
  new ResizeObserver(size).observe(host);

  fetch(DIR + 'parts.json').then(r => r.json()).then(j => {
    host.style.setProperty('--dino-ar', 1 / j.aspect);
    j.parts.sort((a, b) => ORDER.indexOf(a.n) - ORDER.indexOf(b.n)).forEach((p, i) => {
      const img = new Image(); img.src = DIR + p.f; img.alt = ''; img.decoding = 'async';
      img.style.cssText = `left:${p.x * 100}%;top:${p.y * 100}%;width:${p.w * 100}%;height:${p.h * 100}%`;
      host.append(img);
      parts.push({ img, path: p.path, d: (DELAY[p.n] || 0) + i * .008, ph: i * 1.7 });
    });
    size(); render(reduce ? 1 : 0, 0);
    if (on && !reduce) requestAnimationFrame(loop);
  });

  function render(a, now) {
    for (const p of parts) {
      const k = reduce ? a : amount(now - t0, p.d);
      const [x, y] = at(p.path, k * 11);
      const fl = Math.sin(now / 900 + p.ph) * 2.2 * k;                 // gentle float while apart
      p.img.style.transform = `translate3d(${(x * W).toFixed(2)}px,${(y * H + fl).toFixed(2)}px,0)`;
    }
  }
  function loop(now) { if (!on) return; render(0, now); requestAnimationFrame(loop); }
  new IntersectionObserver(([e]) => {
    const was = on; on = e.isIntersecting;
    if (on && !was && !reduce) { if (!t0) t0 = performance.now(); requestAnimationFrame(loop); }
  }, { threshold: .1 }).observe(host);
})();
