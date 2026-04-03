import initSqlJs from 'sql.js';
import { createDropZone } from '../../utils/drop-zone.js';
import { formatBytes } from '../../utils/format.js';
import { escapeHtml } from '../../utils/html.js';
import './style.css';

let state = { db: null };

async function loadSQL() {
    return initSqlJs({ locateFile: file => `https://sql.js.org/dist/${file}` });
}

async function startViewer(container, file) {
    const statusEl = document.createElement('div');
    statusEl.className = 'sq-status sq-status-loading';
    statusEl.textContent = 'Loading SQLite engine...';
    container.appendChild(statusEl);

    try {
        const SQL = await loadSQL();
        const buf = file ? new Uint8Array(await file.arrayBuffer()) : null;
        state.db = buf ? new SQL.Database(buf) : new SQL.Database();
        statusEl.remove();
        renderDB(container, file);
    } catch (err) { statusEl.textContent = `Error: ${err.message}`; statusEl.className = 'sq-status sq-status-error'; }
}

function renderDB(container, file) {
    container.innerHTML = `
    <div class="sq-layout">
      <div class="sq-sidebar">
        <div class="sq-sidebar-header"><strong>Tables</strong><button class="btn btn-secondary btn-sm" id="sq-refresh" title="Refresh">🔄</button></div>
        <div class="sq-table-list" id="sq-tables"></div>
        ${file ? `<div class="sq-file-info"><span>${file.name}</span><span>${formatBytes(file.size)}</span></div>` : ''}
      </div>
      <div class="sq-main">
        <div class="sq-query-area"><textarea class="input sq-query-input" id="sq-query" rows="3" placeholder="SELECT * FROM table_name LIMIT 100" spellcheck="false"></textarea>
          <div style="display:flex;gap:var(--space-sm);"><button class="btn btn-primary" id="sq-run">▶ Run Query</button><button class="btn btn-secondary" id="sq-export-csv">CSV</button><button class="btn btn-secondary" id="sq-export-json">JSON</button></div>
        </div>
        <div class="sq-results" id="sq-results"><p style="color:var(--text-tertiary);padding:var(--space-lg);text-align:center;">Run a query to see results</p></div>
      </div>
    </div>`;

    function refreshTables() {
        const tables = state.db.exec("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name");
        const tablesEl = document.getElementById('sq-tables');
        if (tables.length > 0 && tables[0].values.length > 0) {
            tablesEl.innerHTML = tables[0].values.map(([name]) => `<button class="sq-table-btn" data-table="${escapeHtml(name)}">${escapeHtml(name)}</button>`).join('');
            tablesEl.querySelectorAll('.sq-table-btn').forEach(btn => { btn.addEventListener('click', () => { document.getElementById('sq-query').value = `SELECT * FROM "${btn.dataset.table}" LIMIT 100`; runQuery(); }); });
        } else { tablesEl.innerHTML = '<p class="sq-empty">No tables</p>'; }
    }
    refreshTables();

    function runQuery() {
        const query = document.getElementById('sq-query').value.trim();
        const resultsEl = document.getElementById('sq-results');
        if (!query) return;
        try {
            const results = state.db.exec(query);
            if (results.length === 0) { resultsEl.innerHTML = '<p style="color:var(--text-tertiary);padding:var(--space-lg);text-align:center;">Query executed — no results returned.</p>'; refreshTables(); return; }
            const { columns, values } = results[0];
            resultsEl.innerHTML = `
        <div class="sq-result-info">${values.length} row${values.length !== 1 ? 's' : ''} × ${columns.length} column${columns.length !== 1 ? 's' : ''}</div>
        <div class="sq-table-wrap"><table class="sq-table">
          <thead><tr>${columns.map(c => `<th>${escapeHtml(c)}</th>`).join('')}</tr></thead>
          <tbody>${values.map(row => `<tr>${row.map(v => `<td>${escapeHtml(v)}</td>`).join('')}</tr>`).join('')}</tbody>
        </table></div>`;
            refreshTables();
        } catch (err) { resultsEl.innerHTML = `<div class="sq-error">${escapeHtml(err.message)}</div>`; }
    }

    document.getElementById('sq-run').addEventListener('click', runQuery);
    document.getElementById('sq-query').addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') runQuery(); });
    document.getElementById('sq-refresh').addEventListener('click', refreshTables);

    document.getElementById('sq-export-csv').addEventListener('click', () => {
        const query = document.getElementById('sq-query').value.trim();
        if (!query) return;
        try {
            const results = state.db.exec(query);
            if (results.length === 0) return;
            const { columns, values } = results[0];
            const csv = [columns.join(','), ...values.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))].join('\n');
            const blob = new Blob([csv], { type: 'text/csv' });
            const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'export.csv'; a.click(); URL.revokeObjectURL(a.href);
        } catch { }
    });

    document.getElementById('sq-export-json').addEventListener('click', () => {
        const query = document.getElementById('sq-query').value.trim();
        if (!query) return;
        try {
            const results = state.db.exec(query);
            if (results.length === 0) return;
            const { columns, values } = results[0];
            const data = values.map(row => Object.fromEntries(columns.map((c, i) => [c, row[i]])));
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'export.json'; a.click(); URL.revokeObjectURL(a.href);
        } catch { }
    });
}

export default {
    id: 'sqlite-viewer',
    name: 'SQLite Viewer',
    description: 'Open, explore and query SQLite databases in the browser',
    icon: '🗃️',
    category: 'Developer',
    render(container) {
        container.innerHTML = `
      <div style="display:flex;gap:var(--space-sm);margin-bottom:var(--space-lg);">
        <button class="btn btn-primary" id="sq-open">📂 Open Database</button>
        <button class="btn btn-secondary" id="sq-new">+ New Empty DB</button>
      </div><div id="sq-drop-area"></div>`;
        createDropZone(document.getElementById('sq-drop-area'), { accept: '.db,.sqlite,.sqlite3', onFile: (f) => startViewer(container, f) });
        document.getElementById('sq-new').addEventListener('click', () => startViewer(container, null));
        document.getElementById('sq-open').addEventListener('click', () => document.getElementById('sq-drop-area').querySelector('input')?.click());
    },
    cleanup() { if (state.db) { state.db.close(); state.db = null; } },
};
