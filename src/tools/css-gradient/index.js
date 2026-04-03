import { copyToClipboard } from '../../utils/clipboard.js';
import './style.css';

export default {
  id: 'css-gradient',
  name: 'CSS Gradient Generator',
  description: 'Create beautiful CSS gradients with a visual editor',
  icon: '🌈',
  category: 'Developer',

  render(container) {
    container.innerHTML = `
      <div class="cg-layout">
        <div class="cg-controls">
          <div class="control-group"><label class="label">Type</label><select class="select" id="cg-type"><option value="linear">Linear</option><option value="radial">Radial</option><option value="conic">Conic</option></select></div>
          <div class="control-group" id="cg-angle-group"><label class="label">Angle: <span id="cg-angle-val">135</span>°</label><input type="range" class="cg-slider" id="cg-angle" min="0" max="360" value="135" /></div>
          <div class="cg-stops" id="cg-stops">
            <div class="cg-stop-row"><label class="label">Color Stops</label></div>
            <div class="cg-stop" data-index="0"><input type="color" value="#667eea" class="cg-color" /><input type="number" value="0" min="0" max="100" class="input cg-pos" style="width:60px;" /> <span class="cg-pos-pct">%</span><button class="cg-stop-del" title="Remove">✕</button></div>
            <div class="cg-stop" data-index="1"><input type="color" value="#764ba2" class="cg-color" /><input type="number" value="100" min="0" max="100" class="input cg-pos" style="width:60px;" /> <span class="cg-pos-pct">%</span><button class="cg-stop-del" title="Remove">✕</button></div>
          </div>
          <button class="btn btn-secondary" id="cg-add-stop" style="margin-top:var(--space-sm);">+ Add Color Stop</button>
          <div class="cg-presets"><label class="label">Presets</label><div class="cg-preset-grid" id="cg-presets"></div></div>
        </div>
        <div class="cg-right">
          <div class="cg-preview" id="cg-preview"></div>
          <div class="cg-code-box"><label class="label">CSS Code</label><code class="cg-code" id="cg-code"></code><button class="btn btn-secondary btn-sm" id="cg-copy" style="margin-top:var(--space-sm);">📋 Copy CSS</button></div>
        </div>
      </div>
    `;

    const presets = [
      { colors: ['#667eea', '#764ba2'], name: 'Purple' }, { colors: ['#f093fb', '#f5576c'], name: 'Pink' },
      { colors: ['#4facfe', '#00f2fe'], name: 'Sky' }, { colors: ['#43e97b', '#38f9d7'], name: 'Mint' },
      { colors: ['#fa709a', '#fee140'], name: 'Sunset' }, { colors: ['#a18cd1', '#fbc2eb'], name: 'Lavender' },
      { colors: ['#ffecd2', '#fcb69f'], name: 'Peach' }, { colors: ['#667eea', '#43e97b', '#f093fb'], name: '3-color' },
      { colors: ['#0c0c0c', '#434343'], name: 'Dark' }, { colors: ['#2193b0', '#6dd5ed'], name: 'Ocean' },
    ];

    document.getElementById('cg-presets').innerHTML = presets.map((p, i) => `<div class="cg-preset-swatch" data-idx="${i}" style="background:linear-gradient(135deg,${p.colors.join(',')});" title="${p.name}"></div>`).join('');

    const stopsContainer = document.getElementById('cg-stops');
    const angleInput = document.getElementById('cg-angle');
    const angleVal = document.getElementById('cg-angle-val');
    const typeSelect = document.getElementById('cg-type');
    const angleGroup = document.getElementById('cg-angle-group');

    function getStops() { const stops = []; stopsContainer.querySelectorAll('.cg-stop').forEach(el => { stops.push({ color: el.querySelector('.cg-color').value, pos: el.querySelector('.cg-pos').value }); }); return stops; }

    function buildCSS() {
      const type = typeSelect.value; const stops = getStops(); const stopsStr = stops.map(s => `${s.color} ${s.pos}%`).join(', ');
      if (type === 'linear') return `background: linear-gradient(${angleInput.value}deg, ${stopsStr});`;
      if (type === 'radial') return `background: radial-gradient(circle, ${stopsStr});`;
      return `background: conic-gradient(from ${angleInput.value}deg, ${stopsStr});`;
    }

    function update() { const css = buildCSS(); document.getElementById('cg-preview').style.cssText = css; document.getElementById('cg-code').textContent = css; angleGroup.style.display = typeSelect.value === 'radial' ? 'none' : ''; }

    stopsContainer.addEventListener('input', update);
    angleInput.addEventListener('input', () => { angleVal.textContent = angleInput.value; update(); });
    typeSelect.addEventListener('change', update);
    stopsContainer.addEventListener('click', (e) => { if (e.target.classList.contains('cg-stop-del') && stopsContainer.querySelectorAll('.cg-stop').length > 2) { e.target.closest('.cg-stop').remove(); update(); } });
    document.getElementById('cg-add-stop').addEventListener('click', () => {
      const div = document.createElement('div'); div.className = 'cg-stop';
      div.innerHTML = `<input type="color" value="#${Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0')}" class="cg-color" /><input type="number" value="50" min="0" max="100" class="input cg-pos" style="width:60px;" /> <span class="cg-pos-pct">%</span><button class="cg-stop-del" title="Remove">✕</button>`;
      stopsContainer.appendChild(div); update();
    });
    document.getElementById('cg-presets').addEventListener('click', (e) => {
      const swatch = e.target.closest('.cg-preset-swatch'); if (!swatch) return;
      const p = presets[parseInt(swatch.dataset.idx)];
      stopsContainer.querySelectorAll('.cg-stop').forEach(el => el.remove());
      p.colors.forEach((c, i) => { const pos = Math.round((i / (p.colors.length - 1)) * 100); const div = document.createElement('div'); div.className = 'cg-stop'; div.innerHTML = `<input type="color" value="${c}" class="cg-color" /><input type="number" value="${pos}" min="0" max="100" class="input cg-pos" style="width:60px;" /> <span class="cg-pos-pct">%</span><button class="cg-stop-del" title="Remove">✕</button>`; stopsContainer.appendChild(div); });
      update();
    });
    document.getElementById('cg-copy').addEventListener('click', (e) => { copyToClipboard(buildCSS(), e.target); });
    update();
  },
  cleanup() { },
};
