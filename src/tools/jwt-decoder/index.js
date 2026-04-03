import './style.css';

function base64urlDecode(str) {
    str = str.replace(/-/g, '+').replace(/_/g, '/');
    const pad = str.length % 4;
    if (pad === 2) str += '==';
    else if (pad === 3) str += '=';
    try {
        return decodeURIComponent(escape(atob(str)));
    } catch {
        return atob(str);
    }
}

function getExpiryInfo(payload) {
    const now = Math.floor(Date.now() / 1000);
    if (!payload.exp) return null;
    if (payload.exp < now) {
        const s = now - payload.exp;
        const label = s < 60 ? `${s}s` : s < 3600 ? `${Math.floor(s / 60)}m` : s < 86400 ? `${Math.floor(s / 3600)}h` : `${Math.floor(s / 86400)}d`;
        return { type: 'expired', text: `Expired ${label} ago (${new Date(payload.exp * 1000).toLocaleString()})` };
    }
    const s = payload.exp - now;
    const label = s < 60 ? `${s}s` : s < 3600 ? `${Math.floor(s / 60)}m` : s < 86400 ? `${Math.floor(s / 3600)}h` : `${Math.floor(s / 86400)}d`;
    return { type: 'valid', text: `Expires in ${label} (${new Date(payload.exp * 1000).toLocaleString()})` };
}

export default {
    id: 'jwt-decoder',
    name: 'JWT Decoder',
    description: 'Decode and inspect JWT tokens — header, payload and expiry status',
    icon: '🎟️',
    category: 'Developer',

    render(container) {
        container.innerHTML = `
            <div class="jwt-layout">
                <div class="control-group">
                    <label class="label">JWT Token</label>
                    <textarea class="input jwt-token-input" id="jwt-input" rows="4" spellcheck="false"
                        placeholder="Paste your JWT token here...&#10;eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U"></textarea>
                </div>
                <div style="display:flex;gap:var(--space-sm);margin-bottom:var(--space-lg);">
                    <button class="btn btn-primary" id="jwt-decode-btn">Decode</button>
                    <button class="btn btn-secondary btn-sm" id="jwt-paste">📋 Paste</button>
                    <button class="btn btn-secondary btn-sm" id="jwt-clear">Clear</button>
                </div>
                <div id="jwt-error" class="jwt-error" style="display:none;"></div>
                <div id="jwt-results" style="display:none;">
                    <div id="jwt-expiry-bar" class="jwt-expiry-bar" style="display:none;"></div>
                    <div class="jwt-parts">
                        <div class="jwt-part">
                            <div class="jwt-part-label jwt-label-header">Header</div>
                            <pre class="jwt-pre" id="jwt-header-out"></pre>
                        </div>
                        <div class="jwt-part">
                            <div class="jwt-part-label jwt-label-payload">Payload</div>
                            <pre class="jwt-pre" id="jwt-payload-out"></pre>
                        </div>
                        <div class="jwt-part">
                            <div class="jwt-part-label jwt-label-sig">Signature</div>
                            <div class="jwt-sig-note">Signature is not verified — this tool only decodes</div>
                            <code class="jwt-sig-value" id="jwt-sig-out"></code>
                        </div>
                    </div>
                </div>
            </div>
        `;

        function decode() {
            const token = document.getElementById('jwt-input').value.trim();
            const resultsEl = document.getElementById('jwt-results');
            const errorEl = document.getElementById('jwt-error');
            if (!token) return;

            try {
                const parts = token.split('.');
                if (parts.length !== 3) throw new Error('JWT must have exactly 3 parts separated by dots');
                const header = JSON.parse(base64urlDecode(parts[0]));
                const payload = JSON.parse(base64urlDecode(parts[1]));

                document.getElementById('jwt-header-out').textContent = JSON.stringify(header, null, 2);
                document.getElementById('jwt-payload-out').textContent = JSON.stringify(payload, null, 2);
                document.getElementById('jwt-sig-out').textContent = parts[2];

                const expiryBar = document.getElementById('jwt-expiry-bar');
                const expiry = getExpiryInfo(payload);
                if (expiry) {
                    expiryBar.style.display = 'block';
                    expiryBar.className = `jwt-expiry-bar jwt-expiry-${expiry.type}`;
                    expiryBar.textContent = expiry.type === 'valid' ? `✓ ${expiry.text}` : `⚠ ${expiry.text}`;
                } else {
                    expiryBar.style.display = 'none';
                }

                resultsEl.style.display = 'block';
                errorEl.style.display = 'none';
            } catch (err) {
                resultsEl.style.display = 'none';
                errorEl.style.display = 'block';
                errorEl.textContent = `✗ ${err.message}`;
            }
        }

        document.getElementById('jwt-decode-btn').addEventListener('click', decode);
        document.getElementById('jwt-input').addEventListener('input', () => {
            const val = document.getElementById('jwt-input').value.trim();
            if (val && val.split('.').length === 3) decode();
        });
        document.getElementById('jwt-paste').addEventListener('click', async () => {
            document.getElementById('jwt-input').value = await navigator.clipboard.readText();
            decode();
        });
        document.getElementById('jwt-clear').addEventListener('click', () => {
            document.getElementById('jwt-input').value = '';
            document.getElementById('jwt-results').style.display = 'none';
            document.getElementById('jwt-error').style.display = 'none';
        });
    },

    cleanup() { },
};
