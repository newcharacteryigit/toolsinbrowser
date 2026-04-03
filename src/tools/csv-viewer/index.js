import './style.css';

function detectDelimiter(text) {
    const first = (text.split('\n')[0] || '');
    const commas = (first.match(/,/g) || []).length;
    const semicolons = (first.match(/;/g) || []).length;
    const tabs = (first.match(/\t/g) || []).length;
    const pipes = (first.match(/\|/g) || []).length;
    const max = Math.max(commas, semicolons, tabs, pipes);
    if (max === 0) return ',';
    if (tabs === max) return '\t';
    if (semicolons === max) return ';';
    if (pipes === max) return '|';
    return ',';
}

function parseCSV(text, delimiter) {
    const rows = [];
    const lines = text.split(/\r?\n/);
    for (const line of lines) {
        if (!line.trim()) continue;
        const row = [];
        let field = '';
        let inQuotes = false;
        for (let i = 0; i < line.length; i++) {
            const c = line[i];
            if (c === '"') {
                if (inQuotes && line[i + 1] === '"') { field += '"'; i++; }
                else { inQuotes = !inQuotes; }
            } else if (c === delimiter && !inQuotes) {
                row.push(field); field = '';
            } else {
                field += c;
            }
        }
        row.push(field);
        rows.push(row);
    }
    return rows;
}

function escHtml(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export default {
    id: 'csv-viewer',
    name: 'CSV Viewer',
    description: 'View and explore CSV files in a clean, scrollable table',
    icon: '📋',
    category: 'Developer',

    render(container) {
        container.innerHTML = `
            <div class="csv-layout">
                <div class="csv-input-tabs">
                    <button class="csv-tab csv-tab-active" id="csv-tab-upload">Upload File</button>
                    <button class="csv-tab" id="csv-tab-paste">Paste Text</button>
                </div>
                <div id="csv-input-content"></div>
                <div class="csv-options">
                    <div class="control-group" style="margin-bottom:0;">
                        <label class="label">Delimiter</label>
                        <select class="select" id="csv-delimiter" style="width:auto;">
                            <option value="auto">Auto-detect</option>
                            <option value=",">Comma (,)</option>
                            <option value=";">Semicolon (;)</option>
                            <option value="	">Tab</option>
                            <option value="|">Pipe (|)</option>
                        </select>
                    </div>
                    <label class="csv-check">
                        <input type="checkbox" id="csv-header" checked />
                        <span>First row as header</span>
                    </label>
                </div>
                <div id="csv-stats" class="csv-stats" style="display:none;"></div>
                <div id="csv-table-wrap" class="csv-table-wrap" style="display:none;"></div>
            </div>
        `;

        let rawText = '';

        function showUpload() {
            document.getElementById('csv-tab-upload').classList.add('csv-tab-active');
            document.getElementById('csv-tab-paste').classList.remove('csv-tab-active');
            document.getElementById('csv-input-content').innerHTML = `
                <div class="drop-zone" id="csv-drop">
                    <div class="drop-zone-icon">📁</div>
                    <div class="drop-zone-text"><strong>Click to upload</strong> or drag & drop a CSV/TSV file</div>
                    <input type="file" accept=".csv,.tsv,.txt" />
                </div>
            `;
            const drop = document.getElementById('csv-drop');
            const input = drop.querySelector('input');
            drop.addEventListener('click', () => input.click());
            drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('drag-over'); });
            drop.addEventListener('dragleave', () => drop.classList.remove('drag-over'));
            drop.addEventListener('drop', (e) => { e.preventDefault(); drop.classList.remove('drag-over'); if (e.dataTransfer.files[0]) readFile(e.dataTransfer.files[0]); });
            input.addEventListener('change', () => { if (input.files[0]) readFile(input.files[0]); });
        }

        function showPaste() {
            document.getElementById('csv-tab-upload').classList.remove('csv-tab-active');
            document.getElementById('csv-tab-paste').classList.add('csv-tab-active');
            document.getElementById('csv-input-content').innerHTML = `
                <textarea class="input csv-paste-area" id="csv-text" rows="8"
                    placeholder="Paste CSV content here...&#10;name,age,city&#10;Alice,30,New York&#10;Bob,25,London"></textarea>
                <button class="btn btn-primary" id="csv-parse-btn" style="margin-top:var(--space-sm);">Parse</button>
            `;
            document.getElementById('csv-parse-btn').addEventListener('click', () => {
                const text = document.getElementById('csv-text').value;
                if (text.trim()) { rawText = text; processCSV(text); }
            });
        }

        function readFile(file) {
            const reader = new FileReader();
            reader.onload = (e) => { rawText = e.target.result; processCSV(rawText); };
            reader.readAsText(file);
        }

        function processCSV(text) {
            const delimSel = document.getElementById('csv-delimiter').value;
            const delim = delimSel === 'auto' ? detectDelimiter(text) : delimSel;
            renderTable(parseCSV(text, delim));
        }

        function renderTable(rows) {
            if (!rows || rows.length === 0) return;
            const hasHeader = document.getElementById('csv-header').checked;
            const headers = hasHeader ? rows[0] : rows[0].map((_, i) => `Col ${i + 1}`);
            const data = hasHeader ? rows.slice(1) : rows;
            const cols = headers.length;

            const statsEl = document.getElementById('csv-stats');
            statsEl.style.display = 'flex';
            statsEl.innerHTML = `
                <span class="csv-stat"><strong>${data.length}</strong> rows</span>
                <span class="csv-stat"><strong>${cols}</strong> columns</span>
            `;

            let html = `<table class="csv-table"><thead><tr>${headers.map(h => `<th>${escHtml(h)}</th>`).join('')}</tr></thead><tbody>`;
            for (const row of data) {
                html += '<tr>';
                for (let i = 0; i < cols; i++) html += `<td>${escHtml(row[i] ?? '')}</td>`;
                html += '</tr>';
            }
            html += '</tbody></table>';
            const wrap = document.getElementById('csv-table-wrap');
            wrap.style.display = 'block';
            wrap.innerHTML = html;
        }

        document.getElementById('csv-tab-upload').addEventListener('click', showUpload);
        document.getElementById('csv-tab-paste').addEventListener('click', showPaste);
        document.getElementById('csv-delimiter').addEventListener('change', () => { if (rawText) processCSV(rawText); });
        document.getElementById('csv-header').addEventListener('change', () => { if (rawText) processCSV(rawText); });

        showUpload();
    },

    cleanup() { },
};
