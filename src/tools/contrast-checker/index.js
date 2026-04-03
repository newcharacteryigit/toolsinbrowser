import './style.css';

function hexToRgb(hex) {
    return {
        r: parseInt(hex.slice(1, 3), 16),
        g: parseInt(hex.slice(3, 5), 16),
        b: parseInt(hex.slice(5, 7), 16),
    };
}

function luminance(r, g, b) {
    return [r, g, b].reduce((sum, c, i) => {
        const ch = c / 255;
        const lin = ch <= 0.03928 ? ch / 12.92 : Math.pow((ch + 0.055) / 1.055, 2.4);
        return sum + lin * [0.2126, 0.7152, 0.0722][i];
    }, 0);
}

function contrastRatio(hex1, hex2) {
    const c1 = hexToRgb(hex1), c2 = hexToRgb(hex2);
    const l1 = luminance(c1.r, c1.g, c1.b);
    const l2 = luminance(c2.r, c2.g, c2.b);
    const lighter = Math.max(l1, l2), darker = Math.min(l1, l2);
    return (lighter + 0.05) / (darker + 0.05);
}

const WCAG_TESTS = [
    { label: 'AA — Normal Text (< 18pt)', min: 4.5 },
    { label: 'AA — Large Text (≥ 18pt / bold ≥ 14pt)', min: 3.0 },
    { label: 'AAA — Normal Text', min: 7.0 },
    { label: 'AAA — Large Text', min: 4.5 },
];

export default {
    id: 'contrast-checker',
    name: 'Contrast Checker',
    description: 'Check WCAG color contrast ratio for AA and AAA accessibility compliance',
    icon: '🌗',
    category: 'Design',

    render(container) {
        container.innerHTML = `
            <div class="cc-layout">
                <div class="cc-pickers">
                    <div class="cc-color-group">
                        <label class="label">Foreground</label>
                        <div class="cc-color-row">
                            <input type="color" class="cc-swatch" id="cc-fg" value="#000000" />
                            <input class="input cc-hex" id="cc-fg-hex" type="text" value="#000000" maxlength="7" spellcheck="false" />
                        </div>
                    </div>
                    <button class="cc-swap" id="cc-swap" title="Swap colors">⇅</button>
                    <div class="cc-color-group">
                        <label class="label">Background</label>
                        <div class="cc-color-row">
                            <input type="color" class="cc-swatch" id="cc-bg" value="#ffffff" />
                            <input class="input cc-hex" id="cc-bg-hex" type="text" value="#FFFFFF" maxlength="7" spellcheck="false" />
                        </div>
                    </div>
                </div>

                <div id="cc-preview" class="cc-preview">
                    <span class="cc-preview-large">Aa</span>
                    <div class="cc-preview-text">The quick brown fox jumps over the lazy dog</div>
                    <div class="cc-preview-small">The quick brown fox — 0123456789</div>
                </div>

                <div class="cc-results">
                    <div class="cc-ratio-row">
                        <span class="cc-ratio-label">Contrast Ratio</span>
                        <span id="cc-ratio" class="cc-ratio-value">21.00:1</span>
                    </div>
                    <div class="cc-wcag-grid" id="cc-wcag"></div>
                </div>
            </div>
        `;

        function update() {
            const fg = document.getElementById('cc-fg').value;
            const bg = document.getElementById('cc-bg').value;
            const ratio = contrastRatio(fg, bg);

            document.getElementById('cc-ratio').textContent = ratio.toFixed(2) + ':1';
            document.getElementById('cc-preview').style.background = bg;
            document.getElementById('cc-preview').style.color = fg;
            document.getElementById('cc-fg-hex').value = fg.toUpperCase();
            document.getElementById('cc-bg-hex').value = bg.toUpperCase();

            document.getElementById('cc-wcag').innerHTML = WCAG_TESTS.map(t => {
                const pass = ratio >= t.min;
                return `<div class="cc-wcag-row">
                    <span class="cc-wcag-label">${t.label}</span>
                    <span class="cc-wcag-req">≥ ${t.min}</span>
                    <span class="cc-badge cc-badge-${pass ? 'pass' : 'fail'}">${pass ? 'Pass' : 'Fail'}</span>
                </div>`;
            }).join('');
        }

        document.getElementById('cc-fg').addEventListener('input', update);
        document.getElementById('cc-bg').addEventListener('input', update);

        function hexListener(colorId) {
            return (e) => {
                if (/^#[0-9A-Fa-f]{6}$/.test(e.target.value)) {
                    document.getElementById(colorId).value = e.target.value;
                    update();
                }
            };
        }
        document.getElementById('cc-fg-hex').addEventListener('input', hexListener('cc-fg'));
        document.getElementById('cc-bg-hex').addEventListener('input', hexListener('cc-bg'));

        document.getElementById('cc-swap').addEventListener('click', () => {
            const fgEl = document.getElementById('cc-fg');
            const bgEl = document.getElementById('cc-bg');
            [fgEl.value, bgEl.value] = [bgEl.value, fgEl.value];
            update();
        });

        update();
    },

    cleanup() { },
};
