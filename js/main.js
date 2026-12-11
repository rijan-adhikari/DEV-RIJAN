(() => {
  const data = SITE_DATA;
  const text = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value; };
  const safeUrl = (value, allowMailto = true) => {
    if (typeof value !== 'string' || !value.trim()) return '';
    const candidate = value.trim();
    if (candidate.startsWith('#') || candidate.startsWith('/') || candidate.startsWith('./') || candidate.startsWith('../') || !/^[a-z][a-z0-9+.-]*:/i.test(candidate)) return candidate;
    try {
      const parsed = new URL(candidate, window.location.href);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:' || (allowMailto && (parsed.protocol === 'mailto:' || parsed.protocol === 'tel:'))) return candidate;
    } catch (error) {}
    return '';
  };
  const safeVideoUrl = value => {
    if (typeof value !== 'string') return '';
    try {
      const parsed = new URL(value);
      return parsed.protocol === 'https:' && ['www.youtube.com', 'youtube.com', 'www.youtube-nocookie.com'].includes(parsed.hostname) && parsed.pathname.startsWith('/embed/') && /^[A-Za-z0-9_-]+$/.test(parsed.pathname.slice(7)) ? value : '';
    } catch (error) { return ''; }
  };
  const html = (id, value) => {
    const el = document.getElementById(id);
    if (!el) return;
    const template = document.createElement('template');
    template.innerHTML = String(value ?? '');
    const allowed = new Set(['ARTICLE','DIV','SPAN','P','H3','H4','A','BUTTON','UL','LI','STRONG','BR','I','SVG','PATH','RECT','CIRCLE']);
    template.content.querySelectorAll('*').forEach(node => {
      if (!allowed.has(String(node.tagName).toUpperCase())) { node.replaceWith(document.createTextNode(node.textContent || '')); return; }
      [...node.attributes].forEach(attribute => {
        const name = attribute.name.toLowerCase();
        const val = attribute.value.trim();
        if (name.startsWith('on') || ['srcdoc','action','formaction','srcset'].includes(name)) { node.removeAttribute(attribute.name); return; }
        if (['href','src','xlink:href'].includes(name)) {
          const checked = safeUrl(val, name !== 'src');
          if (!checked) node.removeAttribute(attribute.name);
          else node.setAttribute(attribute.name, checked);
        }
        if (name === 'data-video-url') {
          const checked = safeVideoUrl(val);
          if (!checked) node.removeAttribute(attribute.name);
          else node.setAttribute(attribute.name, checked);
        }
        if (name === 'style' && !/^--swatch:\\s*(var\\(--accent(?:-2)?\\)|#[0-9a-f]{3,8})\\s*;?$/i.test(val)) node.removeAttribute('style');
      });
      if (node.getAttribute('target') === '_blank') node.setAttribute('rel', 'noopener noreferrer');
    });
    el.replaceChildren(template.content);
  };
  text('nav-brand-text', data.identity.handle); text('hero-title', data.identity.name); text('hero-role', data.identity.title); text('hero-statement', data.identity.statement); text('github-username', `@${data.social.githubUsername}`); text('footer-year', new Date().getFullYear()); text('footer-name', data.identity.name);
  html('about-paragraphs', data.about.paragraphs.map(p => `<p>${p}</p>`).join(''));
  html('trait-list', data.about.traits.map(item => `<span>${item}</span>`).join(''));
  html('focus-list', data.about.currentFocus.map(item => `<div class="focus-item">${item}</div>`).join(''));
  html('stage-key', data.stageOrder.map((stage, index) => `<span style="--swatch: ${['var(--accent)','var(--accent-2)','#ff5c7a','#c084fc'][index] || '#b99aa6'}">${stage}</span>`).join(''));
  html('skill-groups', data.skillGroups.map(group => `<div class="skill-group"><h3>${group.group}</h3><div class="skill-list">${group.skills.map(skill => `<span class="skill-chip" title="${skill.stage}">${skill.name}</span>`).join('')}</div></div>`).join(''));
  text('lab-intro', data.cyberLab.intro); text('lab-exp-title', data.cyberLab.experience.title); text('lab-exp-desc', data.cyberLab.experience.description); text('lab-disclaimer', data.cyberLab.disclaimer);
  html('lab-tools', data.cyberLab.tools.map(tool => `
    <article class="tool-card">
      <div class="tool-card__head">
        <h3>${tool.name}</h3>
      </div>
      <p>${tool.use}</p>
      <div class="tool-card__actions">
        ${tool.link ? `<a class="tool-card__link" href="${tool.link}" target="_blank" rel="noopener">Official site ↗</a>` : ''}
        ${tool.videoEmbedUrl ? `<button class="tool-card__video" type="button" data-video-title="${tool.videoLabel || `${tool.name} tutorial`}" data-video-url="${tool.videoEmbedUrl}">Watch tutorial</button>` : ''}
      </div>
    </article>
  `).join(''));
  html('lab-tracks', (data.cyberLab.tracks || []).map(track => `
    <article class="tool-card lab-track-card">
      <div class="tool-card__head">
        <h3>${track.name}</h3>
      </div>
      <p>${track.objective}</p>
      <ul class="lab-track-card__topics">${track.topics.map(topic => `<li>${topic}</li>`).join('')}</ul>
      <div class="lab-track-card__meta">
        <span>Focus: ${track.tools.join(' · ')}</span>
        <span class="lab-track-card__status">Learning track</span>
      </div>
    </article>
  `).join(''));

  const labTools = document.getElementById('lab-tools');
  const videoModal = document.getElementById('video-modal');
  const videoFrame = document.getElementById('video-frame');
  const videoTitle = document.getElementById('video-modal-title');

  const closeVideoModal = () => {
    if (!videoModal || !videoFrame) return;
    videoModal.classList.remove('is-open');
    videoModal.setAttribute('aria-hidden', 'true');
    videoFrame.src = 'about:blank';
    if (videoTitle) videoTitle.textContent = 'Tutorial';
  };

  labTools?.addEventListener('click', event => {
    const trigger = event.target.closest('[data-video-url]');
    if (!trigger || !videoModal || !videoFrame) return;

    const url = safeVideoUrl(trigger.getAttribute('data-video-url'));
    const title = trigger.getAttribute('data-video-title') || 'Tutorial';
    if (!url) return;

    videoFrame.src = url;
    if (videoTitle) videoTitle.textContent = title;
    videoModal.classList.add('is-open');
    videoModal.setAttribute('aria-hidden', 'false');
  });

  videoModal?.addEventListener('click', event => {
    const target = event.target;
    if (target instanceof HTMLElement && (target.matches('[data-close-modal]') || target.closest('[data-close-modal]'))) {
      closeVideoModal();
    }
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && videoModal?.classList.contains('is-open')) {
      closeVideoModal();
    }
  });

  html('education-list', data.education.map((item, index) => `
    <article class="education-item">
      <div class="education-item__index">0${index + 1}</div>
      <div class="education-item__main">
        <div class="education-item__top"><span>${item.level}${item.program ? ` · ${item.program}` : ''}</span></div>
        <h3>${item.institution}</h3>
        <p>${item.location}</p>
        ${item.detail ? `<p class="education-item__detail">${item.detail}</p>` : ''}
        ${item.institutionUrl ? `<a class="education-link" href="${item.institutionUrl}" target="_blank" rel="noopener noreferrer">Explore institution <span>↗</span></a>` : ''}
      </div>
    </article>`).join(''));
  html('cert-list', data.certifications.map((item, index) => {
    const safeUrl = value => /^(https?:|\/|\.\/|[a-z0-9_-]+\/)/i.test(value || '') ? value : '';
    const file = safeUrl(item.file);
    const credential = safeUrl(item.credentialUrl);
    const actions = file || credential ? `<div class="cert-item__actions">${file ? `<a class="cert-action cert-action--view" href="${file}" target="_blank" rel="noopener noreferrer" aria-label="View ${item.name} certificate">VIEW CERTIFICATE <span>↗</span></a><a class="cert-action cert-action--download" href="${file}" download aria-label="Download ${item.name} certificate as PDF">DOWNLOAD CERTIFICATE <span>↓</span></a>` : ''}${credential ? `<a class="cert-action cert-action--verify" href="${credential}" target="_blank" rel="noopener noreferrer">VERIFY CREDENTIAL <span>↗</span></a>` : ''}</div>` : `<span class="cert-item__unlinked">BADGE RECORD · NO PDF ISSUED</span>`;
    return `<article class="cert-item">
      <div class="cert-item__top"><span>RECORD // ${String(index + 1).padStart(2, '0')}</span><span class="cert-item__type">${item.type}</span></div>
      <div class="cert-item__emblem" aria-hidden="true"><span>✳</span><i></i></div>
      <div class="cert-item__content"><h3>${item.name}</h3><p class="cert-item__issuer">${item.issuer}</p><p class="cert-item__date">ISSUED <strong>${item.date}</strong></p></div>
      <div class="cert-item__bottom">${actions}<span class="cert-item__seal">CREDENTIAL<br>ARCHIVE</span></div>
    </article>`;
  }).join(''));
  html('timeline-list', data.timeline.map((item, index) => `
    <article class="timeline__item mission-node">
      <div class="mission-node__marker" aria-hidden="true"><span>${String(index + 1).padStart(2, '0')}</span></div>
      <div class="mission-node__card">
        <div class="mission-node__top"><span>ROADMAP NODE // ${String(index + 1).padStart(2, '0')}</span><span>${index === data.timeline.length - 1 ? 'LONG-TERM OBJECTIVE' : 'MILESTONE'}</span></div>
        <h3>${item.stage}</h3>
        <p>${item.description}</p>
        <div class="mission-node__footer"><span>SEQUENCE ${String(index + 1).padStart(2, '0')} / ${String(data.timeline.length).padStart(2, '0')}</span><span class="mission-node__arrow" aria-hidden="true">↗</span></div>
      </div>
    </article>`).join(''));
  html('behind-screen-grid', data.behindScreen.map((item, index) => `
    <article class="behind-card">
      <div class="behind-card__top"><span>FIELD NOTE / 0${index + 1}</span><span>${item.area}</span></div>
      <div class="behind-card__glyph" aria-hidden="true">${['01','02','03','04'][index]}</div>
      <h3>${item.title}</h3>
      <p>${item.description}</p>
      <div class="behind-card__tools">${item.tools.map(tool => `<span>${tool}</span>`).join('')}</div>
    </article>`).join(''));
  html('interests-grid', data.interests.map(item => `<article class="interest-card"><h3>${item.name}</h3><p>${item.note}</p></article>`).join(''));
  const profile = document.getElementById('github-profile-link'); if (profile) { const url = safeUrl(data.social.github); if (url) profile.href = url; else profile.removeAttribute('href'); }
  const canonical = document.getElementById('canonical-url'); if (canonical && data.seo.url) { const url = safeUrl(data.seo.url, false); if (url) canonical.href = url; }
  const socialIcons = {
    GitHub: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.1c-3.1.68-3.76-1.32-3.76-1.32-.5-1.3-1.24-1.65-1.24-1.65-1.02-.7.08-.69.08-.69 1.13.08 1.73 1.16 1.73 1.16 1 .1.76 2.1 3.3 1.51.1-.74.4-1.25.7-1.54-2.48-.28-5.09-1.24-5.09-5.52 0-1.22.44-2.22 1.16-3-.12-.28-.5-1.43.11-2.98 0 0 .95-.3 3.05 1.15a10.6 10.6 0 0 1 5.55 0c2.1-1.45 3.04-1.15 3.04-1.15.61 1.55.23 2.7.12 2.98.72.78 1.15 1.78 1.15 3 0 4.3-2.61 5.23-5.1 5.5.4.35.75 1.02.75 2.06v3.05c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z"/></svg>',
    Facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 21v-8h2.7l.4-3.1h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.1H7.3V13h2.8v8h3.4Z"/></svg>',
    Instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle class="icon-fill" cx="17.5" cy="6.7" r="1.1"/></svg>',
    WhatsApp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 11.7a8.2 8.2 0 0 1-12.1 7.2L3 20l1.2-4.9a8.2 8.2 0 1 1 16-3.4Z"/><path d="M9 8.2c.2-.4.4-.4.7-.4h.5c.2 0 .3.1.4.4l.7 1.6c.1.2 0 .4-.1.6l-.5.6c-.2.2-.2.3 0 .6.4.7 1 1.3 1.7 1.7.3.2.4.2.6 0l.7-.8c.2-.2.4-.2.6-.1l1.5.7c.3.1.4.3.4.5 0 .3-.2 1-.6 1.3-.4.4-1 .6-1.6.6-.5 0-1.2-.2-2.1-.6-1.1-.5-2.1-1.4-2.9-2.3-.7-.8-1.2-1.8-1.3-2.5-.1-.8.2-1.5.6-1.9Z"/></svg>',
    Email: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 19V5l9 7 9-7v14h-4V11l-5 4-5-4v8H3Z"/><path d="M3 5h18" /></svg>'
  };
  const socialIcon = name => socialIcons[name] || '';
  const socialLink = (name, url, label = name) => url
    ? `<a class="contact-link social-link" href="${url}" target="_blank" rel="noopener noreferrer"><span class="social-link__icon">${socialIcon(name)}</span><span>${label}</span><span class="social-link__signal" aria-hidden="true">↗</span></a>`
    : `<span class="contact-link contact-link--pending social-link"><span class="social-link__icon">${socialIcon(name)}</span><span>${name} / URL pending</span></span>`;
  const socialLinks = [['Facebook', data.social.facebook], ['Instagram', data.social.instagram]].map(([name, url]) => socialLink(name, url)).join('');
  const whatsappLink = data.social.whatsapp ? socialLink('WhatsApp', `https://wa.me/${data.social.whatsapp}?text=${encodeURIComponent('Hi Rijan, I found your portfolio.')}`, 'WhatsApp / +977 9708741190') : '';
  html('contact-side', `<h3>Open to thoughtful problems.</h3><p>For collaborations, project conversations, or simply saying hello, email is the fastest route.</p>${socialLink('Email', `mailto:${data.social.email}`, data.social.email)}${whatsappLink}${socialLink('GitHub', data.social.github, `GitHub / ${data.social.githubUsername}`)}${socialLinks}`);
  const footerSocialLinks = [
    ['GitHub', `https://github.com/${data.social.githubUsername}`],
    ['Facebook', data.social.facebook],
    ['Instagram', data.social.instagram],
    ['Email', data.social.email ? `mailto:${data.social.email}` : ''],
    ['WhatsApp', data.social.whatsapp ? `https://wa.me/${data.social.whatsapp}` : '']
  ].filter(([, url]) => Boolean(url));
  html('footer-social', footerSocialLinks.map(([name, url]) => `<a class="footer-social-link" href="${url}" target="_blank" rel="noopener noreferrer" aria-label="${name}" title="${name}"><span class="social-link__icon">${socialIcon(name)}</span><span>${name}</span></a>`).join(''));
  const navToggle = document.getElementById('nav-toggle');
  const navLinks = document.getElementById('nav-links');
  const navHeader = document.getElementById('nav');
  const setNavOpen = open => {
    if (!navToggle || !navLinks) return;
    navLinks.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    navToggle.innerHTML = open
      ? '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'
      : '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg>';
  };
  navToggle?.addEventListener('click', event => {
    event.preventDefault();
    event.stopPropagation();
    setNavOpen(navToggle.getAttribute('aria-expanded') !== 'true');
  });
  navLinks?.addEventListener('click', event => {
    if (event.target.closest('a')) setNavOpen(false);
  });
  document.addEventListener('click', event => {
    if (navLinks?.classList.contains('is-open') && !navHeader?.contains(event.target)) setNavOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && navLinks?.classList.contains('is-open')) {
      setNavOpen(false);
      navToggle?.focus();
    }
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 1100) setNavOpen(false);
  }, { passive: true });
})();
