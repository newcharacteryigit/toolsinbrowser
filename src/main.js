import './styles/index.css';
import './styles/home.css';
import { createRouter } from './router.js';
import { renderHome } from './pages/home.js';
import { renderToolPage } from './pages/tool-page.js';

// Theme toggle
function initTheme() {
  const saved = localStorage.getItem('theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = saved || (prefersDark ? 'dark' : 'light');
  document.documentElement.setAttribute('data-theme', theme);

  // Create toggle button
  const btn = document.createElement('button');
  btn.className = 'theme-toggle';
  btn.title = 'Toggle dark mode';
  btn.setAttribute('aria-label', 'Toggle dark mode');
  btn.textContent = theme === 'dark' ? '☀️' : '🌙';
  document.body.appendChild(btn);

  btn.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    btn.textContent = next === 'dark' ? '☀️' : '🌙';
  });
}

initTheme();

createRouter([
  {
    path: '/',
    render: renderHome,
  },
  {
    path: '/tool/:id',
    render: renderToolPage,
  },
]);
