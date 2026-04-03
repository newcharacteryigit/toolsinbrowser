import { copyToClipboard } from '../../utils/clipboard.js';
import './style.css';

export default {
  id: 'password-gen',
  name: 'Password Generator',
  description: 'Generate strong, secure passwords with customizable options',
  icon: '🔑',
  category: 'Utility',

  render(container) {
    container.innerHTML = `
      <div class="pg-output-section">
        <div class="pg-password-display" id="pg-display"></div>
        <div class="pg-actions"><button class="btn btn-secondary btn-sm" id="pg-copy">📋 Copy</button><button class="btn btn-primary" id="pg-regenerate">🔄 Generate New</button></div>
      </div>
      <div class="pg-strength" id="pg-strength"></div>
      <div class="controls-row">
        <div class="control-group" style="flex:1;"><label class="label">Length: <strong id="pg-len-val">16</strong></label><input type="range" id="pg-length" min="4" max="64" value="16" style="width:100%;" /></div>
      </div>
      <div class="controls-row" style="flex-wrap:wrap;">
        <label class="pg-toggle"><input type="checkbox" id="pg-upper" checked /> Uppercase (A-Z)</label>
        <label class="pg-toggle"><input type="checkbox" id="pg-lower" checked /> Lowercase (a-z)</label>
        <label class="pg-toggle"><input type="checkbox" id="pg-digits" checked /> Digits (0-9)</label>
        <label class="pg-toggle"><input type="checkbox" id="pg-symbols" checked /> Symbols (!@#$...)</label>
      </div>
      <div class="pg-bulk"><label class="label">Generate Multiple</label>
        <div style="display:flex;gap:var(--space-sm);align-items:center;">
          <input class="input" type="number" id="pg-count" value="1" min="1" max="20" style="width:70px;" />
          <button class="btn btn-secondary" id="pg-bulk-gen">Generate All</button>
        </div>
        <textarea class="input pg-bulk-output" id="pg-bulk-output" rows="4" readonly style="margin-top:var(--space-sm);display:none;"></textarea>
      </div>
    `;

    const CHARS = { upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', lower: 'abcdefghijklmnopqrstuvwxyz', digits: '0123456789', symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?' };

    function getCharset() {
      let chars = '';
      if (document.getElementById('pg-upper').checked) chars += CHARS.upper;
      if (document.getElementById('pg-lower').checked) chars += CHARS.lower;
      if (document.getElementById('pg-digits').checked) chars += CHARS.digits;
      if (document.getElementById('pg-symbols').checked) chars += CHARS.symbols;
      return chars || CHARS.lower;
    }

    function generate(len) {
      const chars = getCharset();
      const arr = new Uint32Array(len);
      crypto.getRandomValues(arr);
      return Array.from(arr, v => chars[v % chars.length]).join('');
    }

    function updateStrength(pw) {
      const el = document.getElementById('pg-strength');
      let score = 0;
      if (pw.length >= 8) score++; if (pw.length >= 12) score++; if (pw.length >= 16) score++;
      if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
      if (/\d/.test(pw)) score++;
      if (/[^a-zA-Z0-9]/.test(pw)) score++;
      const labels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong', 'Excellent'];
      const colors = ['var(--danger)', 'var(--danger)', 'var(--warning)', 'var(--warning)', 'var(--success)', 'var(--success)', 'var(--success)'];
      el.innerHTML = `<span style="color:${colors[score]};">Strength: ${labels[score]}</span><div class="pg-strength-bar"><div style="width:${(score / 6) * 100}%;background:${colors[score]};height:100%;border-radius:4px;transition:width 0.3s;"></div></div>`;
    }

    function gen() {
      const len = parseInt(document.getElementById('pg-length').value);
      const pw = generate(len);
      document.getElementById('pg-display').textContent = pw;
      updateStrength(pw);
    }

    document.getElementById('pg-length').addEventListener('input', (e) => { document.getElementById('pg-len-val').textContent = e.target.value; gen(); });
    ['pg-upper', 'pg-lower', 'pg-digits', 'pg-symbols'].forEach(id => { document.getElementById(id).addEventListener('change', gen); });
    document.getElementById('pg-regenerate').addEventListener('click', gen);
    document.getElementById('pg-copy').addEventListener('click', (e) => { copyToClipboard(document.getElementById('pg-display').textContent, e.target); });
    document.getElementById('pg-bulk-gen').addEventListener('click', () => {
      const count = parseInt(document.getElementById('pg-count').value) || 1;
      const len = parseInt(document.getElementById('pg-length').value);
      const out = document.getElementById('pg-bulk-output');
      out.value = Array.from({ length: count }, () => generate(len)).join('\n');
      out.style.display = '';
    });
    gen();
  },
  cleanup() { },
};
