import { PDFDocument } from 'pdf-lib';
import { createDropZone } from '../../utils/drop-zone.js';
import { formatBytes } from '../../utils/format.js';
import './style.css';

let state = { files: [] };

function startMerge(container, files) {
    state.files = Array.from(files);

    container.innerHTML = `
    <div class="info-bar"><div class="info-item"><span class="info-label">Files</span><span class="info-value" id="merge-count">${state.files.length}</span></div></div>
    <div class="merge-list" id="merge-list"></div>
    <div class="merge-add"><button class="btn btn-secondary" id="merge-add-more">+ Add More PDFs</button><input type="file" accept=".pdf,application/pdf" multiple id="merge-add-input" style="display:none;" /></div>
    <div class="actions-bar"><button class="btn btn-primary" id="merge-go">📄 Merge PDFs</button></div>
    <div class="merge-status" id="merge-status"></div>
  `;

    function renderList() {
        document.getElementById('merge-count').textContent = state.files.length;
        const listEl = document.getElementById('merge-list');
        listEl.innerHTML = state.files.map((f, i) => `
      <div class="merge-file-item" draggable="true" data-index="${i}">
        <span class="merge-grip">☰</span><span class="merge-name">${f.name}</span><span class="merge-size">${formatBytes(f.size)}</span>
        <button class="merge-delete" data-index="${i}">✕</button>
      </div>`).join('');
        listEl.querySelectorAll('.merge-delete').forEach(btn => { btn.addEventListener('click', () => { state.files.splice(parseInt(btn.dataset.index), 1); renderList(); }); });

        let dragSrc = null;
        listEl.querySelectorAll('.merge-file-item').forEach(item => {
            item.addEventListener('dragstart', (e) => { dragSrc = parseInt(item.dataset.index); item.classList.add('merge-dragging'); e.dataTransfer.effectAllowed = 'move'; });
            item.addEventListener('dragover', (e) => { e.preventDefault(); item.classList.add('merge-drag-over'); });
            item.addEventListener('dragleave', () => item.classList.remove('merge-drag-over'));
            item.addEventListener('drop', (e) => { e.preventDefault(); item.classList.remove('merge-drag-over'); const dropIdx = parseInt(item.dataset.index); if (dragSrc !== null && dragSrc !== dropIdx) { const [moved] = state.files.splice(dragSrc, 1); state.files.splice(dropIdx, 0, moved); renderList(); } });
            item.addEventListener('dragend', () => item.classList.remove('merge-dragging'));
        });
    }
    renderList();

    document.getElementById('merge-add-more').addEventListener('click', () => document.getElementById('merge-add-input').click());
    document.getElementById('merge-add-input').addEventListener('change', (e) => { state.files.push(...Array.from(e.target.files)); renderList(); e.target.value = ''; });

    document.getElementById('merge-go').addEventListener('click', async () => {
        const statusEl = document.getElementById('merge-status');
        try {
            statusEl.textContent = 'Merging...'; statusEl.className = 'merge-status merge-status-loading';
            const merged = await PDFDocument.create();
            for (const file of state.files) {
                const bytes = await file.arrayBuffer();
                const src = await PDFDocument.load(bytes);
                const pages = await merged.copyPages(src, src.getPageIndices());
                pages.forEach(p => merged.addPage(p));
            }
            const out = await merged.save();
            const blob = new Blob([out], { type: 'application/pdf' });
            const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
            a.download = 'merged.pdf'; a.click(); URL.revokeObjectURL(a.href);
            statusEl.textContent = `✓ Merged ${state.files.length} PDFs (${formatBytes(blob.size)})`; statusEl.className = 'merge-status merge-status-done';
        } catch (err) { statusEl.textContent = `Error: ${err.message}`; statusEl.className = 'merge-status merge-status-error'; }
    });
}

export default {
    id: 'pdf-merge',
    name: 'PDF Merge',
    description: 'Combine multiple PDF files into a single document',
    icon: '📎',
    category: 'Document',
    render(container) { createDropZone(container, { accept: '.pdf,application/pdf', multiple: true, subtitle: 'Upload multiple PDFs to merge', onFiles: (files) => startMerge(container, files) }); },
    cleanup() { state = { files: [] }; },
};
