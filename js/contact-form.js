(()=> {
  const trackCvDownload = () => {
    try {
      fetch('/api/analytics/intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventName: 'cv_download' }),
        keepalive: true,
        credentials: 'same-origin'
      }).catch(() => {});
    } catch {}
  };

  document.addEventListener('click', event => {
    const link = event.target.closest('a[download]');
    if (!link) return;
    try {
      const url = new URL(link.href, window.location.href);
      if (url.pathname.endsWith('/public/rijan-adhikari-cv.pdf')) trackCvDownload();
    } catch {}
  }, true);

  const f = document.getElementById('portfolio-contact-form');
  if (!f) return;
  const status = document.getElementById('contact-form-status');
  f.addEventListener('submit', async event => {
    event.preventDefault();
    const button = f.querySelector('button[type=submit]');
    button.disabled = true;
    button.textContent = 'Sending…';
    status.textContent = 'Sending your message…';
    status.dataset.state = 'pending';
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(f).entries()))
      });
      const data = await response.json();
      if (!response.ok) throw Error(data.error || 'Unable to send message');
      status.textContent = data.message || 'Message sent successfully.';
      status.dataset.state = 'success';
      window.SiteAudio?.speakSuccess();
      f.reset();
    } catch (error) {
      status.textContent = error.message;
      status.dataset.state = 'error';
    } finally {
      button.disabled = false;
      button.textContent = 'Send message ↗';
    }
  });
})();
