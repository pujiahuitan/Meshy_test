/* Opening animation, page side. The lines themselves are the site background (js/contours.js):
   they push in from beyond the screen and settle around the chair, so the opening flows straight
   into the page. This file follows the lines rather than its own clock: when contours.js says the lines
   are two-thirds in ('introreveal') the cover content starts its entrance (title lines rise one by one,
   then the prompt, the printer, the nav and the floor tabs — see css/site.css), and at 'introdone'
   scrolling is unlocked. Fallback timers cover the case where the background never runs.
   Plays on every load (refresh included); not with reduced motion or a #hash deep link.
   ?intro=1 forces it, ?intro=0 skips it (decided by the inline script in <head>). */
(() => {
  const root = document.documentElement;
  if (!root.classList.contains('intro-on')) return;
  let done = false;
  const reveal = () => { if (root.classList.contains('intro-hold')) { root.classList.remove('intro-hold'); dispatchEvent(new Event('herogo')); } };
  const finish = () => { if (done) return; done = true; reveal(); setTimeout(() => root.classList.remove('intro-on'), 900); };
  addEventListener('introreveal', reveal, { once: true });
  addEventListener('introdone', finish, { once: true });
  const t1 = setTimeout(reveal, 5000), t2 = setTimeout(finish, 6000);   // safety net
  const skip = () => { clearTimeout(t1); clearTimeout(t2); dispatchEvent(new Event('introskip')); finish(); };
  addEventListener('wheel', skip, { once: true, passive: true });
  addEventListener('touchstart', skip, { once: true, passive: true });
  addEventListener('keydown', skip, { once: true });
  addEventListener('pointerdown', skip, { once: true });
})();
