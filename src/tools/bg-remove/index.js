import { removeBackground } from '@imgly/background-removal';
import { createDropZone } from '../../utils/drop-zone.js';
import './style.css';

let state = { file: null, objectUrl: null, resultUrl: null };

async function startRemoval(container, file) {
  state.file = file;
  if (state.objectUrl) URL.revokeObjectURL(state.objectUrl);
  state.objectUrl = URL.createObjectURL(file);

  container.innerHTML = `
    <div class="bgr-status" id="bgr-status">Loading AI model... This may take a moment on first use.</div>
    <div class="bgr-compare">
      <div class="bgr-panel"><h4>Original</h4><div class="bgr-preview"><img src="${state.objectUrl}" /></div></div>
      <div class="bgr-panel"><h4>Background Removed</h4><div class="bgr-preview bgr-result-preview" id="bgr-result"><div class="bgr-loading">⏳ Processing...</div></div></div>
    </div>
    <div class="actions-bar" id="bgr-actions" style="display:none;"><button class="btn btn-primary" id="bgr-download">⬇ Download PNG</button></div>
  `;

  const statusEl = document.getElementById('bgr-status');
  const resultEl = document.getElementById('bgr-result');
  let resultBlob = null;

  try {
    statusEl.textContent = 'Removing background... (AI model loading + processing)';
    statusEl.className = 'bgr-status bgr-status-loading';
    const blob = await removeBackground(file, { progress: (key, current, total) => { if (key === 'compute:inference') statusEl.textContent = `Processing... ${Math.round((current / total) * 100)}%`; } });
    resultBlob = blob;
    if (state.resultUrl) URL.revokeObjectURL(state.resultUrl);
    state.resultUrl = URL.createObjectURL(blob);
    resultEl.innerHTML = `<img src="${state.resultUrl}" />`;
    statusEl.textContent = 'Done! Background removed successfully.';
    statusEl.className = 'bgr-status bgr-status-done';
    document.getElementById('bgr-actions').style.display = '';
  } catch (err) {
    statusEl.textContent = `Error: ${err.message}`;
    statusEl.className = 'bgr-status bgr-status-error';
    resultEl.innerHTML = `<p style="color:var(--danger);">Failed to process image.</p>`;
  }

  document.getElementById('bgr-download')?.addEventListener('click', () => {
    if (!resultBlob) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(resultBlob);
    const baseName = file.name.replace(/\.[^.]+$/, '');
    a.download = `${baseName}-no-bg.png`;
    a.click();
    URL.revokeObjectURL(a.href);
  });
}

export default {
  id: 'bg-remove',
  name: 'Background Remover',
  description: 'Remove image backgrounds using AI — fully client-side',
  icon: '🪄',
  category: 'Image',
  render(container) { createDropZone(container, { accept: 'image/*', onFile: (file) => startRemoval(container, file) }); },
  cleanup() { if (state.objectUrl) URL.revokeObjectURL(state.objectUrl); if (state.resultUrl) URL.revokeObjectURL(state.resultUrl); state = { file: null, objectUrl: null, resultUrl: null }; },
};
