/* Site-wide live contour background.
   The KV's look: an empty area with a notched edge; lines flow along its outline, their gaps widening
   and their colour fading with distance, and they sway gently (floating). On the cover the empty area
   sits behind the printer; as you scroll it moves and changes shape (SHAPES, blended by scroll position).
   The pointer is a flashlight: lines near it turn darker, greener and a little thicker.
   The shape is a distance field: a few ellipses merged with a smooth minimum, so the inside stays empty
   and the lines (marching squares) keep an even gap. Reduced motion renders one static frame. */
(() => {
  const cv = document.createElement('canvas');
  cv.id = 'contours'; cv.setAttribute('aria-hidden', 'true');
  document.body.prepend(cv);
  const ctx = cv.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const CELL = 8;            // grid resolution (CSS px)
  const GAP = 15;            // spacing of the first lines along the shape (CSS px)
  const GROW = 0.018;        // below the cover: each further line's gap grows by this much, so gaps widen toward the left
  let coverW = 1;            // 1 while the cover is on screen, 0 once it has scrolled away
  const LEVELS = 80;         // max lines outward from the shape
  const BANDS = 10;          // opacity steps from the shape outward
  let W, H, dpr, cols, rows, field, t = 0, ref = 40;
  // design box (3:2), fitted to the viewport and anchored right, so the empty area sits behind the printer
  let bx = 0, by = 0, bw = 1, bh = 1;
  // shape: [cx, cy, rx, ry] in the design box (0..1); the last one (a small lump off the corner) is kept separate
  // The empty shape changes as you scroll: one layout per stretch of the page, blended smoothly between them.
  // Each layout: five lumps [cx, cy, rx, ry] in the design box (0..1).
  const SHAPES = [
    [[.88, .62, .19, .34], [.66, .62, .07, .18], [.82, .08, .08, .22], [.98, .12, .1, .3], [.76, .98, .09, .09]],   // cover: behind the printer
    [[.9, .3, .14, .26], [.76, .42, .06, .14], [.98, .75, .08, .2], [.85, .02, .1, .14], [.62, .2, .05, .07]],      // smaller, up on the right
    [[.12, .74, .16, .28], [.3, .66, .06, .15], [.04, .2, .08, .22], [.2, .98, .1, .1], [.42, .9, .05, .06]],       // swings to the lower left
    [[.8, .84, .2, .3], [.58, .9, .07, .14], [.98, .45, .08, .2], [.66, .55, .05, .07], [.95, .98, .1, .1]],      // back to the lower right
    [[.5, .5, .15, .24], [.36, .56, .06, .14], [.64, .42, .07, .16], [.5, .12, .05, .08], [.5, .9, .06, .08]],      // a calm island in the middle
  ];
  const cur = SHAPES[0].map(l => l.slice());     // eased toward the scroll target every frame
  const tgt = SHAPES[0].map(l => l.slice());
  function scrollTarget() {
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const u = Math.min(1, Math.max(0, scrollY / max)) * (SHAPES.length - 1), i = Math.min(SHAPES.length - 2, Math.floor(u));
    let f = u - i; f = f * f * (3 - 2 * f);
    for (let k = 0; k < 5; k++) for (let j = 0; j < 4; j++) tgt[k][j] = SHAPES[i][k][j] + (SHAPES[i + 1][k][j] - SHAPES[i][k][j]) * f;
    // the cover keeps the original look: the hole is the printed chair itself (seat + wireframe backrest),
    // pinned to the picture, with even rings around it; it hands over to the shapes above as the cover leaves
    const img = document.getElementById('heroImg'), r = img && img.getBoundingClientRect();
    coverW = r && r.width ? Math.max(0, Math.min(1, r.bottom / (innerHeight * .9))) : 0;
    if (coverW > 0) {
      const L = r.left, T = r.top, w = r.width, h = r.height;
      const seat = [(L + w * .71 - bx) / bw, (T + h * .6 - by) / bh, w * .27 / bw, h * .17 / bh];
      const back = [(L + w * .8 - bx) / bw, (T + h * .34 - by) / bh, w * .15 / bw, h * .17 / bh];
      const chair = [seat, back, seat.map((v, j) => j > 1 ? v * .5 : v), back.map((v, j) => j > 1 ? v * .5 : v), seat.map((v, j) => j > 1 ? v * .5 : v)];
      for (let k = 0; k < 5; k++) for (let j = 0; j < 4; j++) tgt[k][j] += (chair[k][j] - tgt[k][j]) * coverW;
    }
  }
  const shapeMoving = () => cur.some((l, k) => l.some((v, j) => Math.abs(tgt[k][j] - v) > 1e-4));
  const m = { x: -1, y: -1, tx: -1, ty: -1, a: 0, ta: 0 };   // pointer (eased) and flashlight strength

  /* Opening (html.intro-on, set in <head>): the lines start wide and sparse beyond the screen and push in
     until they settle around the shape — the opening simply becomes the page.
     It waits for the page to finish loading (at most 0.6s) and advances by wall-clock time; the heavy 3D models
     are only parsed after it ends (js/split.js), so nothing big runs during it.
     Fires 'introreveal' about two-thirds in (the cover content starts coming in) and 'introdone' at the end.
     'introskip' finishes it fast. */
  const PUSH = 3000;
  let introT0 = document.documentElement.classList.contains('intro-on') && !reduce ? 1 : 0;
  let introGo = false, introCur = introT0 ? 0 : 1, skipping = false, revealed = false, goAt = 0, skipAt = 0, skipFrom = 0;
  if (introT0) {
    const go = () => { if (!introGo) { introGo = true; goAt = performance.now(); kick(); } };
    if (document.readyState === 'complete') setTimeout(go, 60); else addEventListener('load', () => setTimeout(go, 60), { once: true });
    setTimeout(go, 600);
  }
  function stepIntro(dt) {
    if (!introT0) return 1;
    if (!introGo) return 0;
    const now = performance.now();   // wall-clock, so a slow or throttled frame never stalls it
    introCur = skipping ? Math.min(1, skipFrom + (1 - skipFrom) * (now - skipAt) / 320) : Math.min(1, (now - goAt) / PUSH);
    if (!revealed && introCur >= .62) { revealed = true; dispatchEvent(new Event('introreveal')); }
    if (introCur >= 1) { introT0 = 0; dispatchEvent(new Event('introdone')); }
    return introCur;
  }
  addEventListener('introskip', () => { if (introT0 && !skipping) { skipping = true; skipFrom = introGo ? introCur : 0; introGo = true; skipAt = performance.now(); kick(); } });

  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    cols = Math.ceil(W / CELL) + 1; rows = Math.ceil(H / CELL) + 1;
    field = new Float32Array(cols * rows);
    bw = Math.max(W, H * 1.5); bh = bw / 1.5;
    bx = Math.max(W - bw, -bw * .42);          // portrait: keep the notch and the lines left of it on screen
    by = (H - bh) / 2;
  }

  function computeField() {
    const L = cur.map(([cx, cy, rx, ry], k) => [
      bx + cx * bw + Math.sin(t * .35 + k * 1.7) * bw * .03 * (1 - coverW),
      by + cy * bh + Math.cos(t * .29 + k * 2.3) * bh * .035 * (1 - coverW),
      rx * bw, ry * bh]);
    // below the cover: fewer bends — the side lumps melt into the main one and the merge gets softer
    const calm = 1 - coverW;
    for (let k = 1; k < L.length; k++) {
      const pull = (k === 1 ? .1 : .25) * calm;      // a slight calming of the bends; the lobes keep their shape
      L[k][0] += (L[0][0] - L[k][0]) * pull; L[k][1] += (L[0][1] - L[k][1]) * pull;
      L[k][2] *= 1 - .5 * pull; L[k][3] *= 1 - .5 * pull;
    }
    const SK = Math.min(W, H) * (.16 + .05 * calm);   // how softly the lumps merge (px)
    // the cover uses the original field: seat + back gaussians, distance in ellipse radii × ref,
    // which spaces the rings wider across the chair's long axis — blended out as the cover leaves
    const [sa, sb] = L, cw = coverW > .001;
    ref = Math.min(sa[2], sa[3]) * .9 + 8;
    const wob = Math.sin(t * .4) * .04, wob2 = Math.cos(t * .31) * .04;
    const iax = 1 / (sa[2] * (1 + wob)), iay = 1 / (sa[3] * (1 - wob)), ibx = 1 / (sb[2] * (1 + wob2)), iby = 1 / (sb[3] * (1 - wob2));
    let i = 0;
    for (let y = 0; y < rows; y++) {
      const py = y * CELL;
      for (let x = 0; x < cols; x++, i++) {
        // floating: a slow wave runs through the lines so they sway instead of sitting still
        const sw = .2 * coverW;    // a gentle sway on the cover only; below it the lines hold still for reading
        const px = x * CELL + Math.sin(py * .004 + t * .5) * 9 * sw;
        const qy = py + Math.cos(x * CELL * .004 + t * .4) * 6 * sw;
        let d = 1e9;
        for (let k = 0; k < L.length; k++) {
          const [cx, cy, rx, ry] = L[k], X = px - cx, Y = qy - cy;
          const k0 = Math.hypot(X / rx, Y / ry), k1 = Math.hypot(X / (rx * rx), Y / (ry * ry));
          const e = k0 * (k0 - 1) / (k1 + 1e-9);                   // ≈ distance to the ellipse (px)
          const h = Math.max(SK - Math.abs(d - e), 0) / SK;
          d = Math.min(d, e) - h * h * SK / 4;                      // smooth minimum
        }
        if (cw) {
          const xa = (px - sa[0]) * iax, ya = (qy - sa[1]) * iay, xb = (px - sb[0]) * ibx, yb = (qy - sb[1]) * iby;
          const g = Math.exp(-(xa * xa + ya * ya)) + Math.exp(-(xb * xb + yb * yb));
          d += (Math.sqrt(-Math.log(Math.min(g, .9999) + 1e-12)) * ref - d) * coverW;
        }
        field[i] = d;
      }
    }
  }

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    computeField();
    // opening: wide gaps far outside, closing in to the normal spacing
    const ip = introCur, e3 = 1 - Math.pow(1 - ip, 3), e5 = 1 - Math.pow(1 - ip, 5);
    // below the cover the lines step back for reading: only a few rings round the shape, far apart and light
    const gp = GAP * (1 + 1.6 * (1 - coverW)) * (1 + 7 * (1 - e5));
    const quiet = .55 + .45 * coverW;
    const NV = Math.round(LEVELS - (LEVELS - 14) * (1 - coverW));  // visible: 80 on the cover, 14 below
    const NL = Math.max(NV, 48);                                   // drawn: enough to reach the corners
    const G0 = 2 + (ref * 1.02 - 2) * coverW + (1 - e3) * Math.hypot(W, H) * 0.55;
    const GROW = .018 * (1 - coverW);
    const FADE = 1.15 + 1.05 * coverW;          // cover: the original quick fade outward
    cv.style.opacity = ip < 1 ? Math.min(1, ip * 6) : '';

    const paths = Array.from({ length: BANDS }, () => new Path2D());
    const hidden = new Path2D();                // beyond the visible rings: only the flashlight shows these
    const LAST = NL - 1;
    for (let y = 0; y < rows - 1; y++) {
      const r0 = y * cols, r1 = r0 + cols, py = y * CELL;
      for (let x = 0; x < cols - 1; x++) {
        const a = field[r0 + x], b = field[r0 + x + 1], c = field[r1 + x + 1], d = field[r1 + x];
        // GROW is 0 on the cover (even gaps): plain linear spacing there, or 0/0 gives NaN and no lines at all
        const kOf = v => v <= G0 ? -1 : GROW < 1e-6 ? (v - G0) / gp : (Math.sqrt(1 + 4 * GROW * (v - G0) / gp) - 1) / (2 * GROW);
        let k0 = Math.ceil(kOf(Math.min(a, b, c, d))), k1 = Math.floor(kOf(Math.max(a, b, c, d)));
        if (k1 < 0 || k0 > LAST) continue;
        if (k0 < 0) k0 = 0; if (k1 > LAST) k1 = LAST;
        const px = x * CELL, R = px + CELL, B = py + CELL;
        for (let k = k0; k <= k1; k++) {
          const lv = G0 + gp * (k + GROW * k * k);
          const idx = (a < lv) | ((b < lv) << 1) | ((c < lv) << 2) | ((d < lv) << 3);
          if (idx === 0 || idx === 15) continue;
          const p = k >= NV ? hidden : paths[Math.min(BANDS - 1, Math.floor(k / NV * BANDS * FADE))];
          const tx = px + CELL * (lv - a) / (b - a), ry = py + CELL * (lv - b) / (c - b);
          const bxp = px + CELL * (lv - d) / (c - d), ly = py + CELL * (lv - a) / (d - a);
          switch (idx) {
            case 1: case 14: p.moveTo(px, ly); p.lineTo(tx, py); break;
            case 2: case 13: p.moveTo(tx, py); p.lineTo(R, ry); break;
            case 3: case 12: p.moveTo(px, ly); p.lineTo(R, ry); break;
            case 4: case 11: p.moveTo(R, ry); p.lineTo(bxp, B); break;
            case 6: case 9: p.moveTo(tx, py); p.lineTo(bxp, B); break;
            case 7: case 8: p.moveTo(px, ly); p.lineTo(bxp, B); break;
            case 5: p.moveTo(px, ly); p.lineTo(tx, py); p.moveTo(R, ry); p.lineTo(bxp, B); break;
            case 10: p.moveTo(tx, py); p.lineTo(R, ry); p.moveTo(px, ly); p.lineTo(bxp, B); break;
          }
        }
      }
    }
    // base: warm grey, strongest along the shape, fading outward
    ctx.strokeStyle = '#BDB49C';   // a touch darker than the original #CFC7B4
    const lw = 1 + 0.6 * (1 - e3);
    paths.forEach((p, i) => {
      const u = i / (BANDS - 1);
      const below = (.1 + .62 * Math.pow(1 - u, 1.6)) * quiet, cover = .04 + .9 * Math.pow(1 - u, 1.7);
      ctx.globalAlpha = below + (cover - below) * coverW;
      ctx.lineWidth = lw * (i === 0 ? 1 + .25 * coverW : 1);
      ctx.stroke(p);
    });
    // flashlight: the same lines again, darker and greener, inside a soft circle round the pointer
    if (m.a > .01) {
      const g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, 220);
      g.addColorStop(0, `rgba(110,154,24,${m.a})`);
      g.addColorStop(.55, `rgba(140,186,31,${.7 * m.a})`);
      g.addColorStop(1, 'rgba(140,186,31,0)');
      ctx.strokeStyle = g; ctx.lineWidth = 1.6; ctx.globalAlpha = 1;
      paths.forEach(p => ctx.stroke(p));
      ctx.stroke(hidden);
    }
    ctx.globalAlpha = 1;
  }

  /* ---------- loop ---------- */
  let running = false, prev = 0, acc = 0, first = true;
  // dark sections (opaque) cover the canvas — when one fills most of the screen, stop drawing entirely
  let covered = false;
  const plates = new Map();
  const coverObs = new IntersectionObserver(es => {
    es.forEach(e => plates.set(e.target, e.isIntersecting ? e.intersectionRect.height / innerHeight : 0));
    const was = covered; covered = [...plates.values()].some(v => v > 0.8);
    if (was && !covered) kick();
  }, { threshold: Array.from({ length: 21 }, (_, i) => i / 20) });
  document.querySelectorAll('.sec--plate').forEach(el => coverObs.observe(el));

  const pointerMoving = () => shapeMoving() || Math.abs(m.ta - m.a) > .005 || (m.a > .01 && Math.abs(m.tx - m.x) + Math.abs(m.ty - m.y) > .3);
  function tick(now) {
    if (covered || document.hidden) { running = false; return; }
    const dt = Math.min(.05, (now - (prev || now - 16)) / 1000); prev = now;
    // the floating alone runs at ~30fps; the pointer and the opening get every frame
    if (introT0 && !introGo) { prev = 0; requestAnimationFrame(tick); return; }   // opening: wait for the page to load first
    if (!first && !introT0 && !pointerMoving()) { acc += dt; if (acc < .033) { requestAnimationFrame(tick); return; } acc = 0; }
    t += reduce ? 0 : dt * .45;   // slow drift: about half speed
    scrollTarget();
    const es = reduce ? 1 : 1 - Math.pow(1 - (coverW > .02 ? .2 : .035), dt * 60);
    for (let k = 0; k < 5; k++) for (let j = 0; j < 4; j++) cur[k][j] += (tgt[k][j] - cur[k][j]) * es;
    const e = 1 - Math.pow(1 - .18, dt * 60);
    if (m.x < 0 && m.tx >= 0) { m.x = m.tx; m.y = m.ty; }
    m.x += (m.tx - m.x) * e; m.y += (m.ty - m.y) * e;
    m.a += (m.ta - m.a) * (1 - Math.pow(1 - .08, dt * 60));
    introCur = stepIntro(dt);
    draw(); first = false;
    if (!reduce || introT0 || pointerMoving()) requestAnimationFrame(tick); else running = false;
  }
  function kick() { if (!running && !covered) { running = true; prev = 0; requestAnimationFrame(tick); } }

  addEventListener('resize', () => { resize(); kick(); });
  addEventListener('scroll', kick, { passive: true });
  if (!reduce && matchMedia('(pointer:fine)').matches) {
    addEventListener('pointermove', e => { m.tx = e.clientX; m.ty = e.clientY; m.ta = 1; kick(); }, { passive: true });
    document.addEventListener('pointerleave', () => { m.ta = 0; kick(); });
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });

  resize();
  scrollTarget(); cur.forEach((l, k) => l.splice(0, 4, ...tgt[k]));   // start on the right shape (e.g. reloaded mid-page)
  kick();
})();
