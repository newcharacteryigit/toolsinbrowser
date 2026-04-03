import { PDFDocument } from 'pdf-lib';
import { createDropZone } from '../../utils/drop-zone.js';
import { formatBytes } from '../../utils/format.js';
import './style.css';

let state = { files: [] };

function startImagesToPdf(container, files) {
    state.files = Array.isArray(files) ? files : Array.from(files);

    container.innerHTML = `
    <div class="info-bar"><div class="info-item"><span class="info-label">Images</span><span class="info-value" id="i2p-count">${state.files.length}</span></div></div>
    <div class="controls-row">
      <div class="control-group"><label class="label">Page Size</label><select class="select" id="i2p-size"><option value="fit">Fit to Image</option><option value="a4">A4 (210×297mm)</option><option value="letter">Letter (8.5×11in)</option></select></div>
      <div class="control-group"><label class="label">Orientation</label><select class="select" id="i2p-orientation"><option value="auto">Auto (based on image)</option><option value="portrait">Portrait</option><option value="landscape">Landscape</option></select></div>
    </div>
    <div class="i2p-images-list" id="i2p-list"></div>
    <div class="i2p-drop-more"><button class="btn btn-secondary" id="i2p-add-more">+ Add More Images</button><input type="file" accept="image/png,image/jpeg,image/jpg" multiple id="i2p-more-input" style="display:none;" /></div>
    <div class="actions-bar"><button class="btn btn-primary" id="i2p-generate">📄 Generate PDF</button></div>
    <div class="i2p-status" id="i2p-status"></div>
  `;

    const listEl = document.getElementById('i2p-list');
    const thumbUrls = [];

    function renderFileList() {
        document.getElementById('i2p-count').textContent = state.files.length;
        // Revoke old thumb URLs
        thumbUrls.forEach(u => URL.revokeObjectURL(u));
        thumbUrls.length = 0;

        listEl.innerHTML = state.files.map((f, i) => `
      <div class="i2p-image-item" draggable="true" data-index="${i}">
        <span class="i2p-grip">☰</span><span class="i2p-thumb" id="i2p-thumb-${i}"></span>
        <span class="i2p-name">${f.name}</span><span class="i2p-size">${formatBytes(f.size)}</span>
        <button class="i2p-delete" data-index="${i}" title="Remove">✕</button>
      </div>`).join('');

        state.files.forEach((f, i) => {
            const thumbEl = document.getElementById(`i2p-thumb-${i}`);
            if (thumbEl) { const url = URL.createObjectURL(f); thumbUrls.push(url); thumbEl.style.backgroundImage = `url(${url})`; }
        });

        listEl.querySelectorAll('.i2p-delete').forEach(btn => { btn.addEventListener('click', () => { state.files.splice(parseInt(btn.dataset.index), 1); renderFileList(); }); });

        let dragSrcIdx = null;
        listEl.querySelectorAll('.i2p-image-item').forEach(item => {
            item.addEventListener('dragstart', (e) => { dragSrcIdx = parseInt(item.dataset.index); item.classList.add('i2p-dragging'); e.dataTransfer.effectAllowed = 'move'; });
            item.addEventListener('dragover', (e) => { e.preventDefault(); item.classList.add('i2p-drag-over'); });
            item.addEventListener('dragleave', () => item.classList.remove('i2p-drag-over'));
            item.addEventListener('drop', (e) => { e.preventDefault(); item.classList.remove('i2p-drag-over'); const dropIdx = parseInt(item.dataset.index); if (dragSrcIdx !== null && dragSrcIdx !== dropIdx) { const [moved] = state.files.splice(dragSrcIdx, 1); state.files.splice(dropIdx, 0, moved); renderFileList(); } });
            item.addEventListener('dragend', () => item.classList.remove('i2p-dragging'));
        });
    }
    renderFileList();

    document.getElementById('i2p-add-more').addEventListener('click', () => document.getElementById('i2p-more-input').click());
    document.getElementById('i2p-more-input').addEventListener('change', (e) => { state.files.push(...Array.from(e.target.files).filter(f => f.type.startsWith('image/'))); renderFileList(); e.target.value = ''; });

    document.getElementById('i2p-generate').addEventListener('click', async () => {
        const statusEl = document.getElementById('i2p-status');
        const pageSize = document.getElementById('i2p-size').value;
        const orientation = document.getElementById('i2p-orientation').value;
        if (state.files.length === 0) { statusEl.textContent = 'No images to convert.'; statusEl.className = 'i2p-status i2p-status-error'; return; }
        statusEl.textContent = 'Generating PDF...'; statusEl.className = 'i2p-status i2p-status-loading';
        try {
            const pdfDoc = await PDFDocument.create();
            for (let i = 0; i < state.files.length; i++) {
                const file = state.files[i];
                statusEl.textContent = `Processing image ${i + 1} of ${state.files.length}...`;
                const bytes = new Uint8Array(await file.arrayBuffer());
                let img = file.type === 'image/png' ? await pdfDoc.embedPng(bytes) : await pdfDoc.embedJpg(bytes);
                let pageW, pageH;
                if (pageSize === 'fit') { pageW = img.width; pageH = img.height; }
                else { pageW = pageSize === 'a4' ? 595.28 : 612; pageH = pageSize === 'a4' ? 841.89 : 792; const isLandscape = img.width > img.height; if (orientation === 'landscape' || (orientation === 'auto' && isLandscape)) [pageW, pageH] = [pageH, pageW]; }
                const page = pdfDoc.addPage([pageW, pageH]);
                if (pageSize === 'fit') { page.drawImage(img, { x: 0, y: 0, width: pageW, height: pageH }); }
                else { const pad = 20; const scale = Math.min((pageW - pad * 2) / img.width, (pageH - pad * 2) / img.height); const dW = img.width * scale, dH = img.height * scale; page.drawImage(img, { x: (pageW - dW) / 2, y: (pageH - dH) / 2, width: dW, height: dH }); }
            }
            const pdfBytes = await pdfDoc.save();
            const blob = new Blob([pdfBytes], { type: 'application/pdf' });
            const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
            a.download = 'images.pdf'; a.click(); URL.revokeObjectURL(a.href);
            statusEl.textContent = `PDF generated successfully! ${state.files.length} pages.`; statusEl.className = 'i2p-status i2p-status-done';
        } catch (err) { statusEl.textContent = `Error: ${err.message}`; statusEl.className = 'i2p-status i2p-status-error'; }
    });
}

export default {
    id: 'images-to-pdf',
    name: 'Images to PDF',
    description: 'Combine multiple images into a single PDF document',
    icon: '🖼️',
    category: 'Document',
    render(container) { createDropZone(container, { accept: 'image/png,image/jpeg,image/jpg', multiple: true, subtitle: 'Supports PNG, JPEG, and multiple files', onFiles: (files) => startImagesToPdf(container, files) }); },
    cleanup() { state = { files: [] }; },
};
