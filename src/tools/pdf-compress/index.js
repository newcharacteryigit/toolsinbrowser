import { PDFDocument } from 'pdf-lib';
import { createDropZone } from '../../utils/drop-zone.js';
import { formatBytes } from '../../utils/format.js';
import './style.css';

async function startCompress(container, file) {
  container.innerHTML = `
    <div class="info-bar">
      <div class="info-item"><span class="info-label">File</span><span class="info-value">${file.name}</span></div>
      <div class="info-item"><span class="info-label">Original Size</span><span class="info-value">${formatBytes(file.size)}</span></div>
    </div>
    <div class="controls-row">
      <div class="control-group"><label class="label"><input type="checkbox" id="pc-strip-meta" checked /> Strip Metadata</label></div>
    </div>
    <div class="pc-status" id="pc-status">Processing...</div>
    <div class="actions-bar" id="pc-actions" style="display:none;"><button class="btn btn-primary" id="pc-download">⬇ Download Compressed</button></div>
  `;

  try {
    const statusEl = document.getElementById('pc-status');
    statusEl.className = 'pc-status pc-status-loading';
    const bytes = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(bytes);
    const stripMeta = document.getElementById('pc-strip-meta').checked;
    if (stripMeta) { pdfDoc.setTitle(''); pdfDoc.setAuthor(''); pdfDoc.setSubject(''); pdfDoc.setKeywords([]); pdfDoc.setProducer(''); pdfDoc.setCreator(''); }
    const compressed = await pdfDoc.save();
    const blob = new Blob([compressed], { type: 'application/pdf' });
    const savings = ((1 - blob.size / file.size) * 100).toFixed(1);
    statusEl.textContent = `Compressed: ${formatBytes(blob.size)} (${savings > 0 ? savings + '% smaller' : 'no size reduction'})`;
    statusEl.className = 'pc-status pc-status-done';
    document.getElementById('pc-actions').style.display = '';
    document.getElementById('pc-download').addEventListener('click', () => {
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
      const baseName = file.name.replace(/\.pdf$/i, '');
      a.download = `${baseName}-compressed.pdf`; a.click(); URL.revokeObjectURL(a.href);
    });
  } catch (err) {
    document.getElementById('pc-status').textContent = `Error: ${err.message}`;
    document.getElementById('pc-status').className = 'pc-status pc-status-error';
  }
}

export default {
  id: 'pdf-compress',
  name: 'PDF Compress',
  description: 'Reduce PDF file size by optimizing and removing metadata',
  icon: '🗜️',
  category: 'Document',
  render(container) { createDropZone(container, { accept: '.pdf,application/pdf', onFile: (f) => startCompress(container, f) }); },
  cleanup() { },
};
