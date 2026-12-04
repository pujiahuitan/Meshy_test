/* Smooth wheel scrolling (the Lenis-style feel of the motion sites): a mouse-wheel notch no longer
   jumps the page 100px at once — it moves a target, and the page eases toward it (~10% of the way
   per frame, frame-rate independent), so notches blend into one continuous glide.
   - Native scrolling is untouched for touch, keyboard, the scrollbar, anchor links and
     scrollTo() calls: if anything else moves the page, we let go and follow it.
   - Inner scrollers (drawers, lists, the horizontal rails) and the 3D viewer keep their own wheel.
   - Off with reduced motion, while the opening plays, or while a drawer locks the page.
   ?smooth=0 turns it off for comparison. */
(() => {
  const root = document.documentElement;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (new URLSearchParams(location.search).get('smooth') === '0') return;

  const LERP = 0.1;                 // share of the remaining distance per 60fps frame
  let target = scrollY, cur = scrollY, set = -1, running = false, last = 0;
  const maxY = () => root.scrollHeight - innerHeight;
  const locked = () => root.classList.contains('intro-on') || root.style.overflow === 'hidden' || document.body.style.overflow === 'hidden';

  // can this element (or one above it) still scroll in the wheel's direction? then it gets the wheel
  function innerScroller(el, dx, dy) {
    for (; el && el !== document.body && el !== root; el = el.parentElement) {
      const cs = getComputedStyle(el);
      if (dy && /(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 1) {
        if (dy < 0 ? el.scrollTop > 0 : el.scrollTop + el.clientHeight < el.scrollHeight - 1) return true;
      }
      if (dx && /(auto|scroll)/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 1) {
        if (dx < 0 ? el.scrollLeft > 0 : el.scrollLeft + el.clientWidth < el.scrollWidth - 1) return true;
      }
    }
    return false;
  }

  function frame(now) {
    const dt = Math.min(64, now - (last || now - 16.7)); last = now;
    // someone else moved the page (anchor jump, scrollTo, scrollbar drag, keyboard): follow them
    if (set >= 0 && Math.abs(scrollY - set) > 2) { stop(); return; }
    const k = 1 - Math.pow(1 - LERP, dt / 16.7);
    cur += (target - cur) * k;
    if (Math.abs(target - cur) < 0.5) cur = target;
    set = Math.round(cur * 2) / 2;
    window.scrollTo({ top: set, behavior: 'instant' });
    set = scrollY;                       // what the browser actually applied (it rounds / clamps)
    if (cur === target) { running = false; set = -1; return; }
    requestAnimationFrame(frame);
  }
  function stop() { running = false; set = -1; target = cur = scrollY; }

  addEventListener('wheel', e => {
    if (e.ctrlKey || e.defaultPrevented || locked()) return;       // pinch-zoom, 3D viewer, drawer open
    let dy = e.deltaY, dx = e.deltaX;
    if (Math.abs(dx) > Math.abs(dy)) return;                         // sideways: leave it to rails / the browser
    if (e.deltaMode === 1) dy *= 40; else if (e.deltaMode === 2) dy *= innerHeight;
    if (innerScroller(e.target instanceof Element ? e.target : null, 0, dy)) return;
    e.preventDefault();
    if (!running) { target = cur = scrollY; }
    target = Math.max(0, Math.min(maxY(), target + dy));
    if (!running) { running = true; last = 0; set = scrollY; requestAnimationFrame(frame); }
  }, { passive: false });

  // any input that scrolls natively cancels the glide so the two never fight
  ['keydown', 'pointerdown', 'touchstart'].forEach(t => addEventListener(t, () => { if (running) stop(); }, { passive: true }));
  addEventListener('resize', () => { if (running) target = Math.min(target, maxY()); });
})();
