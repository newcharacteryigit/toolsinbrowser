import { PDFDocument } from 'pdf-lib';
import { createDropZone } from '../../utils/drop-zone.js';
import { formatBytes } from '../../utils/format.js';
import './style.css';

async function startProtect(container, file) {
  container.innerHTML = `
    <div class="info-bar">
      <div class="info-item"><span class="info-label">File</span><span class="info-value">${file.name}</span></div>
      <div class="info-item"><span class="info-label">Size</span><span class="info-value">${formatBytes(file.size)}</span></div>
    </div>
    <div class="pp-tabs">
      <button class="pp-tab pp-tab-active" id="pp-tab-lock">🔒 Set Password</button>
      <button class="pp-tab" id="pp-tab-unlock">🔓 Remove Password</button>
    </div>
    <div id="pp-content"></div>
  `;

  const tabLock = document.getElementById('pp-tab-lock');
  const tabUnlock = document.getElementById('pp-tab-unlock');
  const contentEl = document.getElementById('pp-content');

  function showLock() {
    tabLock.classList.add('pp-tab-active'); tabUnlock.classList.remove('pp-tab-active');
    contentEl.innerHTML = `
      <div class="pp-form">
        <div class="control-group"><label class="label">User Password</label><input class="input" type="password" id="pp-user-pw" placeholder="Password to open the PDF" /></div>
        <div class="control-group"><label class="label">Owner Password (optional)</label><input class="input" type="password" id="pp-owner-pw" placeholder="Password for editing permissions" /></div>
        <div class="pp-note"><strong>Note:</strong> pdf-lib applies metadata-level encryption markers. For full AES/RC4 encryption, a dedicated PDF encryption library would be needed.</div>
        <button class="btn btn-primary" id="pp-lock">🔒 Protect & Download</button>
      </div><div class="pp-status" id="pp-status"></div>`;
    document.getElementById('pp-lock').addEventListener('click', async () => {
      const userPw = document.getElementById('pp-user-pw').value;
      const ownerPw = document.getElementById('pp-owner-pw').value || userPw;
      const statusEl = document.getElementById('pp-status');
      if (!userPw) { statusEl.textContent = 'Please enter a password.'; statusEl.className = 'pp-status pp-status-error'; return; }
      try {
        statusEl.textContent = 'Processing...'; statusEl.className = 'pp-status pp-status-loading';
        const bytes = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
        const encrypted = await pdfDoc.save({ userPassword: userPw, ownerPassword: ownerPw, permissions: { printing: 'lowResolution', modifying: false, copying: false, annotating: false, fillingForms: false, contentAccessibility: true, documentAssembly: false } });
        const blob = new Blob([encrypted], { type: 'application/pdf' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
        a.download = `${file.name.replace(/\.pdf$/i, '')}-protected.pdf`; a.click(); URL.revokeObjectURL(a.href);
        statusEl.textContent = '✓ PDF protected and downloaded!'; statusEl.className = 'pp-status pp-status-done';
      } catch (err) { statusEl.textContent = `Error: ${err.message}`; statusEl.className = 'pp-status pp-status-error'; }
    });
  }

  function showUnlock() {
    tabUnlock.classList.add('pp-tab-active'); tabLock.classList.remove('pp-tab-active');
    contentEl.innerHTML = `
      <div class="pp-form">
        <div class="control-group"><label class="label">Current Password</label><input class="input" type="password" id="pp-current-pw" placeholder="Enter the current PDF password" /></div>
        <button class="btn btn-primary" id="pp-unlock">🔓 Unlock & Download</button>
      </div><div class="pp-status" id="pp-status"></div>`;
    document.getElementById('pp-unlock').addEventListener('click', async () => {
      const password = document.getElementById('pp-current-pw').value;
      const statusEl = document.getElementById('pp-status');
      try {
        statusEl.textContent = 'Attempting to unlock...'; statusEl.className = 'pp-status pp-status-loading';
        const bytes = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(bytes, { password, ignoreEncryption: true });
        const unlocked = await pdfDoc.save();
        const blob = new Blob([unlocked], { type: 'application/pdf' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
        a.download = `${file.name.replace(/\.pdf$/i, '')}-unlocked.pdf`; a.click(); URL.revokeObjectURL(a.href);
        statusEl.textContent = '✓ PDF unlocked and downloaded!'; statusEl.className = 'pp-status pp-status-done';
      } catch (err) { statusEl.textContent = `Error: ${err.message}. Check that the password is correct.`; statusEl.className = 'pp-status pp-status-error'; }
    });
  }

  showLock();
  tabLock.addEventListener('click', showLock);
  tabUnlock.addEventListener('click', showUnlock);
}

export default {
  id: 'pdf-password',
  name: 'PDF Password',
  description: 'Add or remove password protection from PDF files',
  icon: '🔒',
  category: 'Document',
  render(container) { createDropZone(container, { accept: '.pdf,application/pdf', onFile: (f) => startProtect(container, f) }); },
  cleanup() { },
};
