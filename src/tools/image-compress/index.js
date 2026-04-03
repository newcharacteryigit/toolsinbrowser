import { createDropZone } from '../../utils/drop-zone.js';
import { formatBytes } from '../../utils/format.js';
import './style.css';

let state = { file: null, img: null, objectUrl: null };

function startCompress(container, file) {
  state.file = file;
  const img = new Image();
  if (state.objectUrl) URL.revokeObjectURL(state.objectUrl);
  state.objectUrl = URL.createObjectURL(file);

  img.onload = () => {
    state.img = img;
    const origSize = file.size;

    container.innerHTML = `
      <div class="info-bar">
        <div class="info-item"><span class="info-label">Dimensions</span><span class="info-value">${img.naturalWidth} × ${img.naturalHeight} px</span></div>
        <div class="info-item"><span class="info-label">Original Size</span><span class="info-value">${formatBytes(origSize)}</span></div>
        <div class="info-item"><span class="info-label">Compressed Size</span><span class="info-value" id="compress-size">—</span></div>
        <div class="info-item"><span class="info-label">Savings</span><span class="info-value" id="compress-savings">—</span></div>
      </div>
      <div class="controls-row">
        <div class="control-group" style="flex:1;">
          <label class="label">Quality: <strong id="quality-val">80</strong>%</label>
          <input type="range" class="compress-slider" id="compress-quality" min="1" max="100" value="80" />
        </div>
        <div class="control-group">
          <label class="label">Format</label>
          <select class="select" id="compress-format"><option value="image/jpeg">JPEG</option><option value="image/webp">WebP</option></select>
        </div>
      </div>
      <div class="preview-area"><img id="compress-preview" src="${state.objectUrl}" /></div>
      <div class="actions-bar"><button class="btn btn-primary" id="compress-download" disabled>⬇ Download Compressed</button></div>
    `;

    const slider = document.getElementById('compress-quality');
    const qualityVal = document.getElementById('quality-val');
    const sizeEl = document.getElementById('compress-size');
    const savingsEl = document.getElementById('compress-savings');
    const downloadBtn = document.getElementById('compress-download');
    const formatSelect = document.getElementById('compress-format');
    let lastBlob = null;
    let debounceTimer;

    function compress() {
      const quality = parseInt(slider.value) / 100;
      const format = formatSelect.value;
      qualityVal.textContent = slider.value;

      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);

      canvas.toBlob((blob) => {
        lastBlob = blob;
        sizeEl.textContent = formatBytes(blob.size);
        const savings = ((1 - blob.size / origSize) * 100).toFixed(1);
        savingsEl.textContent = savings > 0 ? `${savings}% smaller` : `${Math.abs(savings)}% larger`;
        savingsEl.style.color = savings > 0 ? 'var(--success)' : 'var(--danger)';
        downloadBtn.disabled = false;
      }, format, quality);
    }

    slider.addEventListener('input', () => {
      qualityVal.textContent = slider.value;
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(compress, 150);
    });
    formatSelect.addEventListener('change', compress);
    compress();

    downloadBtn.addEventListener('click', () => {
      if (!lastBlob) return;
      const format = formatSelect.value;
      const ext = format.split('/')[1];
      const a = document.createElement('a');
      a.href = URL.createObjectURL(lastBlob);
      const baseName = file.name.replace(/\.[^.]+$/, '');
      a.download = `${baseName}-compressed.${ext}`;
      a.click();
      URL.revokeObjectURL(a.href);
    });
  };
  img.src = state.objectUrl;
}

export default {
  id: 'image-compress',
  name: 'Image Compress',
  description: 'Reduce image file size with adjustable quality',
  icon: '📦',
  category: 'Image',
  render(container) { createDropZone(container, { accept: 'image/*', onFile: (file) => startCompress(container, file) }); },
  cleanup() { if (state.objectUrl) URL.revokeObjectURL(state.objectUrl); state = { file: null, img: null, objectUrl: null }; },
};
