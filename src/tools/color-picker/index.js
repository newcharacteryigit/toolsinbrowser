import { copyToClipboard } from '../../utils/clipboard.js';
import { hexToRgb, rgbToHsl } from '../../utils/color.js';
import './style.css';

const STORAGE_KEY = 'toolsinbrowser-recent-colors';

function getRecentColors() { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; } catch { return []; } }
function saveRecentColor(hex) { let colors = getRecentColors().filter(c => c !== hex); colors.unshift(hex); if (colors.length > 16) colors.pop(); localStorage.setItem(STORAGE_KEY, JSON.stringify(colors)); }

function renderColorValues(container, hex) {
    const { r, g, b } = hexToRgb(hex);
    const { h, s, l } = rgbToHsl(r, g, b);
    const valuesEl = container.querySelector('#color-values');
    valuesEl.innerHTML = `
    <div class="color-value-row"><span class="color-value-label">HEX</span><code class="color-value-code">${hex.toUpperCase()}</code><button class="btn btn-secondary btn-sm copy-btn" data-value="${hex.toUpperCase()}">Copy</button></div>
    <div class="color-value-row"><span class="color-value-label">RGB</span><code class="color-value-code">rgb(${r}, ${g}, ${b})</code><button class="btn btn-secondary btn-sm copy-btn" data-value="rgb(${r}, ${g}, ${b})">Copy</button></div>
    <div class="color-value-row"><span class="color-value-label">HSL</span><code class="color-value-code">hsl(${h}, ${s}%, ${l}%)</code><button class="btn btn-secondary btn-sm copy-btn" data-value="hsl(${h}, ${s}%, ${l}%)">Copy</button></div>
  `;
    valuesEl.querySelectorAll('.copy-btn').forEach(btn => { btn.addEventListener('click', () => copyToClipboard(btn.dataset.value, btn)); });
    container.querySelector('#color-swatch').style.background = hex;
}

function renderRecentColors(container, onSelect) {
    const recentEl = container.querySelector('#recent-colors');
    const colors = getRecentColors();
    if (colors.length === 0) { recentEl.innerHTML = '<p class="color-recent-empty">No recent colors yet</p>'; return; }
    recentEl.innerHTML = colors.map(c => `<button class="color-recent-swatch" style="background:${c};" data-color="${c}" title="${c}"></button>`).join('');
    recentEl.querySelectorAll('.color-recent-swatch').forEach(btn => { btn.addEventListener('click', () => onSelect(btn.dataset.color)); });
}

export default {
    id: 'color-picker',
    name: 'Color Picker',
    description: 'Pick colors and get HEX, RGB, HSL values with clipboard copy',
    icon: '🎨',
    category: 'Utility',

    render(container) {
        const defaultColor = '#0071E3';
        container.innerHTML = `
      <div class="color-picker-layout">
        <div class="color-picker-left">
          <div class="color-swatch-large" id="color-swatch" style="background:${defaultColor};"></div>
          <input type="color" id="color-input" value="${defaultColor}" class="color-native-input" />
          <div class="control-group" style="margin-top: var(--space-md);"><label class="label">Or enter HEX manually</label><input class="input" type="text" id="color-hex-input" value="${defaultColor}" maxlength="7" placeholder="#000000" /></div>
        </div>
        <div class="color-picker-right">
          <div id="color-values"></div>
          <div class="color-recent-section"><h4 class="color-recent-title">Recent Colors</h4><div class="color-recent-grid" id="recent-colors"></div></div>
        </div>
      </div>`;

        const colorInput = document.getElementById('color-input');
        const hexInput = document.getElementById('color-hex-input');

        function updateColor(hex) { colorInput.value = hex; hexInput.value = hex; renderColorValues(container, hex); saveRecentColor(hex); renderRecentColors(container, (c) => updateColor(c)); }
        colorInput.addEventListener('input', (e) => { hexInput.value = e.target.value; renderColorValues(container, e.target.value); });
        colorInput.addEventListener('change', (e) => updateColor(e.target.value));
        hexInput.addEventListener('input', (e) => { if (/^#[0-9A-Fa-f]{6}$/.test(e.target.value)) { colorInput.value = e.target.value; renderColorValues(container, e.target.value); } });
        hexInput.addEventListener('change', (e) => { if (/^#[0-9A-Fa-f]{6}$/.test(e.target.value)) updateColor(e.target.value); });
        container.querySelector('#color-swatch').addEventListener('click', () => colorInput.click());
        renderColorValues(container, defaultColor);
        renderRecentColors(container, (c) => updateColor(c));
    },
    cleanup() { },
};
