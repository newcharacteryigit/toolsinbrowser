import Cropper from 'cropperjs';
import 'cropperjs/dist/cropper.css';
import { createDropZone } from '../../utils/drop-zone.js';
import './style.css';

let cropper = null;
let originalFile = null;
let objectUrl = null;

function startCropping(container, file) {
  originalFile = file;
  container.innerHTML = `
    <div class="crop-controls">
      <div class="controls-row">
        <div class="control-group">
          <label class="label">Aspect Ratio</label>
          <select class="select" id="crop-aspect">
            <option value="free">Free</option>
            <option value="1">1:1</option>
            <option value="${4 / 3}">4:3</option>
            <option value="${16 / 9}">16:9</option>
            <option value="${3 / 2}">3:2</option>
            <option value="${21 / 9}">21:9</option>
          </select>
        </div>
        <div class="control-group">
          <label class="label">Output Format</label>
          <select class="select" id="crop-format">
            <option value="image/png">PNG</option>
            <option value="image/jpeg">JPEG</option>
            <option value="image/webp">WebP</option>
          </select>
        </div>
      </div>
    </div>
    <div class="crop-canvas-wrapper">
      <img id="crop-image" />
    </div>
    <div class="actions-bar">
      <button class="btn btn-secondary" id="crop-reset">↺ Reset</button>
      <button class="btn btn-primary" id="crop-download">⬇ Download Cropped</button>
    </div>
  `;

  const img = document.getElementById('crop-image');
  if (objectUrl) URL.revokeObjectURL(objectUrl);
  objectUrl = URL.createObjectURL(file);
  img.src = objectUrl;

  img.onload = () => {
    cropper = new Cropper(img, {
      viewMode: 1,
      autoCropArea: 0.8,
      responsive: true,
      background: true,
    });
  };

  document.getElementById('crop-aspect').addEventListener('change', (e) => {
    const val = e.target.value;
    cropper.setAspectRatio(val === 'free' ? NaN : parseFloat(val));
  });

  document.getElementById('crop-reset').addEventListener('click', () => {
    cropper.reset();
  });

  document.getElementById('crop-download').addEventListener('click', () => {
    const format = document.getElementById('crop-format').value;
    const quality = format === 'image/png' ? 1 : 0.92;
    const canvas = cropper.getCroppedCanvas();
    canvas.toBlob((blob) => {
      const ext = format.split('/')[1];
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      const baseName = originalFile.name.replace(/\.[^.]+$/, '');
      a.download = `${baseName}-cropped.${ext}`;
      a.click();
      URL.revokeObjectURL(a.href);
    }, format, quality);
  });
}

export default {
  id: 'image-crop',
  name: 'Image Crop',
  description: 'Crop images to any size or aspect ratio',
  icon: '✂️',
  category: 'Image',

  render(container) {
    createDropZone(container, { accept: 'image/*', onFile: (file) => startCropping(container, file) });
  },

  cleanup() {
    if (cropper) { cropper.destroy(); cropper = null; }
    if (objectUrl) { URL.revokeObjectURL(objectUrl); objectUrl = null; }
    originalFile = null;
  },
};
