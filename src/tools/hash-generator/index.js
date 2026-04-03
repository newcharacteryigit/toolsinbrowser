import './style.css';

const ALGORITHMS = [
    { id: 'SHA-1', label: 'SHA-1' },
    { id: 'SHA-256', label: 'SHA-256' },
    { id: 'SHA-384', label: 'SHA-384' },
    { id: 'SHA-512', label: 'SHA-512' },
];

async function digest(algorithm, data) {
    const buffer = await crypto.subtle.digest(algorithm, data);
    return Array.from(new Uint8Array(buffer)).map(b => b.toString(16).padStart(2, '0')).join('');
}

function renderResults() {
    return ALGORITHMS.map(a => `
        <div class="hash-result-row">
            <span class="hash-result-label">${a.label}</span>
            <code class="hash-result-code" id="hash-${a.label}">—</code>
            <button class="btn btn-secondary btn-sm hash-copy-btn" data-label="${a.label}">Copy</button>
        </div>
    `).join('');
}

function attachCopyListeners(root) {
    root.querySelectorAll('.hash-copy-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const el = document.getElementById('hash-' + btn.dataset.label);
            if (el && el.textContent !== '—') {
                navigator.clipboard.writeText(el.textContent).then(() => {
                    const orig = btn.textContent;
                    btn.textContent = '✓';
                    setTimeout(() => { btn.textContent = orig; }, 1200);
                });
            }
        });
    });
}

async function computeHashes(data) {
    for (const algo of ALGORITHMS) {
        const hash = await digest(algo.id, data);
        const el = document.getElementById('hash-' + algo.label);
        if (el) el.textContent = hash;
    }
}

export default {
    id: 'hash-generator',
    name: 'Hash Generator',
    description: 'Generate SHA-1, SHA-256, SHA-384 and SHA-512 hashes from text or files',
    icon: '#️⃣',
    category: 'Developer',

    render(container) {
        container.innerHTML = `
            <div class="hash-tabs">
                <button class="hash-tab hash-tab-active" id="hash-tab-text">Text</button>
                <button class="hash-tab" id="hash-tab-file">File</button>
            </div>
            <div id="hash-content"></div>
        `;

        const contentEl = document.getElementById('hash-content');

        function showText() {
            document.getElementById('hash-tab-text').classList.add('hash-tab-active');
            document.getElementById('hash-tab-file').classList.remove('hash-tab-active');
            contentEl.innerHTML = `
                <div class="control-group">
                    <label class="label">Input Text</label>
                    <textarea class="input hash-textarea" id="hash-text-input" rows="5" placeholder="Enter text to hash..."></textarea>
                </div>
                <div class="hash-results">${renderResults()}</div>
            `;
            attachCopyListeners(contentEl);

            document.getElementById('hash-text-input').addEventListener('input', async (e) => {
                const text = e.target.value;
                if (!text) {
                    ALGORITHMS.forEach(a => { const el = document.getElementById('hash-' + a.label); if (el) el.textContent = '—'; });
                    return;
                }
                await computeHashes(new TextEncoder().encode(text));
            });
        }

        function showFile() {
            document.getElementById('hash-tab-file').classList.add('hash-tab-active');
            document.getElementById('hash-tab-text').classList.remove('hash-tab-active');
            contentEl.innerHTML = `
                <div class="drop-zone" id="hash-drop">
                    <div class="drop-zone-icon">📁</div>
                    <div class="drop-zone-text"><strong>Click to upload</strong> or drag & drop any file</div>
                    <input type="file" />
                </div>
                <div id="hash-file-info" class="hash-file-info" style="display:none;"></div>
                <div class="hash-results" style="margin-top:var(--space-md);">${renderResults()}</div>
            `;
            attachCopyListeners(contentEl);

            const drop = document.getElementById('hash-drop');
            const input = drop.querySelector('input');
            drop.addEventListener('click', () => input.click());
            drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('drag-over'); });
            drop.addEventListener('dragleave', () => drop.classList.remove('drag-over'));
            drop.addEventListener('drop', (e) => { e.preventDefault(); drop.classList.remove('drag-over'); if (e.dataTransfer.files[0]) hashFile(e.dataTransfer.files[0]); });
            input.addEventListener('change', () => { if (input.files[0]) hashFile(input.files[0]); });

            async function hashFile(file) {
                const info = document.getElementById('hash-file-info');
                info.textContent = `${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
                info.style.display = 'block';
                await computeHashes(await file.arrayBuffer());
            }
        }

        showText();
        document.getElementById('hash-tab-text').addEventListener('click', showText);
        document.getElementById('hash-tab-file').addEventListener('click', showFile);
    },

    cleanup() { },
};
