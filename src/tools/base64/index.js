import { copyToClipboard } from '../../utils/clipboard.js';
import './style.css';

export default {
  id: 'base64',
  name: 'Base64 Encode/Decode',
  description: 'Encode text or files to Base64 and decode Base64 back to text',
  icon: '🔐',
  category: 'Developer',

  render(container) {
    container.innerHTML = `
      <div class="b64-tabs">
        <button class="b64-tab b64-tab-active" id="b64-tab-text">Text</button>
        <button class="b64-tab" id="b64-tab-file">File</button>
      </div>
      <div id="b64-content"></div>
    `;

    const contentEl = document.getElementById('b64-content');

    function showText() {
      document.getElementById('b64-tab-text').classList.add('b64-tab-active');
      document.getElementById('b64-tab-file').classList.remove('b64-tab-active');
      contentEl.innerHTML = `
        <div class="control-group" style="margin-bottom:var(--space-md);"><label class="label">Input</label><textarea class="input b64-textarea" id="b64-input" rows="5" placeholder="Enter text or Base64 string..."></textarea></div>
        <div style="display:flex;gap:var(--space-sm);margin-bottom:var(--space-md);"><button class="btn btn-primary" id="b64-encode">Encode →</button><button class="btn btn-secondary" id="b64-decode">← Decode</button></div>
        <div class="control-group"><label class="label">Output</label><textarea class="input b64-textarea b64-output" id="b64-output" rows="5" readonly></textarea></div>
        <div style="text-align:right;margin-top:var(--space-sm);"><button class="btn btn-secondary btn-sm" id="b64-copy">📋 Copy Output</button></div>
        <div class="b64-status" id="b64-status"></div>
      `;
      document.getElementById('b64-encode').addEventListener('click', () => { try { document.getElementById('b64-output').value = btoa(unescape(encodeURIComponent(document.getElementById('b64-input').value))); document.getElementById('b64-status').textContent = ''; } catch (e) { document.getElementById('b64-status').textContent = 'Error encoding: ' + e.message; document.getElementById('b64-status').className = 'b64-status b64-status-error'; } });
      document.getElementById('b64-decode').addEventListener('click', () => { try { document.getElementById('b64-output').value = decodeURIComponent(escape(atob(document.getElementById('b64-input').value))); document.getElementById('b64-status').textContent = ''; } catch (e) { document.getElementById('b64-status').textContent = 'Error decoding: Invalid Base64 string'; document.getElementById('b64-status').className = 'b64-status b64-status-error'; } });
      document.getElementById('b64-copy').addEventListener('click', (e) => { copyToClipboard(document.getElementById('b64-output').value, e.target); });
    }

    function showFile() {
      document.getElementById('b64-tab-file').classList.add('b64-tab-active');
      document.getElementById('b64-tab-text').classList.remove('b64-tab-active');
      contentEl.innerHTML = `
        <div class="drop-zone" id="b64-drop"><div class="drop-zone-icon">📁</div><div class="drop-zone-text"><strong>Click to upload</strong> or drag & drop any file</div><input type="file" /></div>
        <div class="control-group" style="margin-top:var(--space-md);"><label class="label">Base64 Output</label><textarea class="input b64-textarea b64-output" id="b64-file-output" rows="8" readonly placeholder="File Base64 will appear here..."></textarea></div>
        <div style="text-align:right;margin-top:var(--space-sm);"><button class="btn btn-secondary btn-sm" id="b64-file-copy">📋 Copy</button></div>
      `;
      const drop = document.getElementById('b64-drop'); const input = drop.querySelector('input');
      drop.addEventListener('click', () => input.click());
      drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('drag-over'); });
      drop.addEventListener('dragleave', () => drop.classList.remove('drag-over'));
      drop.addEventListener('drop', (e) => { e.preventDefault(); drop.classList.remove('drag-over'); if (e.dataTransfer.files[0]) encodeFile(e.dataTransfer.files[0]); });
      input.addEventListener('change', () => { if (input.files[0]) encodeFile(input.files[0]); });
      function encodeFile(file) { const reader = new FileReader(); reader.onload = () => { document.getElementById('b64-file-output').value = reader.result; }; reader.readAsDataURL(file); }
      document.getElementById('b64-file-copy').addEventListener('click', (e) => { copyToClipboard(document.getElementById('b64-file-output').value, e.target); });
    }

    showText();
    document.getElementById('b64-tab-text').addEventListener('click', showText);
    document.getElementById('b64-tab-file').addEventListener('click', showFile);
  },
  cleanup() { },
};
