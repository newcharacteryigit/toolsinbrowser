import './style.css';
import { createDropZone } from '../../utils/drop-zone.js';

export default {
    id: 'exif-viewer',
    name: 'EXIF Viewer/Remover',
    description: 'View EXIF metadata in images and download a clean copy with metadata removed',
    icon: '🔎',
    category: 'Image',

    render(container) {
        let objectUrl = null;

        createDropZone(container, {
            accept: 'image/*',
            subtitle: 'JPEG, PNG, WebP — EXIF data will be extracted and displayed',
            onFile: (file) => processImage(container, file),
        });

        async function processImage(cnt, file) {
            if (objectUrl) URL.revokeObjectURL(objectUrl);

            // Dynamically import exifr only when needed
            const exifr = await import('exifr');

            let exifData = null;
            try {
                exifData = await exifr.parse(file, {
                    tiff: true, exif: true, gps: true, iptc: false, xmp: false, icc: false,
                });
            } catch (e) {
                exifData = null;
            }

            objectUrl = URL.createObjectURL(file);

            cnt.innerHTML = `
                <div class="exif-layout">
                    <div class="exif-preview-col">
                        <img src="${objectUrl}" class="exif-preview-img" alt="Preview" />
                        <div class="exif-file-info">
                            <div class="exif-info-row"><span>Name</span><span>${file.name}</span></div>
                            <div class="exif-info-row"><span>Size</span><span>${(file.size / 1024).toFixed(1)} KB</span></div>
                            <div class="exif-info-row"><span>Type</span><span>${file.type || 'unknown'}</span></div>
                        </div>
                        <div class="exif-actions">
                            <button class="btn btn-primary" id="exif-remove-btn">Download without EXIF</button>
                            <button class="btn btn-secondary btn-sm" id="exif-new-btn">Choose another file</button>
                        </div>
                    </div>
                    <div class="exif-data-col">
                        <div class="exif-data-header">
                            <span class="exif-data-title">EXIF Metadata</span>
                            <span id="exif-count" class="exif-count"></span>
                        </div>
                        <div id="exif-table-wrap" class="exif-table-wrap"></div>
                    </div>
                </div>
            `;

            renderExifTable(exifData);

            document.getElementById('exif-remove-btn').addEventListener('click', () => stripExif(file));
            document.getElementById('exif-new-btn').addEventListener('click', () => {
                if (objectUrl) { URL.revokeObjectURL(objectUrl); objectUrl = null; }
                cnt.innerHTML = '';
                cnt.style.padding = '0';
                createDropZone(cnt, {
                    accept: 'image/*',
                    subtitle: 'JPEG, PNG, WebP — EXIF data will be extracted and displayed',
                    onFile: (f) => processImage(cnt, f),
                });
            });
        }

        function renderExifTable(data) {
            const wrap = document.getElementById('exif-table-wrap');
            const countEl = document.getElementById('exif-count');

            if (!data || Object.keys(data).length === 0) {
                countEl.textContent = 'No EXIF data found';
                wrap.innerHTML = '<div class="exif-empty">No readable EXIF metadata found in this image.</div>';
                return;
            }

            const entries = Object.entries(data).filter(([, v]) => v !== undefined && v !== null);
            countEl.textContent = `${entries.length} tags`;

            const rows = entries.map(([key, val]) => {
                let displayVal = formatExifValue(key, val);
                return `<div class="exif-row">
                    <span class="exif-key">${escHtml(key)}</span>
                    <span class="exif-val">${escHtml(displayVal)}</span>
                </div>`;
            }).join('');

            wrap.innerHTML = `<div class="exif-table">${rows}</div>`;
        }

        function formatExifValue(key, val) {
            if (val === null || val === undefined) return '—';
            if (val instanceof Date) return val.toLocaleString();
            if (key.toLowerCase().includes('gps') && typeof val === 'number') return val.toFixed(6);
            if (Array.isArray(val)) {
                if (val.length <= 4) return val.join(', ');
                return `[${val.slice(0, 4).join(', ')}, ... (${val.length} items)]`;
            }
            if (typeof val === 'object') return JSON.stringify(val);
            return String(val);
        }

        function stripExif(file) {
            const img = new Image();
            const url = URL.createObjectURL(file);
            img.onload = () => {
                const canvas = document.createElement('canvas');
                canvas.width = img.naturalWidth;
                canvas.height = img.naturalHeight;
                canvas.getContext('2d').drawImage(img, 0, 0);
                const ext = file.name.match(/\.([^.]+)$/)?.[1]?.toLowerCase();
                const mime = (ext === 'png') ? 'image/png' : 'image/jpeg';
                const quality = (mime === 'image/jpeg') ? 0.95 : undefined;
                canvas.toBlob((blob) => {
                    const a = document.createElement('a');
                    a.href = URL.createObjectURL(blob);
                    const baseName = file.name.replace(/\.[^.]+$/, '');
                    a.download = `${baseName}_clean.${ext === 'png' ? 'png' : 'jpg'}`;
                    a.click();
                    URL.revokeObjectURL(a.href);
                }, mime, quality);
                URL.revokeObjectURL(url);
            };
            img.src = url;
        }

        function escHtml(str) {
            return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        }
    },

    cleanup() { },
};
