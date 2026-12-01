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
  let W, H, dpr, cols, rows, field, coverW = 1, sideE = 0;   // coverW: 1 on the cover, 0 below it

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

  /* Scroll behaviour below the cover. Preview options with ?bg=drift|follow|zoom|flow|side
     (a small switcher appears when ?bg is in the URL). */
  const MODES = { drift: '现在 · 漂移', follow: 'A · 跟着内容走', zoom: 'B · 放大推远', flow: 'C · 等高线外流', side: 'D · 退到右边' };
  let mode = new URLSearchParams(location.search).get('bg');
  const preview = mode !== null;
  if (!MODES[mode]) mode = 'side';

  function targets() {
    const max = Math.max(1, document.documentElement.scrollHeight - H);
    const a = (scrollY / max) * Math.PI * 2.2;
    let dR = Math.min(W, H) * (0.34 + 0.05 * Math.sin(a * 1.3));
    let dx = W * (0.66 + 0.2 * Math.cos(a)), dy = H * (0.6 - 0.16 * Math.sin(a * 0.8));
    if (mode === 'side') {
      // first the rings still fill the screen (centre where the chair was), then over the next
      // few screens the hill eases off to the right edge and stays there, sliding gently up/down
      const p = Math.max(0, Math.min(1, (scrollY - H * 0.6) / (H * 2.6))), e = p * p * (3 - 2 * p);
      dR = Math.min(W, H) * (0.36 - 0.12 * e);         // gets smaller as it goes
      dx = W * (0.66 + 0.3 * e); sideE = e;
      dy = H * (0.55 + 0.14 * Math.sin(a * 0.9) * e);
    }
    // the same chair outline as on the cover (seat + backrest), just moved and resized —
    // so further down the page the lines still wrap the printed chair's silhouette, not a circle
    const chair = (L, T, w, h) => ({
      ax: L + w * 0.71, ay: T + h * 0.6, arx: w * 0.27, ary: h * 0.17,   // seat
      bx: L + w * 0.8, by: T + h * 0.34, brx: w * 0.15, bry: h * 0.17,   // wireframe back
    });
    const el = anchor(); let w = 0, pin = null, aspect = 0.75;
    if (el) {
      const r = el.getBoundingClientRect();
      if (r.width > 0) {
        aspect = r.height / r.width;
        w = Math.max(0, Math.min(1, r.bottom / (H * 0.9)));
        pin = chair(r.left, r.top, r.width, r.height);
      }
    }
    const bw = dR * 2.3, bh = bw * aspect;                   // virtual image box; chair centre ≈ (0.75w, 0.48h)
    let drift = chair(dx - bw * 0.75, dy - bh * 0.48, bw, bh);
    if (el && pin && (mode === 'zoom' || mode === 'flow')) {
      // keep the chair where it sits on the cover (fixed in the viewport instead of scrolling away)
      const r = el.getBoundingClientRect(), top0 = r.top + scrollY;
      let s = 1;
      if (mode === 'zoom') s = 1 + 1.6 * Math.min(1, scrollY / H) + 0.25 * Math.sin(a * 0.7) * Math.min(1, scrollY / H);
      const cx = r.left + r.width * 0.75, cy = top0 + r.height * 0.48;
      const zw = r.width * s, zh = r.height * s;
      drift = chair(cx - zw * 0.75, cy - zh * 0.48, zw, zh);
      pin = drift;                          // starts on the cover itself
    }
    if (mode === 'follow') {
      // the hole belongs to the content: it sits beside the section on screen and scrolls with it,
      // alternating right / left from one section to the next
      const secs = [...document.querySelectorAll('main > section')];
      let i = secs.findIndex(s => { const b = s.getBoundingClientRect(); return b.top <= H * 0.5 && b.bottom > H * 0.5; });
      if (i > 0) {
        const b = secs[i].getBoundingClientRect(), R = Math.min(W, H) * 0.3, fw = R * 2.3, fh = fw * aspect;
        const fx = i % 2 ? W * 0.8 : W * 0.2, fy = Math.max(b.top + H * 0.45, Math.min(b.bottom - H * 0.45, H * 0.5));
        drift = chair(fx - fw * 0.75, fy - fh * 0.48, fw, fh);
      }
    }
    if (mode === 'side') {           // below the cover: one simple shape, not the two-lobed chair
      const cx = (drift.ax + drift.bx) / 2, cy = (drift.ay + drift.by) / 2, rx = drift.arx * 1.05, ry = (drift.ary + drift.bry) * 0.85;
      drift = { ax: cx, ay: cy, arx: rx, ary: ry, bx: cx, by: cy, brx: rx, bry: ry };
    }
    if (!pin) pin = drift;
    for (const k of keys) if (k !== 'mw') tg[k] = drift[k] + (pin[k] - drift[k]) * w;
    coverW = w;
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
        const ga = Math.exp(-(xa * xa + ya * ya)), gb = Math.exp(-(xb * xb + yb * yb));
        // cover: plain sum (the merged hole around the chair). Below it: soft union (never above 1),
        // so the centre has no flat top and the innermost rings stay smooth instead of lumpy
        let f = ga + gb - ga * gb * (1 - coverW);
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
    let G0 = GAP * 1.3 + (ref * 1.02 - GAP * 1.3) * coverW;
    if (mode === 'side') G0 = ref * (1.02 * coverW + (1 - coverW) * (0.9 - 0.5 * sideE));   // an empty centre (no little rings) that shrinks as you scroll   // on the cover: lines start outside the hole; below it: they keep closing in to the centre
    // flow: scrolling pushes the rings outward; a new ring fades in at the centre as the outer ones move away
    const off = mode === 'flow' ? ((scrollY * 0.22) / GAP) % 1 : 0;
    G0 += off * GAP;
    const emerge = new Path2D();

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
    const INNER = 2, inner = new Path2D();   // the innermost rings: kept on the cover, faded out below it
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
          const p = off && k === 0 ? emerge : k < INNER && coverW > .5 ? inner : paths[Math.min(BANDS - 1, Math.floor(k * BANDS / LEVELS * 2.2))];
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
    if (coverW > 0.01) { ctx.globalAlpha = 0.94 * coverW; ctx.lineWidth = 1.25; ctx.stroke(inner); }
    if (off) { ctx.globalAlpha = 0.94 * Math.min(1, off * 2.5); ctx.lineWidth = 1.25; ctx.stroke(emerge); }
    ctx.globalAlpha = 1;
  }

  // preview switcher (only with ?bg in the URL)
  if (preview) {
    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;left:16px;bottom:16px;z-index:9999;display:flex;gap:4px;padding:5px;border-radius:999px;background:rgba(44,53,34,.94);box-shadow:0 10px 30px -8px rgba(0,0,0,.4);font:500 13px/1 system-ui,sans-serif';
    for (const [k, label] of Object.entries(MODES)) {
      const b = document.createElement('button'); b.textContent = label; b.dataset.m = k;
      b.style.cssText = 'border:0;cursor:pointer;padding:9px 14px;border-radius:999px;font:inherit;white-space:nowrap';
      b.onclick = () => { mode = k; history.replaceState(null, '', '?bg=' + k + location.hash); paint(); kick(); };
      box.append(b);
    }
    const paint = () => box.querySelectorAll('button').forEach(b => { const on = b.dataset.m === mode; b.style.background = on ? '#CDF069' : 'transparent'; b.style.color = on ? '#2C3522' : 'rgba(255,255,255,.7)'; });
    paint(); document.body.append(box);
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
