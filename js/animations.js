function formatCounterValue(value, options) {
  const decimals = Number(options.decimals || 0);
  const rounded = decimals > 0 ? value.toFixed(decimals) : Math.floor(value);
  const formatted = options.format === 'comma'
    ? Number(rounded).toLocaleString()
    : rounded;

  return `${options.prefix || ''}${formatted}${options.suffix || ''}`;
}

function animateCounter(el) {
  const target = Number(el.dataset.target);
  const duration = 1500;
  const start = performance.now();

  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    const current = progress * target;

    el.textContent = formatCounterValue(current, el.dataset);

    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      el.textContent = formatCounterValue(target, el.dataset);
    }
  }

  requestAnimationFrame(step);
}

function initFadeInObserver() {
  const animatedElements = document.querySelectorAll([
    'main .hero p',
    'main .section > .container > p',
    'main .intro p',
    '.info-card',
    '.info-card p',
    '.info-card small',
    '.tab-panel',
    '.tab-panel li',
    '.action-card',
    '.action-card p',
    '.donate-card',
    '.donate-card p',
    '.quote-cards blockquote',
    '.word-card',
    '.audio-embed p',
    '.video-section p',
    '.funding-bar',
    '.language-trend__chart',
    '.language-trend__takeaway',
    '.quote-cards blockquote',
    '.video-frame',
    '.teaser p',
    '.teaser .button',
    '.complete-banner p',
    '.complete-banner__links',
    '.complete-banner__content',
    '.share-template__panel',
  ].join(', '));

  animatedElements.forEach((el, index) => {
    el.classList.add('animate-on-scroll');
    el.style.setProperty('--reveal-delay', `${Math.min(index % 3, 2) * 90}ms`);
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll('.animate-on-scroll').forEach((el) => observer.observe(el));

  function revealVisibleElements() {
    document.querySelectorAll('.animate-on-scroll:not(.visible)').forEach((el) => {
      const rect = el.getBoundingClientRect();

      if (rect.top < window.innerHeight * 0.9 && rect.bottom > 0) {
        el.classList.add('visible');
        observer.unobserve(el);
      }
    });
  }

  window.addEventListener('scroll', revealVisibleElements, { passive: true });
  window.addEventListener('resize', revealVisibleElements);
  requestAnimationFrame(revealVisibleElements);

  return observer;
}

function initTitleRevealObserver() {
  const titles = document.querySelectorAll('main h1, main h2');

  if (!titles.length) {
    return null;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        return;
      }

      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.2 });

  titles.forEach((title) => {
    title.classList.add('title-reveal');
    observer.observe(title);
  });

  return observer;
}

function initCounterObserver() {
  if (window.counterObserverInitialized) {
    return null;
  }

  const counters = document.querySelectorAll('.counter');

  if (!counters.length) {
    return null;
  }

  window.counterObserverInitialized = true;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting || entry.target.dataset.animated === 'true') {
        return;
      }

      entry.target.dataset.animated = 'true';
      animateCounter(entry.target);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.15 });

  counters.forEach((counter) => observer.observe(counter));

  return observer;
}

function initAnimations() {
  initFadeInObserver();
  initTitleRevealObserver();
  initCounterObserver();
}

window.animateCounter = animateCounter;
window.initFadeInObserver = initFadeInObserver;
window.initTitleRevealObserver = initTitleRevealObserver;
window.initCounterObserver = initCounterObserver;
window.initAnimations = initAnimations;

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAnimations);
} else {
  initAnimations();
}
