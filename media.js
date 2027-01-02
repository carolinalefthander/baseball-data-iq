// Real clips on the page. They play silently while on screen, a tap pauses them, and the button turns the sound on.
const clip = (file, about) => `<div class="clip"><video src="assets/${file}.mp4" poster="assets/${file}.jpg" muted loop playsinline preload="none" tabindex="0" aria-label="${about}"></video><button type="button" class="sound">Sound on</button></div>`;
const watchClips = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const seen = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: on }) => { if (!on) v.pause(); else if (!calm && !v.dataset.held) v.play().catch(() => {}); }), { threshold: .5 });
  const flip = v => { if (v.paused) { delete v.dataset.held; v.play().catch(() => {}); } else { v.dataset.held = '1'; v.pause(); } };
  document.addEventListener('click', e => {
    if (e.target.matches('.clip video')) flip(e.target);
    if (!e.target.matches('.sound')) return;
    const v = e.target.previousElementSibling, on = v.muted;
    document.querySelectorAll('.clip video').forEach(x => { x.muted = true; if (x.nextElementSibling) x.nextElementSibling.textContent = 'Sound on'; });
    v.muted = !on; e.target.textContent = on ? 'Sound off' : 'Sound on'; if (on && v.paused) flip(v);
  });
  document.addEventListener('keydown', e => { if (e.target.matches?.('.clip video') && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); flip(e.target); } });
  return box => box.querySelectorAll('.clip video').forEach(v => seen.observe(v));
})();
