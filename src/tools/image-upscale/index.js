import Upscaler from 'upscaler';
import slim2x from '@upscalerjs/esrgan-slim/2x';
import slim4x from '@upscalerjs/esrgan-slim/4x';
import thick2x from '@upscalerjs/esrgan-thick/2x';
import thick4x from '@upscalerjs/esrgan-thick/4x';
import { createDropZone } from '../../utils/drop-zone.js';
import { formatBytes } from '../../utils/format.js';
import './style.css';

let state = { file: null, upscaler: null, objectUrl: null };

const MODELS = {
  'slim-2x': { model: slim2x, label: '2x (Fast)' },
  'slim-4x': { model: slim4x, label: '4x (Fast)' },
  'thick-2x': { model: thick2x, label: '2x (Best Quality)' },
  'thick-4x': { model: thick4x, label: '4x (Best Quality)' },
};

async function startUpscale(container, file) {
  state.file = file;
  const img = new Image();
  if (state.objectUrl) URL.revokeObjectURL(state.objectUrl);
  state.objectUrl = URL.createObjectURL(file);

  img.onload = () => {
    container.innerHTML = `
      <div class="info-bar">
        <div class="info-item"><span class="info-label">File</span><span class="info-value">${file.name}</span></div>
        <div class="info-item"><span class="info-label">Size</span><span class="info-value">${formatBytes(file.size)}</span></div>
        <div class="info-item"><span class="info-label">Resolution</span><span class="info-value">${img.naturalWidth} × ${img.naturalHeight}</span></div>
      </div>
      <div class="controls-row">
        <div class="control-group"><label class="label">Model & Scale</label>
          <select class="select" id="up-model"><option value="slim-2x">2x — Fast</option><option value="slim-4x">4x — Fast</option><option value="thick-2x">2x — Best Quality</option><option value="thick-4x" selected>4x — Best Quality</option></select>
        </div>
        <div class="control-group"><label class="label" style="visibility:hidden;">Go</label><button class="btn btn-primary" id="up-start">🚀 Upscale</button></div>
      </div>
      <div class="up-output-info" id="up-output-info"></div>
      <div class="up-status" id="up-status"></div>
      <div class="up-compare" id="up-compare" style="display:none;">
        <div class="up-panel"><h4>Original <span id="up-orig-size"></span></h4><div class="up-preview"><img src="${state.objectUrl}" /></div></div>
        <div class="up-panel"><h4>Upscaled <span id="up-new-size"></span></h4><div class="up-preview" id="up-result"></div></div>
      </div>
      <div class="actions-bar" id="up-actions" style="display:none;"><button class="btn btn-primary" id="up-download">⬇ Download</button></div>
    `;

    const modelSelect = document.getElementById('up-model');
    function updateOutputInfo() {
      const scale = modelSelect.value.includes('4x') ? 4 : 2;
      document.getElementById('up-output-info').textContent = `Output will be ${img.naturalWidth * scale} × ${img.naturalHeight * scale}px`;
    }
    modelSelect.addEventListener('change', updateOutputInfo);
    updateOutputInfo();

    let resultDataUrl = null;

    document.getElementById('up-start').addEventListener('click', async () => {
      const modelKey = modelSelect.value;
      const statusEl = document.getElementById('up-status');
      const btn = document.getElementById('up-start');
      btn.disabled = true;
      try {
        statusEl.textContent = 'Loading AI model...'; statusEl.className = 'up-status up-status-loading';
        if (state.upscaler) { state.upscaler.dispose(); state.upscaler = null; }
        const upscaler = new Upscaler({ model: MODELS[modelKey].model });
        state.upscaler = upscaler;
        statusEl.textContent = 'Upscaling image...';
        const start = performance.now();
        resultDataUrl = await upscaler.upscale(img, { output: 'base64', patchSize: 64, padding: 4, progress: (pct) => { statusEl.textContent = `Upscaling... ${Math.round(pct * 100)}%`; } });
        const elapsed = ((performance.now() - start) / 1000).toFixed(1);
        const scale = modelKey.includes('4x') ? 4 : 2;
        const outW = img.naturalWidth * scale, outH = img.naturalHeight * scale;
        statusEl.textContent = `Done! Upscaled to ${outW}×${outH} in ${elapsed}s`; statusEl.className = 'up-status up-status-done';
        document.getElementById('up-orig-size').textContent = `(${img.naturalWidth}×${img.naturalHeight})`;
        document.getElementById('up-new-size').textContent = `(${outW}×${outH})`;
        document.getElementById('up-result').innerHTML = `<img src="${resultDataUrl}" />`;
        document.getElementById('up-compare').style.display = '';
        document.getElementById('up-actions').style.display = '';
      } catch (err) { statusEl.textContent = `Error: ${err.message}`; statusEl.className = 'up-status up-status-error'; }
      btn.disabled = false;
    });

    document.getElementById('up-download').addEventListener('click', () => {
      if (!resultDataUrl) return;
      const a = document.createElement('a');
      a.href = resultDataUrl;
      const baseName = file.name.replace(/\.[^.]+$/, '');
      const scale = modelSelect.value.includes('4x') ? '4x' : '2x';
      a.download = `${baseName}-upscaled-${scale}.png`;
      a.click();
    });
  };
  img.src = state.objectUrl;
}

export default {
  id: 'image-upscale',
  name: 'Image Upscale (AI)',
  description: 'Upscale images 2x or 4x using Real-ESRGAN AI models',
  icon: '🔍',
  category: 'Image',
  render(container) { createDropZone(container, { accept: 'image/*', subtitle: 'For best results, use images under 1024×1024px', onFile: (f) => startUpscale(container, f) }); },
  cleanup() { if (state.upscaler) { state.upscaler.dispose(); state.upscaler = null; } if (state.objectUrl) URL.revokeObjectURL(state.objectUrl); state = { file: null, upscaler: null, objectUrl: null }; },
};
