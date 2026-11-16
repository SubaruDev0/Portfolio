import { $, $$, replayAnimation, withViewTransition } from './dom';

/**
 * Project filtering: category ("theme"), technology filters, the debounced
 * technology search and "see more / see less" pagination. Every project card
 * is already in the HTML; this module only decides which ones are visible.
 */

const FEATURED_FILTER = 'Destacados';
const PRODUCTION_FILTER = 'Producción';
const SEARCH_DEBOUNCE_MS = 300;

interface ProjectItem {
  element: HTMLElement;
  categories: string[];
  techs: string[];
  starred: boolean;
  realWorld: boolean;
}

const techKey = (tech: string) => (tech.includes(':') ? tech.split(':')[0]!.trim() : tech).toLowerCase();

export function initFilters(): void {
  const grid = $('[data-projects-grid]');
  if (!grid) return;

  const pageSize = Number(grid.dataset.pageSize) || 6;
  const items: ProjectItem[] = $$('[data-project-item]', grid).map((element) => ({
    element,
    categories: (element.dataset.categories ?? '').split(' ').filter(Boolean),
    techs: JSON.parse(element.dataset.techs ?? '[]') as string[],
    starred: element.dataset.starred === 'true',
    realWorld: element.dataset.realWorld === 'true',
  }));

  const state = {
    theme: 'all',
    selectedTechs: [] as string[],
    visibleCount: pageSize,
  };

  const themeButtons = $$('[data-theme-btn]');
  const chips = $$('[data-tech-chip]');
  const options = $$('[data-tech-option]');
  const clearButton = $('[data-clear-filters]');
  const emptyState = $('[data-projects-empty]');
  const resultsPill = $('[data-results-pill]');
  const resultsCount = $('[data-results-count]');
  const resultsSingular = $('[data-results-singular]');
  const resultsPlural = $('[data-results-plural]');
  const showMoreWrapper = $('[data-show-more-wrapper]');
  const showLessWrapper = $('[data-show-less-wrapper]');

  const matches = (item: ProjectItem): boolean => {
    const matchesCategory = state.theme === 'all' || item.categories.includes(state.theme);
    const matchesTech =
      state.selectedTechs.length === 0 ||
      state.selectedTechs.some((tech) => {
        if (tech === PRODUCTION_FILTER) return item.realWorld;
        if (tech === FEATURED_FILTER) return item.starred;
        return item.techs.includes(techKey(tech));
      });
    return matchesCategory && matchesTech;
  };

  /** Applies the current state to the DOM. Newly revealed cards replay their entrance animation. */
  const render = (): void => {
    document.documentElement.dataset.theme = state.theme;

    for (const button of themeButtons) {
      button.setAttribute('aria-pressed', String(button.dataset.themeBtn === state.theme));
    }
    for (const chip of chips) {
      chip.setAttribute('aria-pressed', String(state.selectedTechs.includes(chip.dataset.techChip!)));
    }
    for (const option of options) {
      option.setAttribute('aria-pressed', String(state.selectedTechs.includes(option.dataset.techOption!)));
    }

    const matching = items.filter(matches);
    const visible = new Set(matching.slice(0, state.visibleCount).map((item) => item.element));

    let revealIndex = 0;
    for (const { element } of items) {
      const wasHidden = element.classList.contains('hidden');
      const show = visible.has(element);
      element.classList.toggle('hidden', !show);
      if (show && wasHidden) {
        element.style.setProperty('--card-index', String(revealIndex++ % pageSize));
        replayAnimation(element, 'animate-card-in');
      }
    }

    emptyState?.classList.toggle('hidden', matching.length > 0);
    clearButton?.classList.toggle('hidden', state.theme === 'all' && state.selectedTechs.length === 0);
    showMoreWrapper?.classList.toggle('hidden', matching.length <= state.visibleCount);
    showLessWrapper?.classList.toggle('hidden', state.visibleCount <= pageSize);

    if (resultsCount) resultsCount.textContent = String(matching.length);
    resultsSingular?.classList.toggle('hidden', matching.length !== 1);
    resultsPlural?.classList.toggle('hidden', matching.length === 1);
  };

  /** Filter changes reset pagination and cross-fade through a View Transition. */
  const applyFilterChange = (change: () => void): void => {
    withViewTransition(() => {
      change();
      state.visibleCount = pageSize;
      render();
      if (resultsPill) replayAnimation(resultsPill, 'animate-pop-in');
      if (clearButton && !clearButton.classList.contains('hidden')) replayAnimation(clearButton, 'animate-scale-in');
    });
  };

  const toggleTech = (tech: string): void => {
    applyFilterChange(() => {
      state.selectedTechs = state.selectedTechs.includes(tech)
        ? state.selectedTechs.filter((selected) => selected !== tech)
        : [...state.selectedTechs, tech];
    });
  };

  for (const button of themeButtons) {
    button.addEventListener('click', () => {
      const theme = button.dataset.themeBtn!;
      if (theme !== state.theme) applyFilterChange(() => (state.theme = theme));
    });
  }
  for (const chip of chips) chip.addEventListener('click', () => toggleTech(chip.dataset.techChip!));
  for (const option of options) option.addEventListener('click', () => toggleTech(option.dataset.techOption!));

  clearButton?.addEventListener('click', () => {
    applyFilterChange(() => {
      state.theme = 'all';
      state.selectedTechs = [];
    });
  });

  // Pagination
  $('[data-show-more]')?.addEventListener('click', () => {
    state.visibleCount += pageSize;
    render();
  });
  $('[data-show-less]')?.addEventListener('click', () => {
    state.visibleCount = Math.max(pageSize, state.visibleCount - pageSize);
    render();
    // Small delay so the cards collapse before the page scrolls back up.
    setTimeout(() => window.scrollBy({ top: -800, behavior: 'smooth' }), 100);
  });

  // "See N more filters" toggle
  const filtersToggle = $('[data-toggle-filters]');
  filtersToggle?.addEventListener('click', () => {
    const expanded = filtersToggle.getAttribute('aria-expanded') !== 'true';
    filtersToggle.setAttribute('aria-expanded', String(expanded));
    for (const chip of $$('[data-extra-filter]')) chip.classList.toggle('hidden', !expanded);
  });

  initFilterSearch(options);
}

