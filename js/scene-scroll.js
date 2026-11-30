(() => {
  const sections = [...document.querySelectorAll('.section')];
  if (!sections.length) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let targetScroll = scrollY;
  let currentScroll = targetScroll;
  let frame = 0;
  let autoScrolling = false;

  const measure = () => {
    const sectionProgress = sections.map(section => {
      const rect = section.getBoundingClientRect();
      const center = rect.top + (targetScroll - currentScroll) + rect.height / 2;
      const distance = (center - innerHeight / 2) / (innerHeight + rect.height);
      return { section, progress: Math.max(-1, Math.min(1, distance)) };
    });
    sectionProgress.forEach(({ section, progress }) => {
      section.style.setProperty('--scene-progress', progress.toFixed(3));
      section.classList.toggle('section--near', Math.abs(progress) < .58);
    });
    document.documentElement.style.setProperty('--page-progress', `${currentScroll / Math.max(1, document.documentElement.scrollHeight - innerHeight)}`);
  };

  const tick = () => {
    currentScroll += (targetScroll - currentScroll) * .1;
    measure();
    if (Math.abs(targetScroll - currentScroll) > .15) {
      frame = requestAnimationFrame(tick);
    } else {
      currentScroll = targetScroll;
      measure();
      frame = 0;
    }
  };

  const requestMeasure = () => {
    targetScroll = scrollY;
    if (reduced || autoScrolling) {
      currentScroll = targetScroll;
      measure();
      return;
    }
    if (!frame) frame = requestAnimationFrame(tick);
  };

  const startAutoScroll = () => {
    autoScrolling = true;
    targetScroll = currentScroll = scrollY;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    measure();
  };

  const stopAutoScroll = () => {
    autoScrolling = false;
    targetScroll = currentScroll = scrollY;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    measure();
  };

  addEventListener('scroll', requestMeasure, { passive: true });
  addEventListener('resize', requestMeasure, { passive: true });
  addEventListener('autoscrollstart', startAutoScroll);
  addEventListener('autoscrollstop', stopAutoScroll);
  requestMeasure();
})();


/* Scroll-linked shared-element portrait transition into the navigation bar. */
(() => {
  const init = () => {
    const hero = document.getElementById('hero');
    const source = hero?.querySelector('img.hero__avatar');
    const target = document.querySelector('.nav__portrait');
    if (!hero || !source || !target || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (target) target.style.opacity = '1';
      return;
    }
    const flight = source.cloneNode(false);
    flight.removeAttribute('id');
    flight.className = 'scroll-portrait-flight';
    flight.alt = '';
    document.body.appendChild(flight);
    source.style.opacity = '0';
    let scheduled = false;
    const update = () => {
      scheduled = false;
      const start = source.getBoundingClientRect();
      const end = target.getBoundingClientRect();
      const range = Math.max(1, hero.offsetHeight * 0.82);
      const progress = Math.max(0, Math.min(1, scrollY / range));
      const eased = progress * progress * (3 - 2 * progress);
      const size = start.width + (end.width - start.width) * eased;
      const x = start.left + (end.left - start.left) * eased + (start.width - size) / 2;
      const y = start.top + (end.top - start.top) * eased + (start.height - size) / 2;
      flight.style.width = size + 'px';
      flight.style.height = size + 'px';
      flight.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
      flight.style.opacity = String(1 - Math.max(0, (progress - .88) / .12));
      target.style.opacity = String(Math.max(0, Math.min(1, (progress - .82) / .18)));
    };
    const request = () => {
      if (!scheduled) { scheduled = true; requestAnimationFrame(update); }
    };
    addEventListener('scroll', request, { passive:true });
    addEventListener('resize', request, { passive:true });
    request();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once:true });
  else init();
})();
