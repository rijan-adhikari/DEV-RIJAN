(() => {
  const sections = [...document.querySelectorAll('.section')];
  const navPortrait = document.querySelector('.nav__portrait');
  let raf = 0;
  const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));

  // The hero portrait remains in one stable center column. The navigation
  // thumbnail is an independent, always-visible brand mark: no cloned image
  // is overlaid on the hero, so duplicate/ghost portraits cannot appear.
  if (navPortrait) navPortrait.style.opacity = '1';

  const update = () => {
    raf = 0;
    const y = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    document.documentElement.style.setProperty('--page-progress', String(y / maxScroll));
    for (const section of sections) {
      const rect = section.getBoundingClientRect();
      const distance = (rect.top + rect.height * 0.5 - window.innerHeight * 0.5) /
        (window.innerHeight + rect.height);
      const progress = clamp(distance, -1, 1);
      section.style.setProperty('--scene-progress', progress.toFixed(3));
      section.classList.toggle('section--near', Math.abs(progress) < 0.58);
    }
  };
  const request = () => { if (!raf) raf = window.requestAnimationFrame(update); };
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request, { passive: true });
  window.addEventListener('orientationchange', request, { passive: true });
  request();
})();
