import { createDropZone } from '../../utils/drop-zone.js';
import { copyToClipboard } from '../../utils/clipboard.js';
import { rgbToHex, rgbToHsl } from '../../utils/color.js';
import './style.css';

let state = { file: null, img: null, canvas: null, ctx: null, objectUrl: null };

function extractColors(imgData, numColors = 3) {
  const pixels = imgData.data;
  const colorMap = {};
  const step = Math.max(1, Math.floor(pixels.length / 4 / 10000));
  for (let i = 0; i < pixels.length; i += 4 * step) {
    const r = Math.round(pixels[i] / 8) * 8;
    const g = Math.round(pixels[i + 1] / 8) * 8;
    const b = Math.round(pixels[i + 2] / 8) * 8;
    const a = pixels[i + 3];
    if (a < 128) continue;
    const key = `${r},${g},${b}`;
    colorMap[key] = (colorMap[key] || 0) + 1;
  }
  const sorted = Object.entries(colorMap).sort((a, b) => b[1] - a[1]);
  const results = [];
  for (const [key] of sorted) {
    if (results.length >= numColors) break;
    const [r, g, b] = key.split(',').map(Number);
    const tooSimilar = results.some(existing => (Math.abs(existing.r - r) + Math.abs(existing.g - g) + Math.abs(existing.b - b)) < 50);
    if (!tooSimilar) results.push({ r, g, b });
  }
  return results;
}

function renderColorCards(paletteEl, colors) {
  paletteEl.innerHTML = colors.map(c => {
    const hex = rgbToHex(c.r, c.g, c.b);
    const { h, s, l } = rgbToHsl(c.r, c.g, c.b);
    return `
      <div class="ce-color-card">
        <div class="ce-color-swatch" style="background:${hex};"></div>
        <div class="ce-color-info">
          <div class="ce-color-row"><code>${hex.toUpperCase()}</code><button class="btn btn-secondary btn-sm ce-copy" data-val="${hex.toUpperCase()}">Copy</button></div>
          <div class="ce-color-row"><code>rgb(${c.r}, ${c.g}, ${c.b})</code><button class="btn btn-secondary btn-sm ce-copy" data-val="rgb(${c.r}, ${c.g}, ${c.b})">Copy</button></div>
          <div class="ce-color-row"><code>hsl(${h}, ${s}%, ${l}%)</code><button class="btn btn-secondary btn-sm ce-copy" data-val="hsl(${h}, ${s}%, ${l}%)">Copy</button></div>
        </div>
      </div>`;
  }).join('');
  paletteEl.querySelectorAll('.ce-copy').forEach(btn => {
    btn.addEventListener('click', () => copyToClipboard(btn.dataset.val, btn, '✓'));
  });
}

function startExtract(container, file) {
  state.file = file;
  const img = new Image();
  if (state.objectUrl) URL.revokeObjectURL(state.objectUrl);
  state.objectUrl = URL.createObjectURL(file);

  img.onload = () => {
    state.img = img;
    const offCanvas = document.createElement('canvas');
    offCanvas.width = img.naturalWidth; offCanvas.height = img.naturalHeight;
    const offCtx = offCanvas.getContext('2d');
    offCtx.drawImage(img, 0, 0);
    state.canvas = offCanvas; state.ctx = offCtx;
    const imgData = offCtx.getImageData(0, 0, offCanvas.width, offCanvas.height);
    const topColors = extractColors(imgData, 3);

    container.innerHTML = `
      <div class="ce-section"><h3 class="ce-section-title">🎯 Top 3 Dominant Colors</h3><div class="ce-palette" id="ce-palette-auto"></div></div>
      <div class="ce-divider"></div>
      <div class="ce-section"><h3 class="ce-section-title">💧 Eyedropper — click anywhere on the image</h3>
        <div class="ce-layout">
          <div class="ce-preview-wrap"><div class="ce-preview ce-preview-eyedropper" id="ce-preview">
            <img src="${state.objectUrl}" id="ce-image" draggable="false" />
            <div class="ce-crosshair" id="ce-crosshair"></div>
            <div class="ce-magnifier" id="ce-magnifier"><div class="ce-mag-color" id="ce-mag-color"></div><span class="ce-mag-label" id="ce-mag-label"></span></div>
          </div></div>
          <div class="ce-picked-area"><div class="ce-picked-placeholder" id="ce-picked-placeholder">Click on the image to pick a color</div><div class="ce-palette" id="ce-palette-picked"></div></div>
        </div>
      </div>`;

    renderColorCards(document.getElementById('ce-palette-auto'), topColors);

    const imgEl = document.getElementById('ce-image');
    const crosshair = document.getElementById('ce-crosshair');
    const magnifier = document.getElementById('ce-magnifier');
    const magColor = document.getElementById('ce-mag-color');
    const magLabel = document.getElementById('ce-mag-label');
    const pickedPalette = document.getElementById('ce-palette-picked');
    const pickedPlaceholder = document.getElementById('ce-picked-placeholder');
    const pickedColors = [];

    function getPixelColor(e) {
      const rect = imgEl.getBoundingClientRect();
      const scaleX = img.naturalWidth / rect.width;
      const scaleY = img.naturalHeight / rect.height;
      const x = Math.floor((e.clientX - rect.left) * scaleX);
      const y = Math.floor((e.clientY - rect.top) * scaleY);
      if (x < 0 || x >= img.naturalWidth || y < 0 || y >= img.naturalHeight) return null;
      const pixel = state.ctx.getImageData(x, y, 1, 1).data;
      return { r: pixel[0], g: pixel[1], b: pixel[2] };
    }

    imgEl.addEventListener('mousemove', (e) => {
      const color = getPixelColor(e);
      if (!color) return;
      const rect = imgEl.getBoundingClientRect();
      const relX = e.clientX - rect.left; const relY = e.clientY - rect.top;
      crosshair.style.display = 'block'; crosshair.style.left = `${relX}px`; crosshair.style.top = `${relY}px`;
      magnifier.style.display = 'flex';
      magnifier.style.left = `${relX + 20}px`; magnifier.style.top = `${relY > 60 ? relY - 55 : relY + 25}px`;
      const hex = rgbToHex(color.r, color.g, color.b);
      magColor.style.background = hex; magLabel.textContent = hex.toUpperCase();
    });
    imgEl.addEventListener('mouseleave', () => { crosshair.style.display = 'none'; magnifier.style.display = 'none'; });
    imgEl.addEventListener('click', (e) => {
      const color = getPixelColor(e);
      if (!color) return;
      pickedColors.unshift(color);
      if (pickedColors.length > 10) pickedColors.pop();
      pickedPlaceholder.style.display = 'none';
      renderColorCards(pickedPalette, pickedColors);
    });
    imgEl.style.cursor = 'crosshair';
  };
  img.src = state.objectUrl;
}

export default {
  id: 'color-extractor',
  name: 'Color Extractor',
  description: 'Extract dominant colors and pick any color with the eyedropper',
  icon: '🎯',
  category: 'Image',
  render(container) { createDropZone(container, { accept: 'image/*', onFile: (file) => startExtract(container, file) }); },
  cleanup() { if (state.objectUrl) URL.revokeObjectURL(state.objectUrl); state = { file: null, img: null, canvas: null, ctx: null, objectUrl: null }; },
};
