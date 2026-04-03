import QRCode from 'qrcode';
import jsQR from 'jsqr';
import { createDropZone } from '../../utils/drop-zone.js';
import { copyToClipboard } from '../../utils/clipboard.js';
import { escapeHtml } from '../../utils/html.js';
import './style.css';

export default {
  id: 'qr-code',
  name: 'QR Code',
  description: 'Generate and read QR codes from text, URLs, or images',
  icon: '📱',
  category: 'Utility',

  render(container) {
    container.innerHTML = `
      <div class="qr-tabs">
        <button class="qr-tab qr-tab-active" id="qr-tab-gen">Generate</button>
        <button class="qr-tab" id="qr-tab-read">Read</button>
      </div>
      <div id="qr-content"></div>
    `;

    const contentEl = document.getElementById('qr-content');

    function showGenerate() {
      document.getElementById('qr-tab-gen').classList.add('qr-tab-active');
      document.getElementById('qr-tab-read').classList.remove('qr-tab-active');
      contentEl.innerHTML = `
        <div class="control-group" style="margin-bottom:var(--space-md);">
          <label class="label">Text or URL</label>
          <textarea class="input" id="qr-input" rows="3" placeholder="Enter text or URL to encode..."></textarea>
        </div>
        <div class="controls-row">
          <div class="control-group"><label class="label">Size (px)</label><input class="input" type="number" id="qr-size" value="300" min="100" max="1000" style="width:90px;" /></div>
          <div class="control-group"><label class="label">Foreground</label><input type="color" id="qr-fg" value="#000000" class="input" style="width:50px;height:36px;padding:2px;" /></div>
          <div class="control-group"><label class="label">Background</label><input type="color" id="qr-bg" value="#ffffff" class="input" style="width:50px;height:36px;padding:2px;" /></div>
          <div class="control-group"><label class="label" style="visibility:hidden;">Gen</label><button class="btn btn-primary" id="qr-generate">Generate QR</button></div>
        </div>
        <div class="qr-preview" id="qr-preview"></div>
        <div class="actions-bar" id="qr-gen-actions" style="display:none;">
          <button class="btn btn-primary" id="qr-download">⬇ Download PNG</button>
        </div>
      `;

      document.getElementById('qr-generate').addEventListener('click', async () => {
        const text = document.getElementById('qr-input').value.trim();
        if (!text) return;
        const size = parseInt(document.getElementById('qr-size').value) || 300;
        const fg = document.getElementById('qr-fg').value;
        const bg = document.getElementById('qr-bg').value;

        try {
          const dataUrl = await QRCode.toDataURL(text, { width: size, margin: 2, color: { dark: fg, light: bg } });
          document.getElementById('qr-preview').innerHTML = `<img src="${dataUrl}" />`;
          document.getElementById('qr-gen-actions').style.display = '';
          document.getElementById('qr-download').onclick = () => { const a = document.createElement('a'); a.href = dataUrl; a.download = 'qrcode.png'; a.click(); };
        } catch (err) { document.getElementById('qr-preview').innerHTML = `<p style="color:var(--danger);">Error: ${err.message}</p>`; }
      });
    }

    function showRead() {
      document.getElementById('qr-tab-read').classList.add('qr-tab-active');
      document.getElementById('qr-tab-gen').classList.remove('qr-tab-active');
      contentEl.innerHTML = `<div id="qr-read-zone"></div><div class="qr-read-result" id="qr-read-result"></div>`;

      createDropZone(document.getElementById('qr-read-zone'), {
        accept: 'image/*',
        onFile: (file) => {
          const img = new Image();
          const url = URL.createObjectURL(file);
          img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0);
            const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const code = jsQR(imgData.data, canvas.width, canvas.height);
            URL.revokeObjectURL(url);
            if (code) {
              document.getElementById('qr-read-result').innerHTML = `
                  <div class="qr-read-success">
                    <h4>QR Code Found!</h4>
                    <div class="qr-read-data" id="qr-data">${escapeHtml(code.data)}</div>
                    <button class="btn btn-secondary btn-sm" id="qr-copy-data">📋 Copy</button>
                  </div>`;
              document.getElementById('qr-copy-data').addEventListener('click', (e) => copyToClipboard(code.data, e.target));
            } else {
              document.getElementById('qr-read-result').innerHTML = `<p style="color:var(--danger);text-align:center;padding:var(--space-lg);">No QR code found in the image.</p>`;
            }
          };
          img.src = url;
        }
      });
    }

    showGenerate();
    document.getElementById('qr-tab-gen').addEventListener('click', showGenerate);
    document.getElementById('qr-tab-read').addEventListener('click', showRead);
  },
  cleanup() { },
};
