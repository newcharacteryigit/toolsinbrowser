import { diffLines } from 'diff';
import { escapeHtml } from '../../utils/html.js';
import './style.css';

export default {
  id: 'text-diff',
  name: 'Text Diff',
  description: 'Compare two texts side-by-side and highlight the differences',
  icon: '📊',
  category: 'Text',

  render(container) {
    container.innerHTML = `
      <div class="diff-inputs">
        <div class="diff-input-pane"><div class="diff-pane-header"><span>Original</span></div><textarea class="diff-textarea" id="diff-left" placeholder="Paste original text here..." rows="10"></textarea></div>
        <div class="diff-input-pane"><div class="diff-pane-header"><span>Modified</span></div><textarea class="diff-textarea" id="diff-right" placeholder="Paste modified text here..." rows="10"></textarea></div>
      </div>
      <div style="text-align:center;margin:var(--space-md) 0;"><button class="btn btn-primary" id="diff-compare">Compare</button></div>
      <div class="diff-output" id="diff-output"></div>
    `;

    document.getElementById('diff-compare').addEventListener('click', () => {
      const left = document.getElementById('diff-left').value;
      const right = document.getElementById('diff-right').value;
      const outputEl = document.getElementById('diff-output');
      if (!left && !right) { outputEl.innerHTML = '<p style="color:var(--text-tertiary);text-align:center;padding:var(--space-lg);">Enter text in both fields to compare.</p>'; return; }
      const changes = diffLines(left, right);
      let addedCount = 0, removedCount = 0;
      const html = changes.map(part => {
        if (part.added) { addedCount += part.count || 0; return `<div class="diff-line diff-added">${escapeHtml(part.value)}</div>`; }
        if (part.removed) { removedCount += part.count || 0; return `<div class="diff-line diff-removed">${escapeHtml(part.value)}</div>`; }
        return `<div class="diff-line diff-unchanged">${escapeHtml(part.value)}</div>`;
      }).join('');
      outputEl.innerHTML = `<div class="diff-summary"><span class="diff-badge diff-badge-added">+${addedCount} added</span><span class="diff-badge diff-badge-removed">-${removedCount} removed</span></div><div class="diff-result">${html}</div>`;
    });
  },
  cleanup() { },
};
