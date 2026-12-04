(() => {
  const sections = [...document.querySelectorAll('.section')];
  const hero = document.getElementById('hero');
  const sourceFrame = hero?.querySelector('.hero-portrait-column .hero__avatar-frame');
  const sourceImage = sourceFrame?.querySelector('img.hero__avatar');
  const navPortrait = document.querySelector('.nav__portrait');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let raf = 0;
  let flight = null;

  const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));

  // Clone the whole portrait frame, not just the image. Keeping the real frame
  // dimensions avoids the old width-for-height calculation that distorted it.
  if (sourceFrame && sourceImage && navPortrait && !reduceMotion) {
    const frameStyle = getComputedStyle(sourceFrame);
    flight = sourceFrame.cloneNode(true);
    flight.classList.add('scroll-portrait-flight');
    flight.setAttribute('aria-hidden', 'true');
    flight.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));

    const clonedImage = flight.querySelector('img');
    if (clonedImage) {
      clonedImage.alt = '';
      clonedImage.setAttribute('aria-hidden', 'true');
      clonedImage.removeAttribute('fetchpriority');
    }

    const setImportant = (name, value) => flight.style.setProperty(name, value, 'important');
    setImportant('position', 'fixed');
    setImportant('top', '0');
    setImportant('left', '0');
    setImportant('z-index', '10000');
    setImportant('display', 'block');
    setImportant('margin', '0');
    setImportant('min-width', '0');
    setImportant('max-width', 'none');
    setImportant('overflow', 'hidden');
    setImportant('pointer-events', 'none');
    setImportant('transform-origin', 'top left');
    setImportant('border', frameStyle.border);
    setImportant('border-radius', frameStyle.borderRadius);
    setImportant('background', frameStyle.background);
    setImportant('box-shadow', frameStyle.boxShadow);
    document.body.appendChild(flight);

    sourceFrame.style.opacity = '0';
    navPortrait.style.opacity = '0';
  } else if (navPortrait) {
    navPortrait.style.opacity = '1';
  }

  const update = () => {
    raf = 0;
    const y = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    document.documentElement.style.setProperty('--page-progress', String(y / maxScroll));

    // Keep section progress tied to native scrolling; avoid scroll interpolation.
    for (const section of sections) {
      const rect = section.getBoundingClientRect();
      const distance = (rect.top + rect.height * 0.5 - window.innerHeight * 0.5) /
        (window.innerHeight + rect.height);
      const progress = clamp(distance, -1, 1);
      section.style.setProperty('--scene-progress', progress.toFixed(3));
      section.classList.toggle('section--near', Math.abs(progress) < 0.58);
    }

    if (!flight || !sourceFrame || !navPortrait || !hero) return;

    const sourceRect = sourceFrame.getBoundingClientRect();
    const navRect = navPortrait.getBoundingClientRect();
    if (!sourceRect.width || !sourceRect.height || !navRect.width || !navRect.height) return;

    const range = Math.max(1, hero.offsetHeight * 0.88);
    const progress = clamp(y / range);
    const eased = progress * progress * (3 - 2 * progress);

    // Scale X and Y independently so a portrait frame lands precisely inside
    // the square navigation thumbnail without changing the source layout.
    const scaleX = navRect.width / sourceRect.width;
    const scaleY = navRect.height / sourceRect.height;
    const x = sourceRect.left + (navRect.left - sourceRect.left) * eased;
    const top = sourceRect.top + (navRect.top - sourceRect.top) * eased;
    const fade = clamp((progress - 0.72) / 0.28);

    flight.style.width = sourceRect.width + 'px';
    flight.style.height = sourceRect.height + 'px';
    flight.style.transform = 'translate3d(' + x + 'px,' + top + 'px,0) scale(' + scaleX + ',' + scaleY + ')';
    flight.style.opacity = String(1 - fade);
    flight.style.borderRadius = progress > 0.76 ? '50%' : getComputedStyle(sourceFrame).borderRadius;
    navPortrait.style.opacity = String(fade);
  };

  const request = () => {
    if (!raf) raf = window.requestAnimationFrame(update);
  };

  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request, { passive: true });
  window.addEventListener('orientationchange', request, { passive: true });
  window.addEventListener('autoscrollstart', request);
  window.addEventListener('autoscrollstop', request);
  request();
})();
