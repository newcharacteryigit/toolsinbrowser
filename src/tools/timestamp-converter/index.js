import './style.css';

function relativeTime(date) {
    const diff = Date.now() - date.getTime();
    const abs = Math.abs(diff);
    const past = diff > 0;
    if (abs < 5000) return 'just now';
    if (abs < 60000) return `${Math.floor(abs / 1000)}s ${past ? 'ago' : 'from now'}`;
    if (abs < 3600000) return `${Math.floor(abs / 60000)}m ${past ? 'ago' : 'from now'}`;
    if (abs < 86400000) return `${Math.floor(abs / 3600000)}h ${past ? 'ago' : 'from now'}`;
    return `${Math.floor(abs / 86400000)}d ${past ? 'ago' : 'from now'}`;
}

function formatResultRows(date) {
    return `
        <div class="ts-result-row"><span>UTC</span><span>${date.toUTCString()}</span></div>
        <div class="ts-result-row"><span>Local</span><span>${date.toLocaleString()}</span></div>
        <div class="ts-result-row"><span>ISO 8601</span><span>${date.toISOString()}</span></div>
        <div class="ts-result-row"><span>Relative</span><span>${relativeTime(date)}</span></div>
    `;
}

export default {
    id: 'timestamp-converter',
    name: 'Timestamp Converter',
    description: 'Convert Unix timestamps to human-readable dates and vice versa',
    icon: '⏱️',
    category: 'Developer',

    render(container) {
        let timerInterval = null;

        const pad = n => String(n).padStart(2, '0');
        const now = new Date();
        const defaultDatetime = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;

        container.innerHTML = `
            <div class="ts-layout">
                <div class="ts-live-card">
                    <div class="ts-live-title">Current Unix Timestamp</div>
                    <div class="ts-live-rows">
                        <div class="ts-live-row">
                            <span class="ts-live-unit">Seconds</span>
                            <code id="ts-live-s" class="ts-live-value"></code>
                            <button class="btn btn-secondary btn-sm" id="ts-copy-s">Copy</button>
                        </div>
                        <div class="ts-live-row">
                            <span class="ts-live-unit">Milliseconds</span>
                            <code id="ts-live-ms" class="ts-live-value"></code>
                            <button class="btn btn-secondary btn-sm" id="ts-copy-ms">Copy</button>
                        </div>
                    </div>
                </div>

                <div class="ts-section">
                    <h3 class="ts-section-title">Timestamp → Date</h3>
                    <div style="display:flex;gap:var(--space-sm);align-items:flex-end;margin-bottom:var(--space-md);">
                        <div class="control-group" style="flex:1;margin-bottom:0;">
                            <label class="label">Unix Timestamp (seconds or milliseconds)</label>
                            <input class="input" type="text" id="ts-from-ts" placeholder="e.g. 1716239022 or 1716239022000" />
                        </div>
                        <button class="btn btn-primary" id="ts-btn-from">Convert</button>
                    </div>
                    <div id="ts-from-result" class="ts-result-box" style="display:none;"></div>
                </div>

                <div class="ts-section">
                    <h3 class="ts-section-title">Date → Timestamp</h3>
                    <div style="display:flex;gap:var(--space-sm);align-items:flex-end;margin-bottom:var(--space-md);">
                        <div class="control-group" style="flex:1;margin-bottom:0;">
                            <label class="label">Date / Time</label>
                            <input class="input" type="datetime-local" id="ts-from-date" value="${defaultDatetime}" />
                        </div>
                        <button class="btn btn-primary" id="ts-btn-to">Convert</button>
                    </div>
                    <div id="ts-to-result" class="ts-result-box" style="display:none;"></div>
                </div>
            </div>
        `;

        function updateLive() {
            const n = Date.now();
            document.getElementById('ts-live-s').textContent = Math.floor(n / 1000);
            document.getElementById('ts-live-ms').textContent = n;
        }
        updateLive();
        timerInterval = setInterval(updateLive, 1000);

        function copyCurrent(elId, btnEl) {
            navigator.clipboard.writeText(document.getElementById(elId).textContent).then(() => {
                const orig = btnEl.textContent;
                btnEl.textContent = '✓';
                setTimeout(() => { btnEl.textContent = orig; }, 1200);
            });
        }
        document.getElementById('ts-copy-s').addEventListener('click', (e) => copyCurrent('ts-live-s', e.target));
        document.getElementById('ts-copy-ms').addEventListener('click', (e) => copyCurrent('ts-live-ms', e.target));

        document.getElementById('ts-btn-from').addEventListener('click', () => {
            const val = document.getElementById('ts-from-ts').value.trim();
            const resultEl = document.getElementById('ts-from-result');
            if (!val) return;
            let ts = parseInt(val);
            if (isNaN(ts)) { resultEl.innerHTML = '<span style="color:var(--danger)">Invalid timestamp</span>'; resultEl.style.display = 'block'; return; }
            if (ts < 1e10) ts *= 1000;
            const date = new Date(ts);
            resultEl.style.display = 'block';
            resultEl.innerHTML = formatResultRows(date);
        });

        document.getElementById('ts-btn-to').addEventListener('click', () => {
            const val = document.getElementById('ts-from-date').value;
            if (!val) return;
            const date = new Date(val);
            const s = Math.floor(date.getTime() / 1000);
            const ms = date.getTime();
            const resultEl = document.getElementById('ts-to-result');
            resultEl.style.display = 'block';
            resultEl.innerHTML = `
                <div class="ts-result-row"><span>Seconds</span><span><code>${s}</code></span></div>
                <div class="ts-result-row"><span>Milliseconds</span><span><code>${ms}</code></span></div>
                <div class="ts-result-row"><span>ISO 8601</span><span>${date.toISOString()}</span></div>
                <div class="ts-result-row"><span>Relative</span><span>${relativeTime(date)}</span></div>
            `;
        });

        this._cleanup = () => { if (timerInterval) { clearInterval(timerInterval); timerInterval = null; } };
    },

    cleanup() { if (this._cleanup) this._cleanup(); },
};
