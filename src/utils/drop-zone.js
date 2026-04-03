/**
 * Reusable drop zone component.
 * @param {HTMLElement} container
 * @param {Object} options
 * @param {string} [options.accept] - file input accept attribute (default: '*')
 * @param {string} [options.subtitle] - optional subtitle text
 * @param {boolean} [options.multiple] - allow multiple files
 * @param {(file: File) => void} [options.onFile] - single file callback
 * @param {(files: File[]) => void} [options.onFiles] - multiple files callback
 */
export function createDropZone(container, { accept = '*', subtitle = '', multiple = false, onFile, onFiles } = {}) {
    const zone = document.createElement('div');
    zone.className = 'drop-zone';
    zone.innerHTML = `
    <div class="drop-zone-icon">📁</div>
    <div class="drop-zone-text"><strong>Click to upload</strong> or drag & drop</div>
    <input type="file" ${multiple ? 'multiple' : ''} />
  `;
    zone.querySelector('input').setAttribute('accept', accept);
    if (subtitle) {
        const sub = document.createElement('div');
        sub.className = 'drop-zone-text';
        sub.style.cssText = 'font-size:0.75rem;color:var(--text-tertiary);';
        sub.textContent = subtitle;
        zone.insertBefore(sub, zone.querySelector('input'));
    }
    const input = zone.querySelector('input');

    zone.addEventListener('click', (e) => {
        if (e.target.closest('input')) return;
        input.click();
    });

    zone.addEventListener('dragover', (e) => {
        e.preventDefault();
        zone.classList.add('drag-over');
    });

    zone.addEventListener('dragleave', () => zone.classList.remove('drag-over'));

    zone.addEventListener('drop', (e) => {
        e.preventDefault();
        zone.classList.remove('drag-over');
        if (onFiles) {
            onFiles(Array.from(e.dataTransfer.files));
        } else if (onFile && e.dataTransfer.files[0]) {
            onFile(e.dataTransfer.files[0]);
        }
    });

    input.addEventListener('change', () => {
        if (onFiles) {
            onFiles(Array.from(input.files));
            input.value = '';
        } else if (onFile && input.files[0]) {
            onFile(input.files[0]);
            input.value = '';
        }
    });

    container.appendChild(zone);
    return zone;
}
