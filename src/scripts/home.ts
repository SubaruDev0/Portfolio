import { $, $$ } from './dom';
import { initCarousel } from './carousel';
import { initFilters } from './filters';
import { initModals } from './modals';

/**
 * Entry point for the public locale pages. Everything here is progressive
 * enhancement over server-rendered HTML; there is no framework runtime.
 */

const COLOR_MODE_KEY = 'color-mode';

/** Dark/light toggle. The saved mode is applied before paint by the inline script in BaseLayout. */
function initColorMode(): void {
  $('[data-toggle-color-mode]')?.addEventListener('click', () => {
    const isLight = document.documentElement.classList.toggle('light');
    try {
      localStorage.setItem(COLOR_MODE_KEY, isLight ? 'light' : 'dark');
    } catch {
      // Storage can be unavailable (private mode); the toggle still works for this visit.
    }
  });
}

/** Navbar compaction and the "back to top" button follow the scroll position. */
function initScrollState(): void {
  const navbar = $('[data-navbar]');
  const scrollTop = $('[data-scroll-top]');

  const update = (): void => {
    if (navbar) navbar.dataset.scrolled = String(window.scrollY > 20);
    if (scrollTop) scrollTop.dataset.visible = String(window.scrollY > 400);
  };

  window.addEventListener('scroll', update, { passive: true });
  scrollTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  update();
}

/** Reveals `.reveal` blocks the first time they enter the viewport. */
function initReveal(): void {
  const targets = $$('.reveal');
  if (!('IntersectionObserver' in window)) {
    targets.forEach((target) => target.classList.add('is-visible'));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  });
  targets.forEach((target) => observer.observe(target));
}

/** Locale links keep the current query/hash; the mobile variant is a small dropdown. */
function initLanguageSwitch(): void {
  const toast = $('[data-lang-toast]');
  for (const link of $$<HTMLAnchorElement>('[data-lang-link]')) {
    link.addEventListener('click', (event) => {
      if (link.getAttribute('aria-current') === 'true') {
        event.preventDefault();
        setDropdownOpen(false);
        return;
      }
      link.href = `/${link.dataset.langLink}${window.location.search}${window.location.hash}`;
      toast?.classList.remove('hidden');
    });
  }

  const dropdown = $('[data-lang-dropdown]');
  const toggle = $('[data-lang-toggle]');
  const panel = $('[data-lang-panel]');

  function setDropdownOpen(open: boolean): void {
    panel?.classList.toggle('hidden', !open);
    toggle?.setAttribute('aria-expanded', String(open));
  }

  toggle?.addEventListener('click', () => setDropdownOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('mousedown', (event) => {
    if (dropdown && !dropdown.contains(event.target as Node)) setDropdownOpen(false);
  });

  // Returning through the back/forward cache must not leave the toast visible.
  window.addEventListener('pageshow', () => toast?.classList.add('hidden'));
}

/** Tech icons that fail to load fall back to the first letters of their slug. */
function initTechIconFallback(): void {
  const replace = (image: HTMLImageElement): void => {
    const fallback = document.createElement('div');
    fallback.className = 'text-[10px] opacity-10 font-bold tracking-tighter overflow-hidden whitespace-nowrap';
    fallback.textContent = image.dataset.techIcon ?? '';
    image.replaceWith(fallback);
  };

  document.addEventListener(
    'error',
    (event) => {
      const target = event.target;
      if (target instanceof HTMLImageElement && target.dataset.techIcon !== undefined) replace(target);
    },
    true,
  );
}

initColorMode();
initScrollState();
initReveal();
initLanguageSwitch();
initTechIconFallback();
initModals();
initFilters();
initCarousel();
