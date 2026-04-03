import ImageTracer from 'imagetracerjs';
import { createDropZone } from '../../utils/drop-zone.js';
import './style.css';

let state = { file: null, objectUrl: null };

function startTrace(container, file) {
  state.file = file;
  if (state.objectUrl) URL.revokeObjectURL(state.objectUrl);
  state.objectUrl = URL.createObjectURL(file);

  container.innerHTML = `
    <div class="controls-row">
      <div class="control-group"><label class="label">Preset</label>
        <select class="select" id="svg-preset"><option value="default">Default</option><option value="detailed">Detailed</option><option value="posterized1">Posterized (2 colors)</option><option value="posterized2">Posterized (4 colors)</option><option value="curvy">Curvy</option><option value="sharp">Sharp</option><option value="smoothed">Smoothed</option><option value="grayscale">Grayscale</option><option value="artistic1">Artistic 1</option><option value="artistic2">Artistic 2</option></select>
      </div>
      <div class="control-group"><label class="label">Colors</label><input class="input" type="number" id="svg-colors" value="16" min="2" max="64" style="width:80px;" /></div>
      <div class="control-group"><label class="label" style="visibility:hidden;">Action</label><button class="btn btn-primary" id="svg-trace">🔄 Trace to SVG</button></div>
    </div>
    <div class="svg-status" id="svg-status"></div>
    <div class="svg-compare" id="svg-compare">
      <div class="svg-compare-panel"><h4>Original</h4><div class="svg-preview-box" id="svg-original"></div></div>
      <div class="svg-compare-panel"><h4>SVG Result</h4><div class="svg-preview-box" id="svg-result"></div></div>
    </div>
    <div class="actions-bar" id="svg-actions" style="display:none;"><button class="btn btn-primary" id="svg-download">⬇ Download SVG</button></div>
  `;

  document.getElementById('svg-original').innerHTML = `<img src="${state.objectUrl}" />`;
  let svgString = '';

  document.getElementById('svg-trace').addEventListener('click', () => {
    const preset = document.getElementById('svg-preset').value;
    const numColors = parseInt(document.getElementById('svg-colors').value) || 16;
    const statusEl = document.getElementById('svg-status');
    statusEl.textContent = 'Tracing image... This may take a moment for large images.';
    statusEl.className = 'svg-status svg-status-loading';

    setTimeout(() => {
      try {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0);
          const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          let options = (preset !== 'default' && ImageTracer.optionpresets && ImageTracer.optionpresets[preset]) ? { ...ImageTracer.optionpresets[preset] } : {};
          options.numberofcolors = numColors;
          svgString = ImageTracer.imagedataToSVG(imgData, options);
          const resultEl = document.getElementById('svg-result');
          resultEl.innerHTML = svgString;
          const svgEl = resultEl.querySelector('svg');
          if (svgEl) { svgEl.style.width = '100%'; svgEl.style.height = 'auto'; }
          statusEl.textContent = 'Tracing complete! The result is a true vector SVG with paths.';
          statusEl.className = 'svg-status svg-status-done';
          document.getElementById('svg-actions').style.display = '';
        };
        img.src = state.objectUrl;
      } catch (err) { statusEl.textContent = `Error: ${err.message}`; statusEl.className = 'svg-status svg-status-error'; }
    }, 50);
  });

  document.getElementById('svg-download').addEventListener('click', () => {
    if (!svgString) return;
    const blob = new Blob([svgString], { type: 'image/svg+xml' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    const baseName = file.name.replace(/\.[^.]+$/, '');
    a.download = `${baseName}.svg`;
    a.click();
    URL.revokeObjectURL(a.href);
  });
}

export default {
  id: 'image-to-svg',
  name: 'Image to SVG',
  description: 'Convert raster images to true vector SVG with real paths and shapes',
  icon: '🔷',
  category: 'Image',
  render(container) { createDropZone(container, { accept: 'image/*', onFile: (file) => startTrace(container, file) }); },
  cleanup() { if (state.objectUrl) URL.revokeObjectURL(state.objectUrl); state = { file: null, objectUrl: null }; },
};
