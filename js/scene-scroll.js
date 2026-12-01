(() => {
  const sections = [...document.querySelectorAll('.section')];
  const hero = document.getElementById('hero');
  const source = hero?.querySelector('img.hero__avatar');
  const navPortrait = document.querySelector('.nav__portrait');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let raf = 0;
  let heroStart = null;
  let heroSize = 0;

  // One passive scroll listener and one shared animation frame for all scroll effects.
  const update = () => {
    raf = 0;
    const y = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    document.documentElement.style.setProperty('--page-progress', String(y / maxScroll));

    // Keep section effects in sync with the browser's native scroll position;
    // do not interpolate scrollY (that creates input lag and adds no visual smoothness).
    for (const section of sections) {
      const rect = section.getBoundingClientRect();
      const distance = (rect.top + rect.height * .5 - innerHeight * .5) / (innerHeight + rect.height);
      const progress = Math.max(-1, Math.min(1, distance));
      section.style.setProperty('--scene-progress', progress.toFixed(3));
      section.classList.toggle('section--near', Math.abs(progress) < .58);
    }

    if (!source || !navPortrait || reduceMotion) return;
    if (heroStart === null) {
      const rect = source.getBoundingClientRect();
      heroStart = rect.top + y;
      heroSize = rect.width;
    }

    const navRect = navPortrait.getBoundingClientRect();
    const range = Math.max(1, hero.offsetHeight * .9);
    const p = Math.max(0, Math.min(1, y / range));
    const eased = p * p * (3 - 2 * p);
    const size = heroSize + (navRect.width - heroSize) * eased;
    const x0 = source.getBoundingClientRect().left;
    const y0 = heroStart - y;
    const x = x0 + (navRect.left - x0) * eased;
    const top = y0 + (navRect.top - y0) * eased;
    const scale = size / Math.max(1, heroSize);
    const fade = Math.max(0, Math.min(1, (p - .68) / .32));

    // Animate compositor-friendly transform/opacity only; avoid animating width/height.
    flight.style.transform = 'translate3d(' + x + 'px,' + top + 'px,0) scale(' + scale + ')';
    flight.style.opacity = String(1 - fade);
    source.style.opacity = String(1 - Math.min(1, p / .78));
    navPortrait.style.opacity = String(Math.max(0, Math.min(1, (p - .78) / .18)));
  };

  let flight = null;
  if (source && navPortrait && !reduceMotion) {
    flight = source.cloneNode(false);
    flight.removeAttribute('id');
    flight.className = 'scroll-portrait-flight';
    flight.alt = '';
    flight.style.width = heroSize ? heroSize + 'px' : '';
    flight.style.height = heroSize ? heroSize + 'px' : '';
    flight.style.transformOrigin = 'top left';
    document.body.appendChild(flight);
    const rect = source.getBoundingClientRect();
    heroStart = rect.top + window.scrollY;
    heroSize = rect.width;
    flight.style.width = heroSize + 'px';
    flight.style.height = heroSize + 'px';
    flight.style.transform = 'translate3d(' + rect.left + 'px,' + rect.top + 'px,0) scale(1)';
    flight.style.opacity = '1';
    source.style.opacity = '0';
  } else if (navPortrait) {
    navPortrait.style.opacity = '1';
  }

  const request = () => {
    if (!raf) raf = requestAnimationFrame(update);
  };
  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', () => {
    heroStart = null;
    request();
  }, { passive: true });
  addEventListener('autoscrollstart', request);
  addEventListener('autoscrollstop', request);
  request();
})();
