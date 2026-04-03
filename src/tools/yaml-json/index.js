import './style.css';

export default {
    id: 'yaml-json',
    name: 'YAML ↔ JSON',
    description: 'Convert between YAML and JSON formats instantly',
    icon: '⇄',
    category: 'Developer',

    async render(container) {
        const yaml = await import('js-yaml');

        container.innerHTML = `
            <div class="yj-layout">
                <div class="yj-pane">
                    <div class="yj-pane-header">
                        <span>YAML</span>
                        <div style="display:flex;gap:4px;">
                            <button class="btn btn-secondary btn-sm" id="yj-paste-yaml">📋 Paste</button>
                            <button class="btn btn-secondary btn-sm" id="yj-copy-yaml">Copy</button>
                        </div>
                    </div>
                    <textarea class="yj-editor" id="yj-yaml" spellcheck="false"
                        placeholder="name: John Doe&#10;age: 30&#10;hobbies:&#10;  - reading&#10;  - coding"></textarea>
                </div>
                <div class="yj-actions-col">
                    <button class="btn btn-primary" id="yj-to-json">→ JSON</button>
                    <button class="btn btn-secondary" id="yj-to-yaml">YAML ←</button>
                </div>
                <div class="yj-pane">
                    <div class="yj-pane-header">
                        <span>JSON</span>
                        <div style="display:flex;gap:4px;">
                            <button class="btn btn-secondary btn-sm" id="yj-paste-json">📋 Paste</button>
                            <button class="btn btn-secondary btn-sm" id="yj-copy-json">Copy</button>
                        </div>
                    </div>
                    <textarea class="yj-editor" id="yj-json" spellcheck="false"
                        placeholder='{"name": "John Doe", "age": 30, "hobbies": ["reading", "coding"]}'></textarea>
                </div>
            </div>
            <div class="yj-status" id="yj-status"></div>
        `;

        function setStatus(msg, type) {
            const el = document.getElementById('yj-status');
            el.textContent = msg;
            el.className = `yj-status yj-status-${type}`;
        }

        document.getElementById('yj-to-json').addEventListener('click', () => {
            try {
                const obj = yaml.load(document.getElementById('yj-yaml').value);
                document.getElementById('yj-json').value = JSON.stringify(obj, null, 2);
                setStatus('✓ YAML → JSON converted', 'ok');
            } catch (e) {
                setStatus(`✗ YAML Error: ${e.message}`, 'error');
            }
        });

        document.getElementById('yj-to-yaml').addEventListener('click', () => {
            try {
                const obj = JSON.parse(document.getElementById('yj-json').value);
                document.getElementById('yj-yaml').value = yaml.dump(obj, { indent: 2 });
                setStatus('✓ JSON → YAML converted', 'ok');
            } catch (e) {
                setStatus(`✗ JSON Error: ${e.message}`, 'error');
            }
        });

        document.getElementById('yj-paste-yaml').addEventListener('click', async () => {
            document.getElementById('yj-yaml').value = await navigator.clipboard.readText();
        });
        document.getElementById('yj-paste-json').addEventListener('click', async () => {
            document.getElementById('yj-json').value = await navigator.clipboard.readText();
        });

        function makeCopyBtn(btnId, inputId) {
            document.getElementById(btnId).addEventListener('click', (e) => {
                navigator.clipboard.writeText(document.getElementById(inputId).value).then(() => {
                    const orig = e.target.textContent;
                    e.target.textContent = '✓ Copied!';
                    setTimeout(() => { e.target.textContent = orig; }, 1200);
                });
            });
        }
        makeCopyBtn('yj-copy-yaml', 'yj-yaml');
        makeCopyBtn('yj-copy-json', 'yj-json');
    },

    cleanup() { },
};
