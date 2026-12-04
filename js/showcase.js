/* 01 Real prints — one chain, played once when it comes into view:
   ① agent chat: attach the reference sketch, type a short prompt, send →
   "generating…" while soft points rise from the chat and settle into the model →
   the model appears → ② the painted print. Below it, model/print pairs for the details.
   Detail videos only play on screen. */
(() => {
  const mp = document.getElementById('mp');
  if (!mp) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const chain = mp.querySelector('.mp__chain');
  const gen = chain.querySelector('.mp__gen');
  const model = gen.querySelector('.mp__gen-model');
  const cv = gen.querySelector('.mp__pc'), ctx = cv.getContext('2d');
  const log = gen.querySelector('.ag__log'), input = gen.querySelector('.ag__in'), clip = gen.querySelector('.ag__clip');
  const PROMPTS = { en: 'A dragon attacking a village', zh: '一条龙正在袭击村庄' };   // follows the page language
  const wait = ms => new Promise(r => setTimeout(r, reduce ? 0 : ms));

  /* generating: soft points rise from the chat and settle exactly where the <img> shows the model */
  let pts = [], W = 0, H = 0;
  function prepare() {
    const d = Math.min(devicePixelRatio || 1, 2), r = gen.getBoundingClientRect(), m = model.getBoundingClientRect();
    W = cv.width = r.width * d; H = cv.height = r.height * d;
    const s = Math.min(m.width / model.naturalWidth, m.height / model.naturalHeight);   // object-fit: contain
    const w = model.naturalWidth * s, h = model.naturalHeight * s;
    const box = { x: (m.left - r.left + (m.width - w) / 2) * d, y: (m.top - r.top + (m.height - h) / 2) * d, w: w * d, h: h * d };
    const oc = document.createElement('canvas'), o = oc.getContext('2d');
    oc.width = Math.max(1, box.w | 0); oc.height = Math.max(1, box.h | 0); o.drawImage(model, 0, 0, oc.width, oc.height);
    const px = o.getImageData(0, 0, oc.width, oc.height).data, step = Math.max(5, Math.round(W / 110));
    pts = [];
    for (let y = 0; y < oc.height; y += step) for (let x = 0; x < oc.width; x += step) {
      const i = (y * oc.width + x) * 4;
      if (px[i + 3] > 140 && px[i] > 80) pts.push({ tx: box.x + x, ty: box.y + y, x: W * (.3 + Math.random() * .65), y: H * (.74 + Math.random() * .2), d: Math.random() * .35 });
    }
  }
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function gather() {
    return new Promise(done => {
      const t0 = performance.now(), dot = Math.max(1, W / 700);
      const f = now => {
        const t = (now - t0) / 2200; ctx.clearRect(0, 0, W, H); ctx.fillStyle = '#D9D7CF';
        for (const p of pts) { const k = ease(Math.min(1, Math.max(0, (t - p.d) / .65))); ctx.globalAlpha = .25 + .5 * k; ctx.fillRect(p.x + (p.tx - p.x) * k, p.y + (p.ty - p.y) * k, dot, dot); }
        ctx.globalAlpha = 1;
        t < 1 ? requestAnimationFrame(f) : done();
      };
      requestAnimationFrame(f);
    });
  }

  const say = (html, cls = '') => { const m = document.createElement('div'); m.className = 'ag__msg ' + cls; m.innerHTML = html; log.append(m); return m; };
  async function play() {
    await wait(400);
    clip.classList.add('is-on'); await wait(500); clip.classList.remove('is-on');           // attach the sketch
    say('<img src="assets/showcase/sketch-scene.webp" alt=""><small>sketch.png</small>', 'ag__msg--img');
    await wait(500);
    const PROMPT = PROMPTS[document.documentElement.lang === 'en' ? 'en' : 'zh'];
    for (let n = 1; n <= PROMPT.length; n++) { input.textContent = PROMPT.slice(0, n); await wait(42); }
    await wait(350);
    input.textContent = ''; say(PROMPT);                                                    // send
    await wait(600);
    chain.classList.add('is-gen');                                                           // chat drifts away, input slides out
    if (!model.complete) await new Promise(r => model.addEventListener('load', r, { once: true }));
    await wait(750);                                                                         // let it clear before anything new appears
    prepare(); await gather();
    chain.classList.add('is-model');                                                         // → finished model
    await wait(2000);                                                                        // hold on the model a moment
    chain.classList.add('is-print');                                                         // → printing, layer by layer
    await printUp();
    chain.classList.add('is-done');                                                          // → the finished print
  }

  /* ② the print builds up from the bed: colour rises over the faint preview, a bright layer line on top */
  const pr = gen, pctB = pr.querySelector('.mp__pct b');
  const setCut = k => { pr.style.setProperty('--cut', (100 - k * 100).toFixed(2) + '%'); pr.style.setProperty('--k', k.toFixed(3)); pctB.textContent = Math.round(k * 100) + '%'; };
  function printUp() {
    return new Promise(done => {
      if (reduce) { setCut(1); return done(); }
      const t0 = performance.now(), D = 6500;
      const f = now => {
        const t = Math.min(1, (now - t0) / D);
        setCut(t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
        t < 1 ? requestAnimationFrame(f) : done();
      };
      requestAnimationFrame(f);
    });
  }
  setCut(0);

  // loop: hold the finished model + print for a while, quietly reset, play again — only while on screen
  let inView = false, running = false;
  function reset() {
    chain.classList.remove('is-gen', 'is-model', 'is-print', 'is-done'); setCut(0);
    log.innerHTML = ''; input.textContent = '';
    ctx.clearRect(0, 0, cv.width, cv.height);
  }
  async function cycle() {
    if (running) return; running = true;
    while (inView) {
      if (chain.classList.contains('is-gen')) { reset(); await wait(300); }   // came back mid-way: start clean
      await play();
      await wait(7000);                                   // let people look at the result
      if (!inView) break;
      chain.classList.add('is-reset'); await wait(700);    // fade out softly before restarting
      reset(); chain.classList.remove('is-reset'); await wait(500);
    }
    running = false;
  }
  if (reduce) { chain.classList.add('is-gen', 'is-model', 'is-print', 'is-done'); setCut(1); }
  else new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (inView) cycle(); }, { threshold: .4 }).observe(chain);

  const vo = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; if (!reduce) v.play().catch(() => {}); }
    else v.pause();
  }), { threshold: .25 });
  mp.querySelectorAll('video').forEach(v => vo.observe(v));
})();

