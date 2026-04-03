import { getToolById } from '../registry.js';
import { navigateTo } from '../router.js';

export async function renderToolPage(container, params) {
  const toolMeta = getToolById(params.id);

  if (!toolMeta) {
    container.innerHTML = `
      <div class="container" style="padding: 80px 0; text-align: center;">
        <p style="font-size: 3rem; margin-bottom: 16px;">🤷</p>
        <h2>Tool not found</h2>
        <p style="color: var(--text-secondary); margin: 16px 0;">The tool you're looking for doesn't exist.</p>
        <button class="btn btn-primary" id="go-home">← Back to Home</button>
      </div>
    `;
    document.getElementById('go-home').addEventListener('click', () => navigateTo('/'));
    return;
  }

  // Render header immediately with metadata (no lazy load needed)
  container.innerHTML = `
    <div class="tool-page">
      <div class="container">
        <div class="tool-header">
          <button class="tool-back-btn" id="tool-back" title="Back to Home">←</button>
          <div class="tool-title-group">
            <span class="tool-icon">${toolMeta.icon}</span>
            <h1 class="tool-title">${toolMeta.name}</h1>
          </div>
        </div>
        <div class="tool-content" id="tool-container">
          <div style="text-align:center;padding:var(--space-2xl);color:var(--text-secondary);">Loading tool...</div>
        </div>
      </div>
    </div>
  `;

  document.getElementById('tool-back').addEventListener('click', () => navigateTo('/'));

  // Lazy-load the tool module
  let tool;
  try {
    const module = await toolMeta.load();
    tool = module.default;
  } catch (err) {
    const errContainer = document.getElementById('tool-container');
    errContainer.innerHTML = '';
    const wrapper = document.createElement('div');
    wrapper.style.cssText = 'text-align:center;padding:var(--space-2xl);color:var(--danger);';
    const msg = document.createElement('p');
    msg.textContent = `Failed to load tool: ${err.message}`;
    const reloadBtn = document.createElement('button');
    reloadBtn.className = 'btn btn-secondary';
    reloadBtn.textContent = 'Reload Page';
    reloadBtn.addEventListener('click', () => location.reload());
    wrapper.appendChild(msg);
    wrapper.appendChild(reloadBtn);
    errContainer.appendChild(wrapper);
    return;
  }

  const toolContainer = document.getElementById('tool-container');
  toolContainer.innerHTML = '';
  await tool.render(toolContainer);

  return () => {
    if (tool.cleanup) {
      try { tool.cleanup(); } catch (e) { console.warn('Cleanup error:', e); }
    }
  };
}
