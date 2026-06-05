function formatStatValue(value, options) {
  const decimals = Number(options.decimals || 0);
  const rounded = decimals > 0 ? value.toFixed(decimals) : Math.round(value);
  const formatted = options.format === 'comma'
    ? Number(rounded).toLocaleString('en-CA')
    : rounded;

  return `${options.prefix || ''}${formatted}${options.suffix || ''}`;
}

function animateStatCounter(counter) {
  const target = Number(counter.dataset.target);
  const duration = 1400;
  const start = performance.now();

  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = target * eased;

    counter.textContent = formatStatValue(current, counter.dataset);

    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      counter.textContent = formatStatValue(target, counter.dataset);
    }
  }

  requestAnimationFrame(tick);
}

function initStatsCounters() {
  if (window.initCounterObserver) {
    return window.initCounterObserver();
  }

  const counters = document.querySelectorAll('.counter');

  if (!counters.length) {
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting || entry.target.dataset.animated === 'true') {
        return;
      }

      entry.target.dataset.animated = 'true';
      animateStatCounter(entry.target);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.4 });

  counters.forEach((counter) => observer.observe(counter));
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initStatsCounters);
} else {
  initStatsCounters();
}
