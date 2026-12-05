(() => {
  'use strict';

  const config = window.AURIYA_CONFIG || {};
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const safeExternalUrl = value => {
    try {
      const url = new URL(String(value || '').trim());
      return ['https:', 'http:'].includes(url.protocol) ? url.href : '';
    } catch (_) { return ''; }
  };

  const setText = (selector, value) => {
    if (typeof value !== 'string' || !value.trim()) return;
    $$(selector).forEach(node => { node.textContent = value; });
  };

  // Public content is controlled only by config.js. No visitor settings or localStorage.
  setText('[data-brand]', config.brandName);
  setText('[data-eyebrow]', config.eyebrow);
  setText('[data-hero-line-one]', config.heroLineOne);
  setText('[data-hero-line-two]', config.heroLineTwo);
  setText('[data-hero-description]', config.heroDescription);
  setText('[data-app-name]', config.appName);
  setText('[data-app-caption]', config.appCaption);
  setText('[data-about-text]', config.aboutText);
  if (config.appVersion) setText('[data-app-version]', `VERSION · ${config.appVersion}`);
  document.title = `${config.brandName || 'Auriya System'} — Control, Refined.`;

  // Application download CTA
  const downloadButton = $('#downloadButton');
  const downloadUrl = safeExternalUrl(config.downloadUrl);
  if (downloadButton) {
    if (downloadUrl) {
      downloadButton.href = downloadUrl;
      downloadButton.target = '_blank';
      downloadButton.rel = 'noopener noreferrer';
      downloadButton.classList.remove('is-disabled');
      downloadButton.removeAttribute('aria-disabled');
      if ($('#downloadHint')) $('#downloadHint').textContent = 'The download link is ready.';
    } else {
      downloadButton.href = '#download';
      downloadButton.classList.add('is-disabled');
      downloadButton.setAttribute('aria-disabled', 'true');
      if ($('#downloadHint')) $('#downloadHint').textContent = 'Application download link is not available yet.';
      downloadButton.addEventListener('click', event => event.preventDefault());
    }
  }

  // Telegram CTA — reads telegramUrl directly from config.js.
  const telegramButton = $('#telegramButton');
  const telegramHint = $('#telegramHint');
  const telegramUrl = safeExternalUrl(config.telegramUrl);
  if (telegramButton) {
    if (telegramUrl) {
      telegramButton.href = telegramUrl;
      telegramButton.target = '_blank';
      telegramButton.rel = 'noopener noreferrer';
      telegramButton.removeAttribute('aria-disabled');
      telegramButton.classList.remove('is-disabled');
      if (telegramHint) telegramHint.textContent = 'Join the official Auriya Telegram channel.';
    } else {
      telegramButton.href = '#telegram';
      telegramButton.setAttribute('aria-disabled', 'true');
      telegramButton.classList.add('is-disabled');
      if (telegramHint) telegramHint.textContent = 'Official Telegram link will be added here.';
      telegramButton.addEventListener('click', event => event.preventDefault());
    }
  }

  const activationContent = {
    wireless: [
      ['Enable Developer Options', 'Open Settings, go to About phone, then tap Build number until Developer Options are enabled.', 'START'],
      ['Turn on Wireless Debugging', 'Open Developer Options and enable Wireless Debugging. Keep your device connected to Wi-Fi.', 'CONNECT'],
      ['Pair your device', 'Use the pairing flow shown in the application and enter the pairing details requested by Android.', 'PAIR'],
      ['Open Auriya', 'Return to the application and follow its permission status. Available controls depend on your device and Android version.', 'DONE']
    ],
    computer: [
      ['Enable Developer Options', 'Open Settings, go to About phone, then tap Build number until Developer Options are enabled.', 'START'],
      ['Connect your phone', 'Connect the Android device to a trusted computer using a suitable USB cable.', 'USB'],
      ['Approve the device prompt', 'Follow Android’s on-screen prompt and approve the debugging connection only on a computer you trust.', 'ALLOW'],
      ['Follow app instructions', 'Use the activation guidance provided by the application. Disconnect the cable when its instructions say setup is complete.', 'DONE']
    ],
    shizuku: [
      ['Prepare Shizuku', 'Install Shizuku from its official source and read its setup guidance for your Android version.', 'START'],
      ['Start its service', 'Start Shizuku using a supported method on your device. The available method can vary by Android version.', 'SERVICE'],
      ['Grant app permission', 'Open Shizuku’s authorized-apps list and grant access to Auriya only if you recognize and trust the request.', 'ALLOW'],
      ['Return to Auriya', 'Open the application and check its permission status. Some setups need to be repeated after a restart.', 'DONE']
    ]
  };

  function setActivationMethod(method) {
    const selected = activationContent[method] ? method : 'wireless';
    $$('.activation-tab').forEach(button => {
      const active = button.dataset.method === selected;
      button.classList.toggle('active', active);
      button.setAttribute('aria-selected', String(active));
    });
    const steps = $('#stepsContent');
    if (steps) steps.innerHTML = activationContent[selected].map((step, index) => `
      <article class="step"><span class="step-number">${String(index + 1).padStart(2, '0')}</span><div><h3>${step[0]}</h3><p>${step[1]}</p></div><span class="step-state">${step[2]}</span></article>
    `).join('');
  }
  $$('.activation-tab').forEach(button => button.addEventListener('click', () => setActivationMethod(button.dataset.method)));
  if ($('.activation-tab')) setActivationMethod($('.activation-tab.active')?.dataset.method || 'wireless');

  $$('.faq-question').forEach(button => button.addEventListener('click', () => {
    const item = button.closest('.faq-item');
    const expanded = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!expanded));
    item?.classList.toggle('open', !expanded);
  }));

  const menuToggle = $('#menuToggle');
  if (menuToggle) menuToggle.addEventListener('click', () => {
    const nav = $('.desktop-nav');
    const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!expanded));
    nav?.classList.toggle('open', !expanded);
  });
  $$('.desktop-nav a').forEach(link => link.addEventListener('click', () => {
    $('.desktop-nav')?.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
  }));

  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  const updateScroll = () => {
    const line = $('#scrollLine');
    if (!line) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    line.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
  };
  window.addEventListener('scroll', updateScroll, { passive: true });
  updateScroll();

  const revealNodes = $$('.reveal');
  if (!('IntersectionObserver' in window)) revealNodes.forEach(node => node.classList.add('visible'));
  else {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    }), { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealNodes.forEach(node => observer.observe(node));
  }
})();
