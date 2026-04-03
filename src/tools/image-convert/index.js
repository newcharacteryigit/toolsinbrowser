import { createDropZone } from '../../utils/drop-zone.js';
import { formatBytes } from '../../utils/format.js';
import './style.css';

let state = { file: null, img: null, objectUrl: null };

function getFormatLabel(mime) {
  const map = { 'image/png': 'PNG', 'image/jpeg': 'JPEG', 'image/webp': 'WebP', 'image/gif': 'GIF', 'image/bmp': 'BMP', 'image/svg+xml': 'SVG' };
  return map[mime] || mime;
}

function startConvert(container, file) {
  state.file = file;
  const img = new Image();
  if (state.objectUrl) URL.revokeObjectURL(state.objectUrl);
  state.objectUrl = URL.createObjectURL(file);

  img.onload = () => {
    state.img = img;
    container.innerHTML = `
      <div class="info-bar">
        <div class="info-item"><span class="info-label">Dimensions</span><span class="info-value">${img.naturalWidth} × ${img.naturalHeight} px</span></div>
        <div class="info-item"><span class="info-label">Source Format</span><span class="info-value">${getFormatLabel(file.type)}</span></div>
        <div class="info-item"><span class="info-label">File Size</span><span class="info-value">${formatBytes(file.size)}</span></div>
      </div>
      <div class="controls-row">
        <div class="control-group"><label class="label">Convert To</label>
          <select class="select" id="convert-format"><option value="image/png">PNG</option><option value="image/jpeg">JPEG</option><option value="image/webp">WebP</option><option value="image/bmp">BMP</option></select>
        </div>
      </div>
      <div class="preview-area"><img id="convert-preview" src="${state.objectUrl}" /></div>
      <div class="actions-bar"><button class="btn btn-primary" id="convert-download">⬇ Download Converted</button></div>
    `;

    document.getElementById('convert-download').addEventListener('click', () => {
      const format = document.getElementById('convert-format').value;
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (format === 'image/jpeg' || format === 'image/bmp') { ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
      ctx.drawImage(img, 0, 0);
      const quality = format === 'image/png' ? 1 : 0.92;
      canvas.toBlob((blob) => {
        const extMap = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/bmp': 'bmp' };
        const ext = extMap[format] || 'png';
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        const baseName = file.name.replace(/\.[^.]+$/, '');
        a.download = `${baseName}.${ext}`;
        a.click();
        URL.revokeObjectURL(a.href);
      }, format, quality);
    });
  };
  img.src = state.objectUrl;
}

export default {
  id: 'image-convert',
  name: 'Format Converter',
  description: 'Convert images between PNG, JPEG, WebP and BMP formats',
  icon: '🔄',
  category: 'Image',
  render(container) { createDropZone(container, { accept: 'image/*', onFile: (file) => startConvert(container, file) }); },
  cleanup() { if (state.objectUrl) URL.revokeObjectURL(state.objectUrl); state = { file: null, img: null, objectUrl: null }; },
};
