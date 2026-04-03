/**
 * Simple hash-based SPA router.
 * Routes are defined as { path, render, cleanup }.
 * Supports dynamic segments like /tool/:id
 */

let currentCleanup = null;
let routes = [];

function getHash() {
  return window.location.hash.slice(1) || '/';
}

function matchRoute(hash) {
  for (const route of routes) {
    // Convert route path to regex: /tool/:id → /tool/([^/]+)
    const paramNames = [];
    const regexStr = route.path.replace(/:([^/]+)/g, (_, name) => {
      paramNames.push(name);
      return '([^/]+)';
    });
    const match = hash.match(new RegExp(`^${regexStr}$`));
    if (match) {
      const params = {};
      paramNames.forEach((name, i) => {
        params[name] = decodeURIComponent(match[i + 1]);
      });
      return { route, params };
    }
  }
  return null;
}

async function navigate() {
  const hash = getHash();
  const app = document.getElementById('app');

  // Cleanup previous page
  if (currentCleanup) {
    currentCleanup();
    currentCleanup = null;
  }

  const matched = matchRoute(hash);
  if (matched) {
    app.innerHTML = '';
    const cleanup = await matched.route.render(app, matched.params);
    if (typeof cleanup === 'function') {
      currentCleanup = cleanup;
    }
  } else {
    // Redirect to home for unknown routes
    window.location.hash = '#/';
  }
}

export function createRouter(routeDefs) {
  routes = routeDefs;
  window.addEventListener('hashchange', navigate);
  // Initial render
  navigate();
}

export function navigateTo(path) {
  window.location.hash = `#${path}`;
}