/** Search box with a 300 ms debounce and a dropdown of matching technologies. */
function initFilterSearch(options: HTMLElement[]): void {
  const container = $('[data-filter-search]');
  const input = $<HTMLInputElement>('[data-filter-search-input]');
  const panel = $('[data-filter-search-panel]');
  if (!container || !input || !panel) return;

  const box = $('[data-filter-search-box]', container);
  const clear = $('[data-filter-search-clear]', container);
  const empty = $('[data-filter-search-empty]', container);
  let debounce: ReturnType<typeof setTimeout> | undefined;

  const setOpen = (open: boolean): void => {
    panel.dataset.open = String(open);
    if (box) box.dataset.open = String(open);
  };

  const applySearch = (): void => {
    const term = input.value.trim().toLowerCase();
    let visible = 0;
    for (const option of options) {
      const match = !term || (option.dataset.techName ?? '').includes(term);
      option.classList.toggle('hidden', !match);
      if (match) visible++;
    }
    empty?.classList.toggle('hidden', visible > 0);
  };

  const scheduleSearch = (): void => {
    clearTimeout(debounce);
    debounce = setTimeout(applySearch, SEARCH_DEBOUNCE_MS);
  };

  input.addEventListener('input', () => {
    clear?.classList.toggle('hidden', input.value.length === 0);
    setOpen(true);
    scheduleSearch();
  });
  input.addEventListener('focus', () => setOpen(true));
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setOpen(false);
  });

  clear?.addEventListener('click', () => {
    input.value = '';
    clear.classList.add('hidden');
    scheduleSearch();
  });

  document.addEventListener('mousedown', (event) => {
    if (!container.contains(event.target as Node)) setOpen(false);
  });
}