/* Core features · Auto Split / Multi-color stop-motion.
   Auto Split: the official 12 frames filled in with optical-flow in-betweens (45 frames, 9×5 sheet),
   played straight at ~24 fps — no crossfade ghosting. Multi-color: 7 frames with a crisp crossfade.
   Runs only while on screen. */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const sm = t => t * t * (3 - 2 * t);
  document.querySelectorAll('.fx-sprite').forEach(el => {
    const split = el.classList.contains('fx-sprite--split');
    if (split) {
      // Auto Split plays as a short H.264 loop of the same 45 frames (same holds + easing) instead of a
      // 6498×3350 sprite sheet: decoding that sheet froze the page scroll for ~200ms each time it came in
      const v = document.createElement('video');
      v.className = 'fx-video'; v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
      v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
      v.poster = 'assets/print/official/split-45-poster.webp'; v.src = 'assets/print/official/split-45.mp4';
      el.classList.add('is-js', 'has-video'); el.append(v);
      new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: .1 }).observe(el);
      return;
    }
    const n = split ? 45 : 7, C = split ? 9 : 4, R = split ? 5 : 2;   // multi-color: 7 frames in a 4×2 grid (color-grid.webp)
    const move = split ? 2600 : 2600, hold = split ? 1300 : 1100, cycle = (move + hold) * 2;
    const pos = f => { const r = Math.floor(f / C), c = f % C; return (C > 1 ? c / (C - 1) * 100 : 0) + '% ' + (R > 1 ? r / (R - 1) * 100 : 0) + '%'; };
    let top = null;
    if (split) el.classList.add('fx-sprite--45');
    else { top = document.createElement('div'); top.className = 'fx-sprite__top'; el.append(top); }
    el.classList.add('is-js');
    let on = false; const t0 = performance.now();
    const tick = now => {
      if (!on) return;
      const t = (now - t0) % cycle;
      let p;                                                             // 0 → 1 → 0 with holds at both ends
      if (t < hold) p = 0; else if (t < hold + move) p = ease((t - hold) / move);
      else if (t < hold * 2 + move) p = 1; else p = 1 - ease((t - hold * 2 - move) / move);
      const f = p * (n - 1);
      if (split) el.style.backgroundPosition = pos(Math.round(f));
      else {
        const a = Math.floor(f), b = Math.min(n - 1, a + 1), fr = f - a, blend = fr < .72 ? 0 : sm((fr - .72) / .28);
        el.style.backgroundPosition = pos(a); top.style.backgroundPosition = pos(b); top.style.opacity = blend.toFixed(3);
      }
      requestAnimationFrame(tick);
    };
    new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) requestAnimationFrame(tick); }, { threshold: .1 }).observe(el);
  });
})();
