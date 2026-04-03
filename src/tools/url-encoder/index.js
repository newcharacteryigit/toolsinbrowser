import './style.css';

export default {
    id: 'url-encoder',
    name: 'URL Encoder/Decoder',
    description: 'Encode and decode URLs and URL components',
    icon: '🔗',
    category: 'Developer',

    render(container) {
        container.innerHTML = `
            <div class="ue-layout">
                <div class="ue-pane">
                    <div class="ue-pane-header">
                        <span>Input</span>
                        <div style="display:flex;gap:4px;">
                            <button class="btn btn-secondary btn-sm" id="ue-paste">📋 Paste</button>
                            <button class="btn btn-secondary btn-sm" id="ue-clear">Clear</button>
                        </div>
                    </div>
                    <textarea class="ue-editor" id="ue-input" spellcheck="false" placeholder="Enter URL or text to encode/decode..."></textarea>
                </div>
                <div class="ue-actions-col">
                    <div class="control-group" style="margin-bottom:var(--space-sm);">
                        <label class="label">Mode</label>
                        <select class="select" id="ue-mode">
                            <option value="component">encodeURIComponent</option>
                            <option value="full">encodeURI (full URL)</option>
                        </select>
                    </div>
                    <button class="btn btn-primary" id="ue-encode-btn">Encode →</button>
                    <button class="btn btn-secondary" id="ue-decode-btn">← Decode</button>
                </div>
                <div class="ue-pane">
                    <div class="ue-pane-header">
                        <span>Output</span>
                        <button class="btn btn-secondary btn-sm" id="ue-copy">Copy</button>
                    </div>
                    <textarea class="ue-editor ue-output" id="ue-output" readonly spellcheck="false"></textarea>
                </div>
            </div>
            <div class="ue-status" id="ue-status"></div>
        `;

        const input = document.getElementById('ue-input');
        const output = document.getElementById('ue-output');
        const statusEl = document.getElementById('ue-status');
        const modeEl = document.getElementById('ue-mode');

        function setStatus(msg, type) {
            statusEl.textContent = msg;
            statusEl.className = `ue-status ue-status-${type}`;
        }

        document.getElementById('ue-encode-btn').addEventListener('click', () => {
            try {
                output.value = modeEl.value === 'component' ? encodeURIComponent(input.value) : encodeURI(input.value);
                setStatus('✓ Encoded successfully', 'ok');
            } catch (e) {
                setStatus(`✗ Error: ${e.message}`, 'error');
            }
        });

        document.getElementById('ue-decode-btn').addEventListener('click', () => {
            try {
                output.value = modeEl.value === 'component' ? decodeURIComponent(input.value) : decodeURI(input.value);
                setStatus('✓ Decoded successfully', 'ok');
            } catch (e) {
                setStatus(`✗ Error: ${e.message}`, 'error');
            }
        });

        document.getElementById('ue-paste').addEventListener('click', async () => {
            input.value = await navigator.clipboard.readText();
        });

        document.getElementById('ue-clear').addEventListener('click', () => {
            input.value = '';
            output.value = '';
            statusEl.textContent = '';
            statusEl.className = 'ue-status';
        });

        document.getElementById('ue-copy').addEventListener('click', (e) => {
            navigator.clipboard.writeText(output.value).then(() => {
                const orig = e.target.textContent;
                e.target.textContent = '✓ Copied!';
                setTimeout(() => { e.target.textContent = orig; }, 1200);
            });
        });
    },

    cleanup() { },
};
