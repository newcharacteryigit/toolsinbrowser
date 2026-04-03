import { createDropZone } from '../../utils/drop-zone.js';
import { formatBytes } from '../../utils/format.js';
import './style.css';

let state = { file: null, img: null, objectUrl: null };

function startResize(container, file) {
  state.file = file;
  const img = new Image();
  if (state.objectUrl) URL.revokeObjectURL(state.objectUrl);
  state.objectUrl = URL.createObjectURL(file);

  img.onload = () => {
    state.img = img;
    const origW = img.naturalWidth;
    const origH = img.naturalHeight;

    container.innerHTML = `
      <div class="info-bar">
        <div class="info-item"><span class="info-label">Original</span><span class="info-value">${origW} × ${origH} px</span></div>
        <div class="info-item"><span class="info-label">File Size</span><span class="info-value">${formatBytes(file.size)}</span></div>
      </div>
      <div class="controls-row">
        <div class="control-group"><label class="label">Width (px)</label><input class="input" type="number" id="resize-w" value="${origW}" min="1" max="10000" /></div>
        <div class="control-group"><label class="label">Height (px)</label><input class="input" type="number" id="resize-h" value="${origH}" min="1" max="10000" /></div>
        <div class="control-group"><label class="label" style="visibility:hidden;">Lock</label><button class="btn btn-secondary resize-lock-btn" id="resize-lock" title="Lock aspect ratio">🔗 Linked</button></div>
        <div class="control-group"><label class="label">Format</label><select class="select" id="resize-format"><option value="image/png">PNG</option><option value="image/jpeg">JPEG</option><option value="image/webp">WebP</option></select></div>
      </div>
      <div class="preview-area"><img id="resize-preview" src="${state.objectUrl}" /></div>
      <div class="actions-bar">
        <button class="btn btn-secondary" id="resize-reset">↺ Reset</button>
        <button class="btn btn-primary" id="resize-download">⬇ Download Resized</button>
      </div>
    `;

    let locked = true;
    const aspect = origW / origH;
    const wInput = document.getElementById('resize-w');
    const hInput = document.getElementById('resize-h');
    const lockBtn = document.getElementById('resize-lock');

    lockBtn.addEventListener('click', () => { locked = !locked; lockBtn.textContent = locked ? '🔗 Linked' : '🔓 Free'; });
    wInput.addEventListener('input', () => { const w = parseInt(wInput.value) || 1; if (locked) hInput.value = Math.round(w / aspect); });
    hInput.addEventListener('input', () => { const h = parseInt(hInput.value) || 1; if (locked) wInput.value = Math.round(h * aspect); });
    document.getElementById('resize-reset').addEventListener('click', () => { wInput.value = origW; hInput.value = origH; });

    document.getElementById('resize-download').addEventListener('click', () => {
      const w = parseInt(wInput.value) || origW;
      const h = parseInt(hInput.value) || origH;
      const format = document.getElementById('resize-format').value;
      const canvas = document.createElement('canvas');
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, w, h);
      const quality = format === 'image/png' ? 1 : 0.92;
      canvas.toBlob((blob) => {
        const ext = format.split('/')[1];
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        const baseName = file.name.replace(/\.[^.]+$/, '');
        a.download = `${baseName}-${w}x${h}.${ext}`;
        a.click();
        URL.revokeObjectURL(a.href);
      }, format, quality);
    });
  };
  img.src = state.objectUrl;
}

export default {
  id: 'image-resize',
  name: 'Image Resize',
  description: 'Resize images to any dimensions with aspect ratio lock',
  icon: '↔️',
  category: 'Image',
  render(container) { createDropZone(container, { accept: 'image/*', onFile: (file) => startResize(container, file) }); },
  cleanup() { if (state.objectUrl) URL.revokeObjectURL(state.objectUrl); state = { file: null, img: null, objectUrl: null }; },
};
