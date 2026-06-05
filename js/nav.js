function buildNav() {
  const pages = [
    { label: 'Home', href: 'index.html', progress: 20 },
    { label: 'Why It Matters', href: 'why-it-matters.html', progress: 40 },
    { label: 'The Crisis', href: 'the-crisis.html', progress: 60 },
    { label: "What's Being Done", href: 'whats-being-done.html', progress: 80 },
    { label: 'Take Action', href: 'take-action.html', progress: 100 },
  ];

  const currentHref = window.location.href;
  const currentPath = new URL(currentHref).pathname;
  const currentPage = currentPath.split('/').pop() || 'index.html';
  const pageIndex = Math.max(
    pages.findIndex((page) => currentPage === page.href),
    0
  );

  const nav = document.createElement('nav');
  nav.className = 'site-nav';

  const inner = document.createElement('div');
  inner.className = 'site-nav__inner';

  const toggle = document.createElement('button');
  toggle.className = 'site-nav__toggle';
  toggle.type = 'button';
  toggle.setAttribute('aria-label', 'Toggle navigation');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.innerHTML = '<span></span><span></span><span></span>';

  const links = document.createElement('div');
  links.className = 'site-nav__links';

  pages.forEach((page, index) => {
    const link = document.createElement('a');
    link.href = page.href;
    link.textContent = page.label;

    if (index === pageIndex) {
      link.className = 'active';
      link.setAttribute('aria-current', 'page');
    }

    links.appendChild(link);
  });

  const progress = document.createElement('div');
  progress.className = 'site-nav__progress';

  const progressFill = document.createElement('div');
  progressFill.className = 'site-nav__progress-fill';
  progressFill.style.width = `${pages[pageIndex].progress}%`;
  progress.appendChild(progressFill);

  toggle.addEventListener('click', () => {
    const isOpen = links.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  inner.append(toggle, links);
  nav.append(inner, progress);
  document.body.prepend(nav);

  if (pageIndex < pages.length - 1) {
    const nextButton = document.createElement('a');
    nextButton.className = 'site-nav__next';
    nextButton.href = pages[pageIndex + 1].href;
    nextButton.textContent = 'Next \u2192';
    document.body.appendChild(nextButton);
  }
}

function initPageTransitions() {
  const pageDocumentVersion = 'transition-1';
  const curtainInDuration = 300;
  const curtainPauseDuration = 150;
  const curtainOutDuration = 350;

  document.body.classList.add('page-enter');

  const curtain = document.createElement('div');
  curtain.className = 'page-transition-curtain';
  curtain.setAttribute('aria-hidden', 'true');
  document.body.appendChild(curtain);

  if (sessionStorage.getItem('pageTransitionPending') === 'true') {
    sessionStorage.removeItem('pageTransitionPending');
    curtain.classList.add('page-transition-curtain--arriving');
    document.documentElement.classList.remove('transition-pending');

    window.setTimeout(() => {
      curtain.classList.remove('page-transition-curtain--arriving');
    }, curtainPauseDuration + curtainOutDuration);
  }

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      document.body.classList.add('page-entered');
    });
  });

  let isTransitioning = false;

  function handlePageLinkClick(event) {
    if (isTransitioning) {
      event.preventDefault();
      return;
    }

    const link = event.target.closest('a');

    if (
      !link ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      link.target === '_blank' ||
      link.hasAttribute('download')
    ) {
      return;
    }

    const url = new URL(link.href, window.location.href);
    const isSamePageHash = url.pathname === window.location.pathname && url.hash;
    const isInternalPage = url.origin === window.location.origin && /\.html$/.test(url.pathname);

    if (!isInternalPage || isSamePageHash) {
      return;
    }

    event.preventDefault();
    isTransitioning = true;
    curtain.classList.add('page-transition-curtain--leaving');

    window.setTimeout(() => {
      sessionStorage.setItem('pageTransitionPending', 'true');
      url.searchParams.set('v', pageDocumentVersion);
      window.location.href = url.href;
    }, curtainInDuration);
  }

  document.querySelector('.site-nav__next')?.addEventListener('click', handlePageLinkClick);
  document.addEventListener('click', (event) => {
    if (!isTransitioning) {
      handlePageLinkClick(event);
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    buildNav();
    initPageTransitions();
  });
} else {
  buildNav();
  initPageTransitions();
}
