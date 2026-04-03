import { createDropZone } from '../../utils/drop-zone.js';
import './style.css';

let state = { file: null, img: null, objectUrl: null };

function startWatermark(container, file) {
  state.file = file;
  const img = new Image();
  if (state.objectUrl) URL.revokeObjectURL(state.objectUrl);
  state.objectUrl = URL.createObjectURL(file);

  img.onload = () => {
    state.img = img;
    container.innerHTML = `
      <div class="controls-row">
        <div class="control-group" style="flex:1;"><label class="label">Watermark Text</label><input class="input" type="text" id="wm-text" value="ToolsInBrowser" /></div>
        <div class="control-group"><label class="label">Font Size</label><input class="input" type="number" id="wm-size" value="48" min="10" max="200" style="width:80px;" /></div>
        <div class="control-group"><label class="label">Color</label><input type="color" id="wm-color" value="#ffffff" class="input" style="width:50px;height:36px;padding:2px;" /></div>
      </div>
      <div class="controls-row">
        <div class="control-group"><label class="label">Opacity</label><input type="range" id="wm-opacity" min="5" max="100" value="30" class="wm-slider" /><span id="wm-opacity-val" style="font-size:var(--font-sm);color:var(--text-secondary);">30%</span></div>
        <div class="control-group"><label class="label">Position</label><select class="select" id="wm-position"><option value="center">Center</option><option value="tile">Tile (Repeat)</option><option value="bottom-right">Bottom Right</option><option value="bottom-left">Bottom Left</option><option value="top-right">Top Right</option><option value="top-left">Top Left</option></select></div>
        <div class="control-group"><label class="label">Rotation</label><input class="input" type="number" id="wm-rotation" value="-30" min="-90" max="90" style="width:80px;" /></div>
        <div class="control-group"><label class="label" style="visibility:hidden;">Apply</label><button class="btn btn-primary" id="wm-apply">Apply Watermark</button></div>
      </div>
      <div class="preview-area" id="wm-preview"><canvas id="wm-canvas"></canvas></div>
      <div class="actions-bar" id="wm-actions" style="display:none;"><button class="btn btn-primary" id="wm-download">⬇ Download</button></div>
    `;

    const opSlider = document.getElementById('wm-opacity');
    const opVal = document.getElementById('wm-opacity-val');
    opSlider.addEventListener('input', () => { opVal.textContent = opSlider.value + '%'; });

    const canvas = document.getElementById('wm-canvas');
    canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
    canvas.style.maxWidth = '100%'; canvas.style.maxHeight = '500px';
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);

    document.getElementById('wm-apply').addEventListener('click', () => {
      const text = document.getElementById('wm-text').value || 'Watermark';
      const fontSize = parseInt(document.getElementById('wm-size').value) || 48;
      const color = document.getElementById('wm-color').value;
      const opacity = parseInt(opSlider.value) / 100;
      const position = document.getElementById('wm-position').value;
      const rotation = (parseInt(document.getElementById('wm-rotation').value) || 0) * Math.PI / 180;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      ctx.globalAlpha = opacity; ctx.fillStyle = color;
      ctx.font = `bold ${fontSize}px Inter, sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (position === 'tile') {
        const stepX = fontSize * text.length * 0.5 + 60; const stepY = fontSize * 3;
        for (let y = -canvas.height; y < canvas.height * 2; y += stepY) { for (let x = -canvas.width; x < canvas.width * 2; x += stepX) { ctx.save(); ctx.translate(x, y); ctx.rotate(rotation); ctx.fillText(text, 0, 0); ctx.restore(); } }
      } else {
        let x, y;
        switch (position) {
          case 'center': x = canvas.width / 2; y = canvas.height / 2; break;
          case 'bottom-right': x = canvas.width - fontSize * 2; y = canvas.height - fontSize; ctx.textAlign = 'right'; break;
          case 'bottom-left': x = fontSize * 2; y = canvas.height - fontSize; ctx.textAlign = 'left'; break;
          case 'top-right': x = canvas.width - fontSize * 2; y = fontSize; ctx.textAlign = 'right'; break;
          case 'top-left': x = fontSize * 2; y = fontSize; ctx.textAlign = 'left'; break;
          default: x = canvas.width / 2; y = canvas.height / 2;
        }
        ctx.save(); ctx.translate(x, y); ctx.rotate(rotation); ctx.fillText(text, 0, 0); ctx.restore();
      }
      ctx.globalAlpha = 1;
      document.getElementById('wm-actions').style.display = '';
    });

    document.getElementById('wm-download').addEventListener('click', () => {
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      const baseName = file.name.replace(/\.[^.]+$/, '');
      a.download = `${baseName}-watermarked.png`;
      a.click();
    });
  };
  img.src = state.objectUrl;
}

export default {
  id: 'watermark',
  name: 'Image Watermark',
  description: 'Add text watermarks to images with custom position, opacity and style',
  icon: '💦',
  category: 'Image',
  render(container) { createDropZone(container, { accept: 'image/*', onFile: (file) => startWatermark(container, file) }); },
  cleanup() { if (state.objectUrl) URL.revokeObjectURL(state.objectUrl); state = { file: null, img: null, objectUrl: null }; },
};
