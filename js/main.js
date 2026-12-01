/* Meshy at TCT 2027 — page interactions */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Nav state + mobile CTA ---------- */
  const nav = $('#nav'), mcta = $('.mobile-cta'), book = $('#book');
  const onScroll = () => {
    const y = scrollY;
    nav.classList.toggle('is-scrolled', y > 24);
    const bookTop = book.getBoundingClientRect().top;
    mcta.classList.toggle('is-on', y > innerHeight * .8 && bookTop > innerHeight * .6);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // active section link
  const links = $$('.nav__links a');
  const secObs = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(a => secObs.observe(document.querySelector(a.getAttribute('href'))));
  secObs.observe($('.hero'));   // on the cover no nav item is marked (hero has no id → matches none)

  /* ---------- Reveal (layer-by-layer) ---------- */
  const revObs = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); revObs.unobserve(e.target); }
  }), { threshold: .15 });
  // .reveal starts fully clipped, which IntersectionObserver reports as never visible,
  // so we observe its parent and forward the state.
  const revParent = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; revParent.unobserve(e.target);
    e.target.querySelectorAll(':scope > .reveal').forEach(el => el.classList.add('is-in'));
  }), { threshold: .1 });
  $$('.fade-up').forEach(el => {
    const d = el.dataset.delay; if (d) el.style.transitionDelay = d * 90 + 'ms';
    revObs.observe(el);
  });
  new Set($$('.reveal').map(el => el.parentElement)).forEach(p => revParent.observe(p));

  /* ---------- Hero typing prompt ---------- */
  const prompts = [
    'Make a wavy chair, ready to print.',
    'A ripple vase for dried flowers.',
    'A dragon phone stand, no supports.',
    'Replace the broken knob on my drawer.',
  ];
  const typed = $('#typed');
  if (reduce) typed.textContent = prompts[0];
  else (async function loop(i = 0) {
    const t = prompts[i % prompts.length];
    for (let k = 1; k <= t.length; k++) { typed.textContent = t.slice(0, k); await wait(38 + Math.random() * 40); }
    await wait(2200);
    for (let k = t.length; k >= 0; k--) { typed.textContent = t.slice(0, k); await wait(14); }
    await wait(300); loop(i + 1);
  })();
  function wait(ms) { return new Promise(r => setTimeout(r, ms)); }

  /* ---------- Hero tilt ---------- */
  const heroImg = $('#heroImg');
  if (!reduce && matchMedia('(pointer:fine)').matches) {
    $('.hero').addEventListener('pointermove', e => {
      const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
      // only tilt up/down: the right edge must stay pinned to the window edge
      heroImg.style.setProperty('--rx', (-y * 6).toFixed(2) + 'deg');
    });
  }

  /* ---------- Counters ---------- */
  const cntObs = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cntObs.unobserve(e.target);
    const el = e.target, end = +el.dataset.count, t0 = performance.now(), dur = reduce ? 1 : 1400;
    const step = now => {
      const p = Math.min(1, (now - t0) / dur), v = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(end * v); if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }), { threshold: .6 });
  $$('[data-count]').forEach(el => cntObs.observe(el));

  /* ---------- .ics download ---------- */
  $('#icsBtn').addEventListener('click', () => {
    const ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Meshy//TCT2027//EN', 'BEGIN:VEVENT',
      'UID:meshy-tct2027-b10', 'DTSTAMP:20261201T000000Z',
      'DTSTART:20270319T013000Z', 'DTEND:20270321T070000Z',
      'SUMMARY:Meshy at TCT Asia 2027 · Booth B10',
      'LOCATION:Shanghai World Expo Exhibition Center\\, Booth B10',
      'DESCRIPTION:One sentence in. Print out. Try Meshy Agent free at Booth B10.',
      'END:VEVENT', 'END:VCALENDAR'
    ].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = 'Meshy-TCT2027-B10.ics'; a.click(); URL.revokeObjectURL(a.href);
  });

  /* ---------- Workflow: horizontal card track (drag / swipe / arrows / progress) ---------- */
  if ($('#wfRail')) {
  const wfRail = $('#wfRail'), wfCards = $$('.wfc', wfRail), wfFill = $('#wfFill'), wfNow = $('#wfNow');
  const wfPrev = $('#wfPrev'), wfNext = $('#wfNext');
  const wfStep = () => wfCards[0].offsetWidth + (parseFloat(getComputedStyle(wfRail).columnGap) || 0);
  const wfUpdate = () => {
    const max = wfRail.scrollWidth - wfRail.clientWidth, x = wfRail.scrollLeft;
    const i = Math.min(wfCards.length - 1, Math.round(x / wfStep()));
    const n = wfCards.length;
    wfFill.style.transform = `scaleX(${max > 0 ? 1 / n + (x / max) * (1 - 1 / n) : 1})`;
    wfNow.textContent = String(i + 1).padStart(2, '0');
    wfCards.forEach((c, k) => c.classList.toggle('is-on', k === i));
    wfPrev.disabled = x < 4; wfNext.disabled = x > max - 4;
  };
  wfRail.addEventListener('scroll', () => requestAnimationFrame(wfUpdate), { passive: true });
  addEventListener('resize', wfUpdate);
  const wfGo = dx => wfRail.scrollBy({ left: dx, behavior: reduce ? 'auto' : 'smooth' });
  wfPrev.addEventListener('click', () => wfGo(-wfStep()));
  wfNext.addEventListener('click', () => wfGo(wfStep()));
  // mouse drag to scroll (touch scrolls natively); a drag never counts as a click
  let wfDown = null, wfDragged = false;
  wfRail.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button !== 0) return; wfDown = { x: e.clientX, l: wfRail.scrollLeft }; wfDragged = false; });
  addEventListener('pointermove', e => {
    if (!wfDown) return;
    const dx = e.clientX - wfDown.x;
    if (Math.abs(dx) > 4) { wfDragged = true; wfRail.classList.add('is-drag'); wfRail.scrollLeft = wfDown.l - dx; }
  });
  addEventListener('pointerup', () => {
    if (!wfDown) return;
    wfDown = null; wfRail.classList.remove('is-drag');
    if (wfDragged) wfRail.scrollTo({ left: Math.round(wfRail.scrollLeft / wfStep()) * wfStep(), behavior: 'smooth' });
  });
  wfCards.forEach((c, k) => c.addEventListener('click', () => {
    if (wfDragged) { wfDragged = false; return; }
    wfRail.scrollTo({ left: k * wfStep(), behavior: reduce ? 'auto' : 'smooth' });
  }));
  wfRail.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); wfNext.click(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); wfPrev.click(); }
  });
  wfUpdate();
  }

  /* ---------- Scroll engine: one rAF-throttled pass for all scroll-linked motion ---------- */
  const hero = $('.hero'), navProg = $('#navProg'), sheets = $$('.sheet');
  // statement: split into characters (中文) or words (EN) so it can light up in reading order
  const scrub = $('[data-scrub]'); let chars = [];
  const scrubLines = scrub ? $$('.scrub__line', scrub) : [];
  scrubLines.forEach(l => { l.dataset.zh = l.innerHTML; });
  function buildScrub() {
    if (!scrub) return;
    const en = document.documentElement.lang === 'en';
    const wrap = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          const parts = en ? n.textContent.split(/(\s+)/) : [...n.textContent];
          parts.forEach(t => {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.append(t); return; }
            const sp = document.createElement('span'); sp.className = 'ch'; sp.textContent = t; frag.append(sp);
          });
          n.replaceWith(frag);
        } else wrap(n);
      });
    };
    scrubLines.forEach(l => { l.innerHTML = en ? l.dataset.en : l.dataset.zh; wrap(l); });
    chars = $$('.ch', scrub);
  }
  buildScrub();
  document.addEventListener('langchange', () => { buildScrub(); onFx(); });
  let lastY = scrollY, ticking = false;
  const clamp01 = v => Math.max(0, Math.min(1, v));
  function frame() {
    ticking = false;
    const y = scrollY, vh = innerHeight, docH = document.documentElement.scrollHeight - vh;
    // nav: hide going down, show going up; reading-progress ring
    const dy = y - lastY;
    if (Math.abs(dy) > 6) { nav.classList.toggle('is-hidden', dy > 0 && y > vh * .6); lastY = y; }
    navProg.style.strokeDashoffset = (94.25 * (1 - clamp01(y / docH))).toFixed(2);
    if (reduce) return;
    // hero drifts and fades as it leaves
    hero.style.setProperty('--hp', clamp01(y / (vh * .9)).toFixed(3));
    // sheets grow from 94% to full size as they enter
    sheets.forEach(s => {
      const p = clamp01((vh - s.getBoundingClientRect().top) / (vh * .7));
      s.style.setProperty('--sheet-s', p >= 1 ? 1 : (0.94 + p * 0.06).toFixed(4));
    });
    // statement: lights up as its top moves from 88% to 48% of the viewport — fully lit while still mid-screen
    if (chars.length) {
      const r = scrub.getBoundingClientRect();
      const n = Math.round(clamp01((vh * .88 - r.top) / (vh * .4)) * chars.length);
      chars.forEach((c, i) => c.classList.toggle('on', i < n));
    }
  }
  const onFx = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', onFx, { passive: true }); addEventListener('resize', onFx); frame();

  /* ---------- Cursor spotlight on cards + magnetic buttons ---------- */
  if (!reduce && matchMedia('(pointer:fine)').matches) {
    $$('.ev-map, .exp, .then-now > div, .demo__specs > div, .hl, .split__plan, .book__form').forEach(el => {
      el.classList.add('spot');
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
    $$('.magnetic').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${((e.clientX - r.left - r.width / 2) * .25).toFixed(1)}px, ${((e.clientY - r.top - r.height / 2) * .35).toFixed(1)}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------- Workflow timeline: the step crossing mid-screen drives the sticky image ---------- */
  const tl = $('#tl');
  if (tl) {
    const steps = $$('.tl__step', tl), imgs = $$('.tl__frame', tl), fill = $('#tlFill'), badge = $('#tlBadge');
    let cur = -1;
    const setStep = i => {
      if (i === cur) return; cur = i;
      steps.forEach((s, k) => { s.classList.toggle('is-on', k === i); s.classList.toggle('is-past', k <= i); });
      imgs.forEach((im, k) => im.classList.toggle('is-on', k === i));
      badge.textContent = `${String(i + 1).padStart(2, '0')} / ${String(steps.length).padStart(2, '0')}`;
    };
    // the step whose dot has crossed 55% of the screen is current; the line fills between dots
    const update = () => {
      const mid = innerHeight * 0.55, dots = steps.map(s => s.querySelector('.tl__dot').getBoundingClientRect().top);
      let i = 0; dots.forEach((d, k) => { if (d < mid) i = k; });
      setStep(i);
      const p = Math.max(0, Math.min(1, (mid - dots[0]) / Math.max(1, dots[dots.length - 1] - dots[0])));
      fill.style.setProperty('height', (p * 100).toFixed(1) + '%');
    };
    const goTo = k => {
      const d = steps[k].querySelector('.tl__dot').getBoundingClientRect().top;
      scrollTo({ top: scrollY + d - innerHeight * 0.45, behavior: reduce ? 'auto' : 'smooth' });
    };
    let tick = false;
    addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; update(); }); } }, { passive: true });
    addEventListener('resize', update);
    steps.forEach((s, k) => s.addEventListener('click', () => goTo(k)));
    // load all frames once the section is near so swaps are instant
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { $$('.tl__img img', tl).forEach(im => { im.loading = 'eager'; }); o.disconnect(); } }, { rootMargin: '800px' }).observe(tl);
    update();
  }

  const st = $('#stage');
  if (st) {
    const range = $('#stageRange'), frames = $$('.stage__img img', st), stops = $$('.stage__stop', st), panes = $$('.stage__pane', st);
    const last = frames.length - 1;
    const render = v => {                       // v: 0 … last (float)
      frames.forEach((im, k) => { im.style.opacity = Math.max(0, 1 - Math.abs(v - k)).toFixed(3); });
      const i = Math.round(v);
      stops.forEach((s, k) => s.classList.toggle('is-on', k === i));
      panes.forEach((p, k) => p.classList.toggle('is-on', k === i));
      st.style.setProperty('--p', (v / last * 100).toFixed(2) + '%');
      st.classList.toggle('is-check', i === last);
    };
    let anim = 0;
    const tweenTo = to => {
      cancelAnimationFrame(anim);
      const from = +range.value, t0 = performance.now(), dur = reduce ? 1 : 520;
      const f = now => { const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3), v = from + (to - from) * e;
        range.value = v; render(v); if (p < 1) anim = requestAnimationFrame(f); };
      anim = requestAnimationFrame(f);
    };
    range.addEventListener('input', () => { cancelAnimationFrame(anim); render(+range.value); });
    range.addEventListener('change', () => tweenTo(Math.round(+range.value)));   // snap to the nearest stage
    stops.forEach((s, k) => s.addEventListener('click', () => tweenTo(k)));
    render(0);
    // first time it comes into view: glide to stage 1 as a hint that it moves
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); if (!reduce) setTimeout(() => tweenTo(1), 500); } }, { threshold: .5 }).observe(st);
  }

  /* ---------- Schedule tabs ---------- */
  const schedule = [
    [['10:30', 'From idea to print in six steps', '同一只龙，现场走完生成 → 编辑 → 拆件 → 上色 → 修复 → 切片', 'Keynote'],
     ['14:00', 'Model Editing Live', '观众点名，现场换头、换武器、换场景', 'Live'],
     ['16:00', 'Printability Clinic', '带上打印失败的 STL，现场检测并一键修复', 'Clinic']],
    [['10:30', 'Auto Split for Figures', '手办 / 战棋如何按语义拆件、分件打印上色', 'Talk'],
     ['14:00', 'Multi-color 3MF Workflow', '贴图转 4–16 色，切片软件直接识别', 'Tech'],
     ['16:00', 'Split & Print Workshop', '把一个手办拆件、排版、分件打印', 'Workshop']],
    [['10:30', 'Print Farm Workflow', '批量拆件 + 多色 3MF，在打印农场里怎么跑', 'Talk'],
     ['13:00', 'Printability Deep Dive', '薄壁、悬空、非流形：打印失败的常见原因与修复', 'Talk'],
     ['14:30', 'Best of TCT', '三天最受欢迎的观众作品揭晓', 'Award']],
  ];
  const list = $('#scheduleList'), tabs = $$('.schedule__tabs button');
  const renderDay = d => {
    tabs.forEach((t, i) => t.setAttribute('aria-selected', i === d));
    list.innerHTML = schedule[d].map(([t, title, sub, tag], i) =>
      `<li style="animation-delay:${i * 70}ms"><time>${t}</time><div><b>${title}</b><span class="t-small">${sub}</span></div><span class="tag">${tag}</span></li>`).join('');
  };
  tabs.forEach(t => t.addEventListener('click', () => renderDay(+t.dataset.day)));
  if (list) renderDay(0);

  /* ---------- Booking → Booth Pass ---------- */
  $$('.row-chips').forEach(g => g.addEventListener('click', e => {
    const c = e.target.closest('.chip'); if (!c) return;
    $$('.chip', g).forEach(x => x.setAttribute('aria-pressed', x === c));
  }));
  const form = $('#bookForm'), pass = $('#pass');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const fd = new FormData(form);
    const day = $('[data-group="day"] [aria-pressed="true"]').textContent;
    const time = $('[data-group="time"] [aria-pressed="true"]').textContent;
    const name = fd.get('name').trim(), idea = fd.get('idea').trim();
    const no = 'B10-' + String(hash(name + idea + day + time) % 9000 + 1000);
    $('#passName').textContent = name; $('#passIdea').textContent = idea;
    $('#passSlot').textContent = `${day} · ${time}`; $('#passNo').textContent = no;
    drawCode($('#passCode'), no + idea);
    form.hidden = true; pass.hidden = false;
    pass.style.animation = 'none'; pass.offsetHeight; pass.style.animation = '';
    pass.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  });
  $('#passAgain').addEventListener('click', () => { pass.hidden = true; form.hidden = false; });

  function hash(str) { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  function drawCode(cv, seed) { // decorative QR-like code
    const ctx = cv.getContext('2d'), n = 21, s = cv.width / n; let h = hash(seed);
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.fillStyle = '#2A2927';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      h ^= h << 13; h ^= h >>> 17; h ^= h << 5; h >>>= 0;
      if (h % 2) ctx.fillRect(x * s, y * s, s, s);
    }
    [[0, 0], [n - 7, 0], [0, n - 7]].forEach(([x, y]) => {
      ctx.fillStyle = '#fff'; ctx.fillRect((x - (x ? 1 : 0)) * s, (y - (y ? 1 : 0)) * s, 8 * s, 8 * s);
      ctx.fillStyle = '#2A2927'; ctx.fillRect(x * s, y * s, 7 * s, 7 * s);
      ctx.fillStyle = '#fff'; ctx.fillRect((x + 1) * s, (y + 1) * s, 5 * s, 5 * s);
      ctx.fillStyle = '#A8D43A'; ctx.fillRect((x + 2) * s, (y + 2) * s, 3 * s, 3 * s);
    });
  }
})();
