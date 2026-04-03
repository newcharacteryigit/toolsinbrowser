import { PDFDocument } from 'pdf-lib';
import { createDropZone } from '../../utils/drop-zone.js';
import './style.css';

let state = { file: null, pages: [] };

async function startManaging(container, file) {
    state.file = file;
    const bytes = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(bytes);
    const pageCount = pdfDoc.getPageCount();
    state.pages = Array.from({ length: pageCount }, (_, i) => i);

    container.innerHTML = `
    <div class="info-bar">
      <div class="info-item"><span class="info-label">File</span><span class="info-value">${file.name}</span></div>
      <div class="info-item"><span class="info-label">Pages</span><span class="info-value" id="pm-count">${pageCount}</span></div>
    </div>
    <div class="pm-pages" id="pm-pages"></div>
    <div class="actions-bar"><button class="btn btn-primary" id="pm-save">💾 Save PDF</button></div>
    <div class="pm-status" id="pm-status"></div>
  `;

    function renderPages() {
        const listEl = document.getElementById('pm-pages');
        document.getElementById('pm-count').textContent = state.pages.length;
        listEl.innerHTML = state.pages.map((p, i) => `
      <div class="pm-page-item" draggable="true" data-index="${i}">
        <span class="pm-grip">☰</span>
        <span class="pm-page-num">Page ${p + 1}</span>
        <button class="pm-delete" data-index="${i}" title="Remove page">✕</button>
      </div>`).join('');

        listEl.querySelectorAll('.pm-delete').forEach(btn => {
            btn.addEventListener('click', () => { state.pages.splice(parseInt(btn.dataset.index), 1); renderPages(); });
        });

        let dragSrc = null;
        listEl.querySelectorAll('.pm-page-item').forEach(item => {
            item.addEventListener('dragstart', (e) => { dragSrc = parseInt(item.dataset.index); item.classList.add('pm-dragging'); e.dataTransfer.effectAllowed = 'move'; });
            item.addEventListener('dragover', (e) => { e.preventDefault(); item.classList.add('pm-drag-over'); });
            item.addEventListener('dragleave', () => item.classList.remove('pm-drag-over'));
            item.addEventListener('drop', (e) => { e.preventDefault(); item.classList.remove('pm-drag-over'); const dropIdx = parseInt(item.dataset.index); if (dragSrc !== null && dragSrc !== dropIdx) { const [moved] = state.pages.splice(dragSrc, 1); state.pages.splice(dropIdx, 0, moved); renderPages(); } });
            item.addEventListener('dragend', () => item.classList.remove('pm-dragging'));
        });
    }
    renderPages();

    document.getElementById('pm-save').addEventListener('click', async () => {
        const statusEl = document.getElementById('pm-status');
        try {
            statusEl.textContent = 'Building PDF...'; statusEl.className = 'pm-status pm-status-loading';
            const srcDoc = await PDFDocument.load(bytes);
            const newDoc = await PDFDocument.create();
            for (const pageIdx of state.pages) { const [p] = await newDoc.copyPages(srcDoc, [pageIdx]); newDoc.addPage(p); }
            const out = await newDoc.save();
            const blob = new Blob([out], { type: 'application/pdf' });
            const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
            const baseName = file.name.replace(/\.pdf$/i, '');
            a.download = `${baseName}-edited.pdf`; a.click(); URL.revokeObjectURL(a.href);
            statusEl.textContent = '✓ Saved!'; statusEl.className = 'pm-status pm-status-done';
        } catch (err) { statusEl.textContent = `Error: ${err.message}`; statusEl.className = 'pm-status pm-status-error'; }
    });
}

export default {
    id: 'pdf-manager',
    name: 'PDF Manager',
    description: 'Reorder, delete and rearrange pages in a PDF file',
    icon: '📑',
    category: 'Document',
    render(container) { createDropZone(container, { accept: '.pdf,application/pdf', onFile: (f) => startManaging(container, f) }); },
    cleanup() { state = { file: null, pages: [] }; },
};
