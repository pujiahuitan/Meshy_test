/* Site-wide live contour background.
   Lines are iso-contours (marching squares) of a soft "terrain" built from two merged
   ellipses — the empty hole the lines wrap around, like the KV.
   - In the hero the hole is pinned to the chair (seat + wireframe backrest) in the
     print image, so the lines hug the product; as the hero scrolls away the hole
     hands off to a slow drift that reshapes the background section by section.
   - Lines are evenly spaced (~15px) and fade out with distance from the hole.
   - The pointer bows nearby lines and tints them lime; reduced motion renders statically. */
(() => {
  const cv = document.createElement('canvas');
  cv.id = 'contours'; cv.setAttribute('aria-hidden', 'true');
  document.body.prepend(cv);
  const ctx = cv.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const CELL = 8;            // grid resolution (CSS px)
  const GAP = 15;            // spacing between lines (CSS px)
  const LEVELS = 80;         // max lines outward from the hole
  const BANDS = 10;          // opacity steps from the hole outward
  let W, H, dpr, cols, rows, field;

  // two ellipses (seat, back): cx, cy, rx, ry in viewport px; eased toward targets
  const keys = ['ax', 'ay', 'arx', 'ary', 'bx', 'by', 'brx', 'bry', 'mw'];
  const st = { ax: 0, ay: 0, arx: 1, ary: 1, bx: 0, by: 0, brx: 1, bry: 1, mw: 0, mx: -1, my: -1, t: 0 };
  const tg = { ...st };
  const anchor = () => document.getElementById('heroImg');

  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 1.5);   // thin lines look the same; ~44% fewer pixels than 2x
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    cols = Math.ceil(W / CELL) + 1; rows = Math.ceil(H / CELL) + 1;
    field = new Float32Array(cols * rows);
  }

  function targets() {
    // drifting hole for the rest of the page
    const max = Math.max(1, document.documentElement.scrollHeight - H);
    const a = (scrollY / max) * Math.PI * 2.2;
    const dR = Math.min(W, H) * (0.34 + 0.05 * Math.sin(a * 1.3));
    const dx = W * (0.66 + 0.2 * Math.cos(a)), dy = H * (0.6 - 0.16 * Math.sin(a * 0.8));
    const drift = { ax: dx, ay: dy, arx: dR * 1.15, ary: dR * 0.8, bx: dx + dR * 0.35, by: dy - dR * 0.45, brx: dR * 0.6, bry: dR * 0.6 };

    // hole pinned to the chair inside the hero image
    const el = anchor(); let w = 0, pin = drift;
    if (el) {
      const r = el.getBoundingClientRect();
      if (r.width > 0) {
        w = Math.max(0, Math.min(1, r.bottom / (H * 0.9)));
        pin = {
          ax: r.left + r.width * 0.71, ay: r.top + r.height * 0.6, arx: r.width * 0.27, ary: r.height * 0.17,   // seat
          bx: r.left + r.width * 0.8, by: r.top + r.height * 0.34, brx: r.width * 0.15, bry: r.height * 0.17,  // wireframe back
        };
      }
    }
    for (const k of keys) if (k !== 'mw') tg[k] = drift[k] + (pin[k] - drift[k]) * w;
  }

  function computeField() {
    const { ax, ay, arx, ary, bx, by, brx, bry } = st;
    const ref = Math.min(arx, ary) * 0.9 + 8;           // distance scale (px)
    const wob = Math.sin(st.t * 0.4) * 0.04, wob2 = Math.cos(st.t * 0.31) * 0.04;
    const iax = 1 / (arx * (1 + wob)), iay = 1 / (ary * (1 - wob)), ibx = 1 / (brx * (1 + wob2)), iby = 1 / (bry * (1 - wob2));
    const mx = st.mx, my = st.my, mr2 = 1 / (190 * 190);
    let i = 0;
    for (let y = 0; y < rows; y++) {
      const py = y * CELL, ya = (py - ay) * iay, yb = (py - by) * iby, ym = py - my;
      for (let x = 0; x < cols; x++, i++) {
        const px = x * CELL, xa = (px - ax) * iax, xb = (px - bx) * ibx;
        let f = Math.exp(-(xa * xa + ya * ya)) + Math.exp(-(xb * xb + yb * yb));
        if (st.mw > 0.001) { const xm = px - mx; f *= 1 + st.mw * Math.exp(-(xm * xm + ym * ym) * mr2); }
        // sqrt(-ln f) ≈ distance in ellipse radii; × ref turns it into roughly px
        field[i] = Math.sqrt(-Math.log(Math.min(f, 0.9999) + 1e-12)) * ref;
      }
    }
    return ref;
  }

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const ref = computeField();
    const G0 = ref * 1.02;                                // first line just outside the hole

    let stroke = '#CFC7B4';
    if (st.mw > 0.01) {
      const g = ctx.createRadialGradient(st.mx, st.my, 0, st.mx, st.my, 240);
      g.addColorStop(0, 'rgba(168,212,58,1)');
      g.addColorStop(0.55, 'rgba(184,204,140,.9)');
      g.addColorStop(1, '#CFC7B4');
      stroke = g;
    }
    ctx.strokeStyle = stroke;

    const paths = Array.from({ length: BANDS }, () => new Path2D());
    const LAST = LEVELS - 1;
    for (let y = 0; y < rows - 1; y++) {
      const r0 = y * cols, r1 = r0 + cols, py = y * CELL;
      for (let x = 0; x < cols - 1; x++) {
        const a = field[r0 + x], b = field[r0 + x + 1], c = field[r1 + x + 1], d = field[r1 + x];
        const lo = Math.min(a, b, c, d), hi = Math.max(a, b, c, d);
        let k0 = Math.ceil((lo - G0) / GAP), k1 = Math.floor((hi - G0) / GAP);
        if (k1 < 0 || k0 > LAST) continue;
        if (k0 < 0) k0 = 0; if (k1 > LAST) k1 = LAST;
        const px = x * CELL;
        for (let k = k0; k <= k1; k++) {
          const lv = G0 + k * GAP;
          const idx = (a < lv) | ((b < lv) << 1) | ((c < lv) << 2) | ((d < lv) << 3);
          if (idx === 0 || idx === 15) continue;
          const p = paths[Math.min(BANDS - 1, Math.floor(k * BANDS / LEVELS * 2.2))];
          const tx = px + CELL * (lv - a) / (b - a), ry = py + CELL * (lv - b) / (c - b);
          const bxp = px + CELL * (lv - d) / (c - d), ly = py + CELL * (lv - a) / (d - a);
          const R = px + CELL, Bt = py + CELL;
          switch (idx) {
            case 1: case 14: p.moveTo(px, ly); p.lineTo(tx, py); break;
            case 2: case 13: p.moveTo(tx, py); p.lineTo(R, ry); break;
            case 3: case 12: p.moveTo(px, ly); p.lineTo(R, ry); break;
            case 4: case 11: p.moveTo(R, ry); p.lineTo(bxp, Bt); break;
            case 6: case 9: p.moveTo(tx, py); p.lineTo(bxp, Bt); break;
            case 7: case 8: p.moveTo(px, ly); p.lineTo(bxp, Bt); break;
            case 5: p.moveTo(px, ly); p.lineTo(tx, py); p.moveTo(R, ry); p.lineTo(bxp, Bt); break;
            case 10: p.moveTo(tx, py); p.lineTo(R, ry); p.moveTo(px, ly); p.lineTo(bxp, Bt); break;
          }
        }
      }
    }
    // strongest at the hole, fading to almost nothing far away
    paths.forEach((p, i) => {
      const t = i / (BANDS - 1);
      ctx.globalAlpha = 0.04 + 0.9 * Math.pow(1 - t, 1.7);
      ctx.lineWidth = i === 0 ? 1.25 : 1;
      ctx.stroke(p);
    });
    ctx.globalAlpha = 1;
  }

  /* ---------- loop ---------- */
  let last = performance.now(), running = false, idleAcc = 0, first = true;
  const ease = (k, dt) => 1 - Math.pow(1 - k, dt * 60);
  const isMoving = () => keys.some(k => Math.abs(tg[k] - st[k]) > (k === 'mw' ? 1e-3 : 0.25)) ||
    (tg.mx >= 0 && Math.abs(tg.mx - st.mx) + Math.abs(tg.my - st.my) > 0.3);
  // dark sections (opaque) cover the canvas — when one fills most of the screen, stop drawing entirely
  let covered = false;
  const plates = new Map();
  const coverObs = new IntersectionObserver(es => {
    es.forEach(e => plates.set(e.target, e.isIntersecting ? e.intersectionRect.height / innerHeight : 0));
    const was = covered; covered = [...plates.values()].some(v => v > 0.8);
    if (was && !covered) kick();
  }, { threshold: Array.from({ length: 21 }, (_, i) => i / 20) });
  document.querySelectorAll('.sec--plate').forEach(el => coverObs.observe(el));

  function tick(now) {
    if (covered) { running = false; return; }
    if (!reduce && !first && !isMoving()) {      // idle breathing only: ~30fps
      idleAcc += now - last; last = now;
      if (idleAcc < 33) { requestAnimationFrame(tick); return; }
      idleAcc = 0;
    }
    const dt = Math.min(0.05, Math.max(0.016, (now - (tick.prev || now - 16)) / 1000)); tick.prev = now; last = now;
    targets();
    const e = ease(0.12, dt), em = ease(0.14, dt);
    let moving = false;
    for (const k of keys) {
      const d = tg[k] - st[k];
      if (Math.abs(d) > 1e-4) { st[k] += d * (k === 'mw' ? em : e); moving = true; }
    }
    if (tg.mx >= 0) {
      if (st.mx < 0) { st.mx = tg.mx; st.my = tg.my; }
      const dx = tg.mx - st.mx, dy = tg.my - st.my;
      if (Math.abs(dx) + Math.abs(dy) > 0.3) { st.mx += dx * em; st.my += dy * em; moving = true; }
    }
    st.t += dt;
    draw(); first = false;
    if (moving || !reduce) requestAnimationFrame(tick); else running = false;
  }
  function kick() { if (!running && !covered) { running = true; last = performance.now(); requestAnimationFrame(tick); } }

  addEventListener('resize', () => { resize(); kick(); });
  addEventListener('scroll', kick, { passive: true });
  if (!reduce && matchMedia('(pointer:fine)').matches) {
    addEventListener('pointermove', e => { tg.mx = e.clientX; tg.my = e.clientY; tg.mw = 0.9; kick(); }, { passive: true });
    document.addEventListener('pointerleave', () => { tg.mw = 0; kick(); });
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
  // the hero image box can change size once it loads
  addEventListener('load', () => { targets(); for (const k of keys) if (k !== 'mw') st[k] = tg[k]; kick(); });

  resize(); targets();
  for (const k of keys) if (k !== 'mw') st[k] = tg[k];
  kick();
})();
