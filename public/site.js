/* Optional interaction enhancements; the diagram and links work without JS. */
(() => {
  const panel = document.querySelector('.network-panel');
  const button = document.querySelector('#motion-control');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (panel && button) {
    let paused = motion.matches;
    const sync = () => {
      panel.classList.toggle('is-paused', paused);
      button.setAttribute('aria-pressed', String(paused));
      button.textContent = paused ? 'Resume motion' : 'Pause motion';
      button.hidden = motion.matches;
    };
    button.addEventListener('click', () => { paused = !paused; sync(); });
    motion.addEventListener('change', () => { paused = motion.matches; sync(); });
    sync();
  }
  const nav = [...document.querySelectorAll('.nav nav a[href^="#"]')];
  const sections = nav.map(a => document.querySelector(a.hash)).filter(Boolean);
  if (sections.length) {
    let scheduled = false;
    function update() {
      const threshold = (document.querySelector('.site-header')?.offsetHeight || 0) + 90;
      const current = sections.filter(s => s.getBoundingClientRect().top <= threshold).pop();
      nav.forEach(a => {
        if (current && a.hash === '#' + current.id) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      });
      scheduled = false;
    }
    const queue = () => { if (!scheduled) { scheduled = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', queue, { passive:true });
    window.addEventListener('resize', queue);
    update();
  }
})();
