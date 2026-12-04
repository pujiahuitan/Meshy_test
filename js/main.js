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
    if (mcta) mcta.classList.toggle('is-on', y > innerHeight * .8 && bookTop > innerHeight * .6);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // active section link: follows the section in the upper part of the screen, with an
  // underline that slides between items. Sections without a link of their own
  // (makers, booking) keep the nearest link above them lit.
  /* ---------- Chapter navigation. Mode comes from ?nav= (lift | top | menu):
     lift = left ticks; top = links in the top bar with a sliding underline;
     menu = one "current chapter" button in the top bar that opens the chapter list.
     In top/menu, 展会信息 opens a sheet over the page instead of scrolling to the bottom. ---------- */
  const mode = document.documentElement.dataset.nav || 'tabs';
  const heroEl = $('.hero'), lift = $('#lift');
  const ids = ['prints', 'workflow', 'makers', 'specs', 'demo', 'book'];
  const booth = sel => { const t = $('#boothTpl'); return t ? t.content.querySelector(sel) : null; };
  const secs = ids.map(id => document.getElementById(id));
  const liftLinks = lift ? $$('a', lift) : [];
  const topLinks = $$('.nav__links a'), topBar = $('.nav__links');
  const ind = document.createElement('i'); ind.className = 'nav__ind'; if (topBar) topBar.append(ind);
  const curBox = $('.nav__cur'), curBtn = $('.nav__curbtn'), menu = $('.nav__menu');
  const menuLinks = menu ? $$('a', menu) : [];
  let cur;
  function spy() {
    const line = innerHeight * .42; let hit = -1;
    secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top <= line) hit = i; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) hit = ids.length - 1;
    const past = !heroEl || heroEl.getBoundingClientRect().bottom < innerHeight * .5;
    if (lift) lift.classList.toggle('is-on', past);
    if (curBox) curBox.classList.toggle('is-on', past);
    if (hit === cur) return; cur = hit;
    const id = ids[hit];
    const mark = list => list.forEach(a => { const on = a.getAttribute('href') === '#' + id; a.classList.toggle('is-active', on); if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    mark(liftLinks); mark(topLinks); mark(menuLinks);
    const tl = topLinks.find(a => a.classList.contains('is-active'));
    if (tl) { ind.style.width = tl.offsetWidth + 'px'; ind.style.transform = 'translateX(' + tl.offsetLeft + 'px)'; ind.style.opacity = 1; } else ind.style.opacity = 0;
    const ml = menuLinks.find(a => a.classList.contains('is-active')) || menuLinks[0];
    if (curBtn && ml) { curBtn.querySelector('em').textContent = ml.querySelector('em').textContent; curBtn.querySelector('span').textContent = ml.lastChild.textContent; }
  }
  // land on the section heading (not the section's top padding) so heading + content share the screen
  const go = el => { const t = el.querySelector('.sec__head') || el; scrollTo({ top: t.getBoundingClientRect().top + scrollY - (mode === 'tabs' && innerWidth <= 1100 ? 132 : 88), behavior: 'smooth' }); };

  // booth sheet (top/menu modes): the floor plan from #onsite, shown in place
  const sheet = $('#bsheet');
  function openSheet() {
    const body = $('.bsheet__body', sheet);
    if (!body.firstChild) { const m = booth('.ev4__map'); if (m) { const c = m.cloneNode(true); c.classList.add('is-in', 'in', 'is-visible'); body.append(c); } }
    sheet.hidden = false; requestAnimationFrame(() => sheet.classList.add('is-open'));
    document.documentElement.style.overflow = 'hidden';
  }
  function closeSheet() {
    sheet.classList.remove('is-open'); document.documentElement.style.overflow = '';
    setTimeout(() => { if (!sheet.classList.contains('is-open')) sheet.hidden = true; }, 320);
  }
  if (sheet) {
    $$('[data-close]', sheet).forEach(b => b.addEventListener('click', closeSheet));
    sheet.addEventListener('click', e => { if (e.target.closest('a[href="#book"]')) { closeSheet(); } });
    addEventListener('keydown', e => { if (e.key === 'Escape' && !sheet.hidden) closeSheet(); });
  }
  const useSheet = mode !== 'lift' && mode !== 'tabs' && sheet;
  $$('.nav__out a[data-sheet]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); openSheet(); }));
  [...liftLinks, ...topLinks, ...menuLinks].forEach(a => a.addEventListener('click', e => {
    e.preventDefault(); if (menu) { menu.hidden = true; curBtn.setAttribute('aria-expanded', 'false'); }
    if (useSheet && a.hasAttribute('data-sheet')) return openSheet();
    if (a.getAttribute('href') === '#intro') return openBooth();
    const t = $(a.getAttribute('href')); if (t) go(t);
  }));
  const liftTop = $('.lift__top'); if (liftTop) liftTop.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));
  const evtBar = $('.evt__bar');
  // booth bar: opens the floor plan right below it, click again to fold it back — no jump
  const evtDrop = $('#evtDrop');
  if (evtBar && evtDrop) evtBar.addEventListener('click', e => {
    e.preventDefault();
    const slot = $('.evt__map', evtDrop);
    if (slot && !slot.firstChild) {
      const s = booth('.ev4__svg');
      // crop the copy to the hall outline, so the heading lines up with its top edge and the button with its bottom edge
      if (s) { const c = s.cloneNode(true); c.setAttribute('viewBox', '23 23 754 408'); c.style.overflow = 'visible'; slot.append(c); }
    }
    const open = !evtDrop.classList.contains('is-open');
    evtDrop.classList.toggle('is-open', open); evtBar.classList.toggle('is-open', open);
    evtBar.setAttribute('aria-expanded', String(open));
  });
  // 展会信息 (tabs/lift): scroll to the booth bar and unfold the floor plan there
  function openBooth() {
    if (!evtBar) return;
    scrollTo({ top: evtBar.getBoundingClientRect().top + scrollY - 120, behavior: 'smooth' });
    if (!evtDrop.classList.contains('is-open')) setTimeout(() => evtBar.click(), 380);
  }
  // the bar toggles itself; also wiring it to openBooth re-opened it right after it was closed
  $$('a[href="#intro"]').forEach(a => { if (!a.classList.contains('evt__bar') && !a.closest('#lift, .nav__links, .nav__menu') && !(useSheet && a.hasAttribute('data-sheet'))) a.addEventListener('click', e => { e.preventDefault(); openBooth(); }); });
  if (curBtn) {
    curBtn.addEventListener('click', e => { e.stopPropagation(); menu.hidden = !menu.hidden; curBtn.setAttribute('aria-expanded', String(!menu.hidden)); });
    document.addEventListener('click', e => { if (!menu.hidden && !e.target.closest('.nav__cur')) { menu.hidden = true; curBtn.setAttribute('aria-expanded', 'false'); } });
  }
  addEventListener('scroll', () => requestAnimationFrame(spy), { passive: true });
  addEventListener('resize', () => { cur = undefined; spy(); });
  document.addEventListener('langchange', () => { cur = undefined; spy(); });
  addEventListener('load', () => { cur = undefined; spy(); });
  spy();

  /* elevator: floors above the current one read as passed */
  if (lift) {
    const foot = $('footer');
    const past = () => {
      const k = liftLinks.findIndex(x => x.classList.contains('is-active')); liftLinks.forEach((x, i) => { x.classList.toggle('is-past', i < k); x.dataset.d = k < 0 ? 9 : Math.min(3, Math.abs(i - k)); });
      // step aside before the dark footer slides under it
      const lb = lift.getBoundingClientRect(); lift.classList.toggle('is-away', mode !== 'tabs' && !!foot && foot.getBoundingClientRect().top < lb.bottom + 24);
      if (pill) {
        // tabs are the five floors 01–05 (展会信息 and booking live on the green button / booth drawer); below 05 the last tab stays lit
        const at = ids.indexOf((liftLinks[k] || {}).hash ? liftLinks[k].hash.slice(1) : '');
        const fl = x => x.hash === '#intro' ? ids.indexOf('book') : ids.indexOf(x.hash.slice(1)); // 展会信息 lives in the booth drawer now; it lights at the end of the page
        const a = tabLinks.filter(x => fl(x) <= at).pop();
        tabLinks.forEach(x => x.classList.toggle('is-on', x === a)); lift.classList.toggle('has-on', !!a);
        if (!a) return; pill.style.width = a.offsetWidth + 'px'; pill.style.transform = `translateX(${a.offsetLeft}px)`;
        // keep the current tab in view when the row scrolls sideways (narrow screens)
        if (lift.scrollWidth > lift.clientWidth) lift.scrollTo({ left: a.offsetLeft - (lift.clientWidth - a.offsetWidth) / 2, behavior: 'smooth' }); }
    };
    const pill = mode === 'tabs' ? Object.assign(document.createElement('i'), { className: 'lift__pill' }) : null;
    const tabLinks = liftLinks.filter(x => !['#intro', '#book'].includes(x.hash));   // tabs = the five floors 01–05
    if (mode === 'tabs') liftLinks.forEach(x => { if (!tabLinks.includes(x)) x.hidden = true; });
    if (pill) { lift.prepend(pill); addEventListener('resize', past); document.addEventListener('langchange', () => setTimeout(past, 0)); }
    addEventListener('scroll', () => requestAnimationFrame(past), { passive: true }); past();
  }

  /* ---------- Elevator (draft K): left ticks, open on hover ---------- */
  const elev = $('#elev');
  if (elev) {
    const ea = [...$$('a', elev)], eSecs = ea.map(a => document.getElementById(a.getAttribute('href').slice(1)));
    ea.forEach(a => a.addEventListener('click', e => { e.preventDefault(); const t = $(a.getAttribute('href')); if (t) go(t); }));
    // something dark under the column (a dark card, the footer): step aside
    const darkAt = (x, y) => {
      for (const el of document.elementsFromPoint(x, y)) {
        if (elev.contains(el) || el.id === 'contours') continue;
        const m = getComputedStyle(el).backgroundColor.match(/[\d.]+/g);
        if (!m || (m[3] !== undefined && +m[3] < .5)) continue;
        return (.299 * m[0] + .587 * m[1] + .114 * m[2]) < 110;
      }
      return false;
    };
    let ek;
    const espy = () => {
      const past = !heroEl || heroEl.getBoundingClientRect().bottom < innerHeight * .5;
      elev.classList.toggle('is-on', past);
      const r = elev.getBoundingClientRect(), x = r.left + 20;
      elev.classList.toggle('is-away', past && !elev.matches(':hover') && [r.top + 8, r.top + r.height / 2, r.bottom - 8].some(y => darkAt(x, y)));
      const line = innerHeight * .42; let k = -1;
      eSecs.forEach((sec, i) => { if (sec && sec.getBoundingClientRect().top <= line) k = i; });
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) k = ea.length - 1;
      if (k === ek) return; ek = k;
      ea.forEach((a, i) => { a.classList.toggle('is-active', i === k); a.classList.toggle('is-past', i < k); if (i === k) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    };
    addEventListener('scroll', () => requestAnimationFrame(espy), { passive: true });
    addEventListener('resize', espy); espy();
    const eTop = $('.elev__top', elev); if (eTop) eTop.addEventListener('click', () => { scrollTo({ top: 0, behavior: 'smooth' }); eTop.blur(); });
  }

  /* ---------- Reading progress: thin line along the bottom of the top nav ---------- */
  const navBar = $('.nav__bar');
  if (navBar) {
    const prog = () => { const max = document.documentElement.scrollHeight - innerHeight; navBar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, scrollY / max) : 0) + ')'; };
    addEventListener('scroll', () => requestAnimationFrame(prog), { passive: true });
    addEventListener('resize', prog); prog();
  }

  /* ---------- Reveal: titles slide up from behind a mask, blocks rise in one after another ---------- */
  // Titles get an inner .rv-in wrapper (the text nodes are moved, not rewritten, so i18n still finds them).
  // every heading gets the entrance — card and panel titles too, not only the floor titles
  $$('.ft__card h3, .evt__h, .ev4__title, main h2, main h3').forEach(h => { if (!h.closest('.reveal, [data-scrub]') && !h.querySelector('.reveal')) h.classList.add('reveal'); });
  // A title broken with <br> becomes one sliding line per row, each a beat after the one above.
  $$('.reveal').forEach(el => {
    if (el.querySelector(':scope > .rv-in')) return;
    const lines = [[]];
    [...el.childNodes].forEach(n => { if (n.nodeName === 'BR') lines.push([]); else lines[lines.length - 1].push(n); });
    el.textContent = '';
    lines.filter(l => l.some(n => n.nodeType !== 3 || n.textContent.trim())).forEach((l, i) => {
      const w = document.createElement('span'); w.className = 'rv-in'; w.dataset.line = i;
      l.forEach(n => w.appendChild(n)); el.appendChild(w);
    });
  });
  // Delay: explicit data-delay, else the element's place among its revealing siblings (a row of cards cascades).
  [...$$('.reveal'), ...$$('.fade-up')].forEach(el => {
    let d = el.dataset.delay ? +el.dataset.delay : [...el.parentElement.children].filter(c => c.matches('.fade-up')).indexOf(el);
    el.style.setProperty('--rv-d', Math.max(0, Math.min(d, 5)) * 90 + 'ms');
  });
  $$('.reveal > .rv-in[data-line]').forEach(w => {
    const base = parseFloat(w.parentElement.style.getPropertyValue('--rv-d')) || 0;
    w.style.setProperty('--rv-d', base + (+w.dataset.line) * 120 + 'ms');
  });
  // Once it has arrived, drop the reveal styles so hovers and later transitions run without the delay.
  const settle = el => el.addEventListener('transitionend', function f(e) {
    if (e.target !== el && !e.target.classList.contains('rv-in')) return;
    if (e.propertyName !== 'transform') return;
    el.removeEventListener('transitionend', f);
    if (el.classList.contains('fade-up')) { el.classList.remove('fade-up', 'is-in'); el.style.removeProperty('--rv-d'); }   // back to its own styles
    else el.classList.add('rv-done');   // titles: lift the mask so descenders and hovers are never clipped
  });
  const revObs = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('is-in'); settle(e.target); revObs.unobserve(e.target);
  }), { threshold: 0, rootMargin: '0px 0px -8% 0px' });
  // the cover's entrance waits for the opening: it starts when the lines are two-thirds in (intro.js fires 'herogo')
  const heroWait = document.documentElement.classList.contains('intro-hold');
  const heroObserve = el => heroWait ? addEventListener('herogo', () => { el.classList.add('is-in'); settle(el); }, { once: true }) : revObs.observe(el);
  $$('.fade-up').forEach(el => el.closest('.hero') ? heroObserve(el) : revObs.observe(el));
  // Titles play their entrance every time they come into view (a little way up from the bottom edge,
  // so you actually see it), and reset once they've left the screen completely.
  const titleObs = new IntersectionObserver(es => es.forEach(e => {
    const el = e.target;
    if (e.isIntersecting && !el.classList.contains('is-in')) { el.classList.add('is-in'); settle(el); }
  }), { threshold: 0, rootMargin: '0px 0px -14% 0px' });
  const titleOut = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) e.target.classList.remove('is-in', 'rv-done');
  }), { threshold: 0 });
  $$('.reveal').forEach(el => { if (el.closest('.hero')) { heroObserve(el); return; } titleObs.observe(el); titleOut.observe(el); });

  /* ---------- Hero typing prompt ---------- */
  const PROMPTS = {
    // all about the chair on the cover, so the words match the picture
    en: ['Make a wavy chair, ready to print.', 'Wavy chair, scaled to fit a 25 cm bed.', 'Make the backrest a lattice.', 'Split the chair so it prints without supports.'],
    zh: ['一把波浪形的椅子，直接能打印。', '波浪椅，缩到 25 厘米的打印板能放下。', '把靠背做成镂空网格。', '把椅子拆开，打印不用加支撑。'],
  };
  const prompts = () => PROMPTS[document.documentElement.lang === 'en' ? 'en' : 'zh'];
  const typed = $('#typed');
  let typeRun = 0;
  async function typeLoop(id, i = 0) {
    const list = prompts(), t = list[i % list.length];
    for (let k = 1; k <= t.length; k++) { if (id !== typeRun) return; typed.textContent = t.slice(0, k); await wait(38 + Math.random() * 40); }
    await wait(2200);
    for (let k = t.length; k >= 0; k--) { if (id !== typeRun) return; typed.textContent = t.slice(0, k); await wait(14); }
    await wait(300); if (id === typeRun) typeLoop(id, i + 1);
  }
  const startTyping = () => { typeRun++; if (reduce) typed.textContent = prompts()[0]; else typeLoop(typeRun); };
  startTyping();
  document.addEventListener('langchange', startTyping);
  function wait(ms) { return new Promise(r => setTimeout(r, ms)); }

  /* ---------- Hero: keep the whole build plate on screen at any width ---------- */
  // The plate's right corner sits at ~97% of the image width. Measure it and slide the image
  // left (CSS `translate`, which stacks on top of the existing transform) just enough.
  const fitHero = () => {
    const img = $('#heroImg'); if (!img) return;
    img.style.setProperty('--hx', '0px'); img.style.setProperty('--hs', '1');   // printer keeps its size
    if (matchMedia('(max-width: 960px)').matches) return;
    const tr = img.style.transition; img.style.transition = 'none';
    const vw = document.documentElement.clientWidth;
    const p = $('.hero__prompt')?.getBoundingClientRect(); const copyR = (p ? p.right : 0) + 24;
    const r = img.getBoundingClientRect();
    // slide left so the plate stays on screen (its last few % fade out softly), but not under the prompt
    let dx = Math.min(0, vw - 8 - r.right);
    if (r.left + dx < copyR) dx = Math.min(0, copyR - r.left);
    img.style.setProperty('--hx', `${Math.round(dx)}px`);
    // fade the plate out just before the screen edge, so it eases off instead of being sliced
    const end = Math.min(100, (vw - 4 - (r.left + dx)) / r.width * 100);
    img.style.setProperty('--fade-end', end.toFixed(2) + '%');
    img.style.setProperty('--fade-start', Math.max(0, end - 7).toFixed(2) + '%');
    void img.offsetWidth; img.style.transition = tr;
  };
  fitHero(); addEventListener('resize', fitHero); addEventListener('load', fitHero);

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
  $('#icsBtn')?.addEventListener('click', () => {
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
  const heroCopy = $('.hero__copy'), heroVis = $('.hero__visual'), sheetS = sheets.map(() => -1); let heroHp = -1;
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
    // (transforms are written straight onto the elements, not through inherited CSS variables:
    //  a variable on a big section restyles its whole subtree every scroll frame)
    const hp = clamp01(y / (vh * .9));
    if (hp !== heroHp) {
      heroHp = hp;
      if (heroCopy) { heroCopy.style.transform = hp ? `translate3d(0,${(hp * 60).toFixed(1)}px,0)` : ''; heroCopy.style.opacity = hp ? Math.max(0, 1 - hp * 1.1).toFixed(3) : ''; }
      if (heroVis) heroVis.style.transform = hp ? `translate3d(0,${(hp * -40).toFixed(1)}px,0) scale(${(1 + hp * .06).toFixed(4)})` : '';
    }
    // sheets grow from 94% to full size as they enter (only while near the screen)
    sheets.forEach((s, i) => {
      const top = s.getBoundingClientRect().top;
      if (top > vh * 1.2 && sheetS[i] === 0.94) return;
      const p = clamp01((vh - top) / (vh * .7)), v = p >= 1 ? 1 : +(0.94 + p * 0.06).toFixed(4);
      if (v !== sheetS[i]) { sheetS[i] = v; s.style.transform = v === 1 ? 'none' : `scale(${v})`; }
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
  $('#passAgain')?.addEventListener('click', () => { pass.hidden = true; form.hidden = false; });   // button removed; kept harmless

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

/* Floor numbers: each floor title gets its number drawn as a little contour map —
   the digits with two evenly spaced outlines around them, in the background's line colour.
   When the floor scrolls into view the number rises in with the title, its outline draws and the rings ripple out. */
(() => {
  const NS = 'http://www.w3.org/2000/svg', SIZE = 56, RINGS = 2, GAP = 9;
  const pad = RINGS * GAP + 4, w = SIZE * 1.25 + pad * 2, h = SIZE * .95 + pad * 2;
  const boxes = [...document.querySelectorAll('.flr__n')];
  boxes.forEach(box => {
    const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const tx = (parent, cls, sw) => { const t = document.createElementNS(NS, 'text');
      Object.entries({ x: w / 2, y: h / 2 + SIZE * .36, 'text-anchor': 'middle', 'font-size': SIZE, 'stroke-width': sw, class: cls })
        .forEach(([k, v]) => t.setAttribute(k, v));
      t.textContent = box.dataset.n; parent.appendChild(t); };
    for (let k = RINGS; k >= 1; k--) {   // outer ring first; each ring = a wide line stroke with a slightly narrower page-colour stroke on top
      const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'flr__ring flr__ring--' + k);
      tx(g, 'flr__line', k * GAP * 2 + 1); tx(g, 'flr__gap', k * GAP * 2 - 1); s.appendChild(g); }
    tx(s, 'flr__digit', 3.2);   // painted stroke-then-fill (CSS), so only the outer half shows and overlapping contours inside a glyph (the 4) stay hidden
    box.appendChild(s);
  });
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) { boxes.forEach(b => b.classList.add('is-in')); return; }
  document.documentElement.classList.add('flr-anim');
  // same trigger as the title's .reveal (its parent, threshold .1); plays every time the floor scrolls in:
  // once the header has fully left the screen the number resets (no transition), ready to draw again
  const io = new IntersectionObserver(es => es.forEach(e => {
    const n = e.target.querySelector('.flr__n');
    if (e.intersectionRatio >= .1 && !n.classList.contains('is-in')) n.classList.add('is-in');
    else if (!e.isIntersecting) n.classList.remove('is-in');
  }), { threshold: [0, .1] });
  boxes.forEach(b => io.observe(b.closest('.sec__head')));
})();

/* slicers: clicking a slicer shows its own interface screenshot on the left
   (Bambu: Meshy's send screenshot; Cura: supplied by us; others: vendor sites / wikis / Flathub / Meshy docs) */
(() => {
  const shot = document.querySelector('.spx2__shot');
  if (!shot) return;
  const imgs = [...shot.querySelectorAll('.spx2__real')], apps = [...document.querySelectorAll('.spx2__app')];
  apps.forEach(b => b.addEventListener('click', () => {
    apps.forEach(x => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', x === b); });
    const k = (b.dataset.hl || '').replace('shot:', '');
    imgs.forEach(i => i.classList.toggle('is-on', i.dataset.k === k));
  }));
})();
