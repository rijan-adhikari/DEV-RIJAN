(() => {
  const hero = document.getElementById('hero');
  const stage = document.querySelector('.hero-car-stage');
  const car = document.querySelector('.hero-car-stage__image');
  const portrait = document.querySelector('.about-profile__portrait img');
  const portraitFrame = document.querySelector('.about-profile__portrait');
  if (!hero || !stage || !car) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  let frame = 0;
  let pointerX = 0;
  let pointerY = 0;
  let scrollY = window.scrollY || 0;

  const paint = () => {
    frame = 0;
    const rect = hero.getBoundingClientRect();
    const progress = Math.max(0, Math.min(1, -rect.top / Math.max(1, rect.height)));
    const x = reduced || coarse ? 0 : pointerX * 12;
    const y = reduced ? 0 : progress * 92 + pointerY * 8;
    const scale = reduced ? 1 : 1.04 + progress * .075;
    stage.style.setProperty('--car-x', x.toFixed(1) + 'px');
    stage.style.setProperty('--car-y', (-y).toFixed(1) + 'px');
    stage.style.setProperty('--car-scale', scale.toFixed(3));
    stage.style.opacity = String(Math.max(.12, 1 - progress * 1.35));
  };
  const schedule = () => { if (!frame) frame = requestAnimationFrame(paint); };
  if (!reduced && !coarse) {
    hero.addEventListener('pointermove', event => {
      const bounds = hero.getBoundingClientRect();
      pointerX = (event.clientX - bounds.left) / Math.max(1, bounds.width) - .5;
      pointerY = (event.clientY - bounds.top) / Math.max(1, bounds.height) - .5;
      schedule();
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { pointerX = 0; pointerY = 0; schedule(); });
  }
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule, { passive: true });
  schedule();

  if (portrait && portraitFrame) {
    const revealPortrait = () => {
      if (portrait.complete && portrait.naturalWidth > 0) portraitFrame.classList.add('has-photo');
    };
    portrait.addEventListener('load', revealPortrait, { once: true });
    portrait.addEventListener('error', () => portraitFrame.classList.remove('has-photo'), { once: true });
    revealPortrait();
  }
})();
