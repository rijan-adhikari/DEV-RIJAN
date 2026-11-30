(() => {
  const stage = document.querySelector('.hero-cyber-stage');
  const image = stage?.querySelector('.hero-cyber-stage__image');
  if (!stage || !image || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let ticking = false;
  const update = () => {
    const rect = stage.getBoundingClientRect();
    const progress = Math.max(-1, Math.min(1, -rect.top / Math.max(rect.height, 1)));
    image.style.transform = 'scale(1.06) translate3d(0,' + (progress * 34).toFixed(1) + 'px,0)';
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();
})();