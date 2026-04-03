import './style.css';

export default {
    id: 'json-formatter',
    name: 'JSON Formatter',
    description: 'Format, validate, and minify JSON data',
    icon: '{ }',
    category: 'Developer',

    render(container) {
        container.innerHTML = `
      <div class="json-layout">
        <div class="json-pane">
          <div class="json-pane-header">
            <span>Input JSON</span>
            <div style="display:flex;gap:4px;">
              <button class="btn btn-secondary btn-sm" id="json-paste">📋 Paste</button>
              <button class="btn btn-secondary btn-sm" id="json-clear">Clear</button>
            </div>
          </div>
          <textarea class="json-editor" id="json-input" spellcheck="false" placeholder='Paste or type your JSON here...\n\n{"key": "value"}'></textarea>
        </div>
        <div class="json-actions-col">
          <button class="btn btn-primary" id="json-format">Format →</button>
          <button class="btn btn-secondary" id="json-minify">Minify →</button>
        </div>
        <div class="json-pane">
          <div class="json-pane-header">
            <span>Output</span>
            <button class="btn btn-secondary btn-sm" id="json-copy">Copy</button>
          </div>
          <textarea class="json-editor json-output" id="json-output" readonly></textarea>
        </div>
      </div>
      <div class="json-status" id="json-status"></div>
    `;

        const input = document.getElementById('json-input');
        const output = document.getElementById('json-output');
        const statusEl = document.getElementById('json-status');

        function setStatus(msg, type) {
            statusEl.textContent = msg;
            statusEl.className = `json-status json-status-${type}`;
        }

        document.getElementById('json-format').addEventListener('click', () => {
            try {
                const parsed = JSON.parse(input.value);
                output.value = JSON.stringify(parsed, null, 2);
                setStatus('✓ Valid JSON — formatted with 2-space indent', 'ok');
            } catch (err) {
                output.value = '';
                setStatus(`✗ Invalid JSON: ${err.message}`, 'error');
            }
        });

        document.getElementById('json-minify').addEventListener('click', () => {
            try {
                const parsed = JSON.parse(input.value);
                output.value = JSON.stringify(parsed);
                setStatus('✓ Valid JSON — minified', 'ok');
            } catch (err) {
                output.value = '';
                setStatus(`✗ Invalid JSON: ${err.message}`, 'error');
            }
        });

        document.getElementById('json-paste').addEventListener('click', async () => {
            const text = await navigator.clipboard.readText();
            input.value = text;
        });

        document.getElementById('json-clear').addEventListener('click', () => {
            input.value = '';
            output.value = '';
            statusEl.textContent = '';
            statusEl.className = 'json-status';
        });

        document.getElementById('json-copy').addEventListener('click', (e) => {
            navigator.clipboard.writeText(output.value).then(() => {
                const btn = e.target;
                const orig = btn.textContent;
                btn.textContent = '✓ Copied!';
                setTimeout(() => { btn.textContent = orig; }, 1200);
            });
        });
    },

    cleanup() { },
};
