(() => {
  const sections = [...document.querySelectorAll('.section')];
  let raf = 0;

  // Update section proximity for subtle scroll-reactive lighting.
  const update = () => {
    raf = 0;
    const y = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    document.documentElement.style.setProperty('--page-progress', String(y / maxScroll));

    for (const section of sections) {
      const rect = section.getBoundingClientRect();
      const distance = (rect.top + rect.height * .5 - innerHeight * .5) / (innerHeight + rect.height);
      const progress = Math.max(-1, Math.min(1, distance));
      section.style.setProperty('--scene-progress', progress.toFixed(3));
      section.classList.toggle('section--near', Math.abs(progress) < .58);
    }
  };

  const request = () => {
    if (!raf) raf = requestAnimationFrame(update);
  };
  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', request, { passive: true });
  request();
})();
