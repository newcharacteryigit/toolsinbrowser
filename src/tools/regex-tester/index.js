import './style.css';

function escHtml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export default {
    id: 'regex-tester',
    name: 'RegEx Tester',
    description: 'Test regular expressions live with match highlighting and group extraction',
    icon: '🔍',
    category: 'Developer',

    render(container) {
        container.innerHTML = `
            <div class="rx-layout">
                <div class="rx-pattern-row">
                    <span class="rx-delim">/</span>
                    <input class="input rx-pattern-input" id="rx-pattern" placeholder="pattern" spellcheck="false" autocomplete="off" />
                    <span class="rx-delim">/</span>
                    <input class="input rx-flags-input" id="rx-flags" value="g" maxlength="8" spellcheck="false" autocomplete="off" />
                </div>
                <div class="rx-flag-checks">
                    <label class="rx-flag-label"><input type="checkbox" data-flag="g" checked /> <span>g — global</span></label>
                    <label class="rx-flag-label"><input type="checkbox" data-flag="i" /> <span>i — ignore case</span></label>
                    <label class="rx-flag-label"><input type="checkbox" data-flag="m" /> <span>m — multiline</span></label>
                    <label class="rx-flag-label"><input type="checkbox" data-flag="s" /> <span>s — dotAll</span></label>
                </div>
                <div id="rx-error" class="rx-error" style="display:none;"></div>
                <div class="control-group">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:var(--space-xs);">
                        <label class="label" style="margin-bottom:0;">Test String</label>
                        <span id="rx-count" class="rx-count"></span>
                    </div>
                    <textarea class="input rx-test-input" id="rx-test" rows="7" spellcheck="false" placeholder="Enter test string here..."></textarea>
                </div>
                <div class="rx-results-section">
                    <div class="rx-results-title">Highlighted Matches</div>
                    <div id="rx-highlighted" class="rx-highlighted"></div>
                </div>
                <div id="rx-groups-section" style="display:none;">
                    <div class="rx-results-title" style="margin-top:var(--space-md);">Match Groups</div>
                    <div id="rx-groups-table" class="rx-groups-wrap"></div>
                </div>
            </div>
        `;

        const patternEl = document.getElementById('rx-pattern');
        const flagsEl = document.getElementById('rx-flags');
        const testEl = document.getElementById('rx-test');

        function getCheckedFlags() {
            return [...container.querySelectorAll('.rx-flag-checks input[data-flag]:checked')].map(cb => cb.dataset.flag).join('');
        }

        function syncCheckboxes(flags) {
            container.querySelectorAll('.rx-flag-checks input[data-flag]').forEach(cb => {
                cb.checked = flags.includes(cb.dataset.flag);
            });
        }

        function run() {
            const pattern = patternEl.value;
            const flags = flagsEl.value;
            const text = testEl.value;
            const errorEl = document.getElementById('rx-error');
            const highlightedEl = document.getElementById('rx-highlighted');
            const countEl = document.getElementById('rx-count');
            const groupsSection = document.getElementById('rx-groups-section');

            if (!pattern) {
                errorEl.style.display = 'none';
                highlightedEl.textContent = text;
                countEl.textContent = '';
                groupsSection.style.display = 'none';
                return;
            }

            let regex;
            try {
                const globalFlags = flags.includes('g') ? flags : flags + 'g';
                regex = new RegExp(pattern, globalFlags);
                errorEl.style.display = 'none';
            } catch (e) {
                errorEl.textContent = `✗ ${e.message}`;
                errorEl.style.display = 'block';
                highlightedEl.textContent = text;
                countEl.textContent = '';
                groupsSection.style.display = 'none';
                return;
            }

            const matches = [...text.matchAll(regex)];
            countEl.textContent = matches.length > 0 ? `${matches.length} match${matches.length !== 1 ? 'es' : ''}` : 'no matches';
            countEl.className = `rx-count ${matches.length > 0 ? 'rx-count-found' : 'rx-count-none'}`;

            if (matches.length === 0) {
                highlightedEl.textContent = text;
            } else {
                let html = '';
                let last = 0;
                for (const m of matches) {
                    const start = m.index;
                    const end = start + m[0].length;
                    html += escHtml(text.slice(last, start));
                    html += `<mark class="rx-mark">${escHtml(m[0] || '')}</mark>`;
                    last = end;
                    if (m[0].length === 0) last++;
                    if (last > text.length) break;
                }
                html += escHtml(text.slice(last));
                highlightedEl.innerHTML = html;
            }

            const hasGroups = matches.some(m => m.length > 1);
            if (hasGroups && matches.length > 0) {
                groupsSection.style.display = 'block';
                const maxG = Math.max(...matches.map(m => m.length)) - 1;
                const heads = ['#', 'Full match', ...Array.from({ length: maxG }, (_, i) => `Group ${i + 1}`)];
                let t = `<table class="rx-table"><thead><tr>${heads.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>`;
                matches.forEach((m, i) => {
                    t += `<tr><td>${i + 1}</td><td><code>${escHtml(m[0])}</code></td>`;
                    for (let g = 1; g < m.length; g++) {
                        t += `<td>${m[g] !== undefined ? `<code>${escHtml(m[g])}</code>` : '<em style="color:var(--text-tertiary)">—</em>'}</td>`;
                    }
                    t += '</tr>';
                });
                t += '</tbody></table>';
                document.getElementById('rx-groups-table').innerHTML = t;
            } else {
                groupsSection.style.display = 'none';
            }
        }

        patternEl.addEventListener('input', run);
        testEl.addEventListener('input', run);
        flagsEl.addEventListener('input', (e) => { syncCheckboxes(e.target.value); run(); });
        container.querySelectorAll('.rx-flag-checks input[data-flag]').forEach(cb => {
            cb.addEventListener('change', () => { flagsEl.value = getCheckedFlags(); run(); });
        });
    },

    cleanup() { },
};
