import './style.css';

function generateV4() {
    if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = crypto.getRandomValues(new Uint8Array(1))[0] % 16;
        const v = c === 'x' ? r : (r & 0x3) | 0x8;
        return v.toString(16);
    });
}

export default {
    id: 'uuid-generator',
    name: 'UUID Generator',
    description: 'Generate RFC 4122 v4 UUIDs instantly in the browser',
    icon: '🆔',
    category: 'Utility',

    render(container) {
        container.innerHTML = `
            <div class="uuid-layout">
                <div class="uuid-controls">
                    <div class="uuid-controls-row">
                        <div class="control-group" style="margin-bottom:0;">
                            <label class="label">Count (1–100)</label>
                            <input class="input" type="number" id="uuid-count" value="1" min="1" max="100" style="width:90px;" />
                        </div>
                        <label class="uuid-toggle-label">
                            <input type="checkbox" id="uuid-uppercase" />
                            <span>Uppercase</span>
                        </label>
                        <button class="btn btn-primary" id="uuid-generate">Generate</button>
                        <button class="btn btn-secondary" id="uuid-copy-all">Copy All</button>
                    </div>
                </div>
                <div id="uuid-list" class="uuid-list"></div>
            </div>
        `;

        function render() {
            const count = Math.min(Math.max(parseInt(document.getElementById('uuid-count').value) || 1, 1), 100);
            const upper = document.getElementById('uuid-uppercase').checked;
            const uuids = Array.from({ length: count }, () => {
                const u = generateV4();
                return upper ? u.toUpperCase() : u;
            });
            const listEl = document.getElementById('uuid-list');
            listEl.innerHTML = uuids.map(u => `
                <div class="uuid-item">
                    <code class="uuid-value">${u}</code>
                    <button class="btn btn-secondary btn-sm uuid-copy-one" data-v="${u}">Copy</button>
                </div>
            `).join('');
            listEl.querySelectorAll('.uuid-copy-one').forEach(btn => {
                btn.addEventListener('click', () => {
                    navigator.clipboard.writeText(btn.dataset.v).then(() => {
                        const orig = btn.textContent;
                        btn.textContent = '✓';
                        setTimeout(() => { btn.textContent = orig; }, 1200);
                    });
                });
            });
        }

        document.getElementById('uuid-generate').addEventListener('click', render);
        document.getElementById('uuid-copy-all').addEventListener('click', (e) => {
            const all = [...document.querySelectorAll('.uuid-value')].map(el => el.textContent).join('\n');
            navigator.clipboard.writeText(all).then(() => {
                const orig = e.target.textContent;
                e.target.textContent = '✓ Copied!';
                setTimeout(() => { e.target.textContent = orig; }, 1200);
            });
        });
        document.getElementById('uuid-uppercase').addEventListener('change', render);
        document.getElementById('uuid-count').addEventListener('change', render);
        render();
    },

    cleanup() { },
};
