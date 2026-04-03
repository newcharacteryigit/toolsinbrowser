import { getTools } from '../registry.js';
import { navigateTo } from '../router.js';

const VISIBLE_COUNT = 6;

export function renderHome(container) {
  const tools = getTools();

  // Collect unique categories
  const categories = [...new Set(tools.map(t => t.category))];

  container.innerHTML = `
    <div class="home">
      <div class="container">
        <div class="home-hero">
          <h1 class="home-title">ToolsInBrowser</h1>
          <p class="home-subtitle">Free browser-based tools. No uploads, no servers — everything runs on your device.</p>
          <div class="search-wrapper">
            <span class="search-icon">🔍</span>
            <input
              type="text"
              class="search-input"
              id="tool-search"
              placeholder="Search tools..."
              autocomplete="off"
            />
          </div>
          <div class="category-filters" id="category-filters">
            <button class="cat-btn cat-btn-active" data-cat="all">All</button>
            ${categories.map(c => `<button class="cat-btn" data-cat="${c}">${c}</button>`).join('')}
          </div>
        </div>
        <div class="tools-grid" id="tools-grid"></div>
        <div class="show-more-wrap" id="show-more-wrap" style="display:none;">
          <button class="btn btn-secondary show-more-btn" id="show-more-btn">Show More</button>
        </div>
        <div class="no-results" id="no-results" style="display:none;">
          <div class="no-results-icon">🔍</div>
          <p>No tools found matching your search.</p>
        </div>
        <footer class="home-footer">
          <p>100% client-side. Your files never leave your device.</p>
        </footer>
      </div>
    </div>
  `;

  const grid = document.getElementById('tools-grid');
  const noResults = document.getElementById('no-results');
  const searchInput = document.getElementById('tool-search');
  const showMoreWrap = document.getElementById('show-more-wrap');
  const showMoreBtn = document.getElementById('show-more-btn');
  const catFilters = document.getElementById('category-filters');

  let activeCategory = 'all';
  let expanded = false;

  function getFiltered() {
    const q = searchInput.value.toLowerCase();
    return tools.filter(t => {
      const matchesCategory = activeCategory === 'all' || t.category === activeCategory;
      const matchesSearch =
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }

  function renderCards() {
    const filtered = getFiltered();

    if (filtered.length === 0) {
      grid.style.display = 'none';
      showMoreWrap.style.display = 'none';
      noResults.style.display = 'block';
      return;
    }

    grid.style.display = '';
    noResults.style.display = 'none';

    // Determine how many to show
    const isSearching = searchInput.value.trim() !== '';
    const limit = (expanded || isSearching) ? filtered.length : VISIBLE_COUNT;
    const visible = filtered.slice(0, limit);
    const hasMore = filtered.length > limit;

    grid.innerHTML = visible.map(tool => `
      <div class="tool-card" data-tool-id="${tool.id}">
        <div class="tool-card-header">
          <span class="tool-card-icon">${tool.icon}</span>
          <span class="tool-card-badge">${tool.category}</span>
        </div>
        <h3 class="tool-card-name">${tool.name}</h3>
        <p class="tool-card-desc">${tool.description}</p>
        <div class="tool-card-arrow">Open →</div>
      </div>
    `).join('');

    // Show more button
    if (hasMore) {
      showMoreWrap.style.display = '';
      showMoreBtn.textContent = `Show More (${filtered.length - limit} more)`;
    } else {
      showMoreWrap.style.display = 'none';
    }

    // If expanded and not searching, allow collapsing
    if (expanded && !isSearching && filtered.length > VISIBLE_COUNT) {
      showMoreWrap.style.display = '';
      showMoreBtn.textContent = 'Show Less';
    }

    // Click listeners
    grid.querySelectorAll('.tool-card').forEach(card => {
      card.addEventListener('click', () => {
        navigateTo(`/tool/${card.dataset.toolId}`);
      });
    });
  }

  // Category buttons
  catFilters.addEventListener('click', (e) => {
    const btn = e.target.closest('.cat-btn');
    if (!btn) return;

    catFilters.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('cat-btn-active'));
    btn.classList.add('cat-btn-active');

    activeCategory = btn.dataset.cat;
    expanded = false;
    renderCards();
  });

  // Show more / less
  showMoreBtn.addEventListener('click', () => {
    expanded = !expanded;
    renderCards();
  });

  // Initial render
  renderCards();

  // Real-time search with debounce
  let searchDebounce;
  searchInput.addEventListener('input', () => {
    clearTimeout(searchDebounce);
    searchDebounce = setTimeout(() => {
      expanded = false;
      renderCards();
    }, 100);
  });

  // Focus search on /
  function handleKeyDown(e) {
    if (e.key === '/' && document.activeElement !== searchInput) {
      e.preventDefault();
      searchInput.focus();
    }
  }
  document.addEventListener('keydown', handleKeyDown);

  return () => {
    document.removeEventListener('keydown', handleKeyDown);
  };
}
