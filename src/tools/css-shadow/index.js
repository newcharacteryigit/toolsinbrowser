import { copyToClipboard } from '../../utils/clipboard.js';
import './style.css';

export default {
  id: 'css-shadow',
  name: 'CSS Shadow Generator',
  description: 'Create CSS box-shadow and text-shadow with a visual editor',
  icon: '🔲',
  category: 'Developer',

  render(container) {
    container.innerHTML = `
      <div class="cs-tabs">
        <button class="cs-tab cs-tab-active" id="cs-tab-box">Box Shadow</button>
        <button class="cs-tab" id="cs-tab-text">Text Shadow</button>
      </div>
      <div class="cs-layout">
        <div class="cs-controls" id="cs-controls"></div>
        <div class="cs-right">
          <div class="cs-preview-wrap">
            <div class="cs-preview" id="cs-preview"><div class="cs-box" id="cs-box">Preview</div></div>
            <div class="cs-bg-toggle"><label class="label" style="display:inline;margin-right:var(--space-sm);">Background:</label>
              <select class="select" id="cs-bg" style="width:auto;min-width:100px;"><option value="#ffffff">White</option><option value="#f5f5f7">Light Gray</option><option value="#1d1d1f">Dark</option><option value="#0071e3">Blue</option></select>
            </div>
          </div>
          <div class="cs-code-box"><label class="label">CSS Code</label><code class="cs-code" id="cs-code"></code>
            <button class="btn btn-secondary btn-sm" id="cs-copy" style="margin-top:var(--space-sm);">📋 Copy CSS</button>
          </div>
        </div>
      </div>
      <div class="cs-layers-area">
        <div class="cs-layers-header"><label class="label">Shadow Layers</label><button class="btn btn-secondary btn-sm" id="cs-add-layer">+ Add Layer</button></div>
        <div class="cs-layers" id="cs-layers"></div>
      </div>
    `;

    let mode = 'box';
    let layers = [{ x: 4, y: 4, blur: 12, spread: 0, color: '#00000033', inset: false }];

    function buildControls() {
      const controlsEl = document.getElementById('cs-controls');
      controlsEl.innerHTML = layers.map((l, i) => `
        <div class="cs-layer-controls" data-layer="${i}">
          ${layers.length > 1 ? `<div class="cs-layer-head"><span>Layer ${i + 1}</span><button class="cs-layer-del btn btn-secondary btn-sm" data-idx="${i}">✕</button></div>` : ''}
          <div class="cs-ctl"><label>X Offset: <span class="cs-val">${l.x}px</span></label><input type="range" class="cs-slider" data-prop="x" min="-50" max="50" value="${l.x}" /></div>
          <div class="cs-ctl"><label>Y Offset: <span class="cs-val">${l.y}px</span></label><input type="range" class="cs-slider" data-prop="y" min="-50" max="50" value="${l.y}" /></div>
          <div class="cs-ctl"><label>Blur: <span class="cs-val">${l.blur}px</span></label><input type="range" class="cs-slider" data-prop="blur" min="0" max="100" value="${l.blur}" /></div>
          ${mode === 'box' ? `<div class="cs-ctl"><label>Spread: <span class="cs-val">${l.spread}px</span></label><input type="range" class="cs-slider" data-prop="spread" min="-50" max="50" value="${l.spread}" /></div>` : ''}
          <div class="cs-ctl cs-ctl-row"><label>Color</label><input type="color" class="cs-color-input" data-prop="color" value="${l.color.substring(0, 7)}" /><input type="range" class="cs-slider cs-opacity-slider" data-prop="opacity" min="0" max="100" value="${Math.round(parseInt(l.color.substring(7) || 'ff', 16) / 255 * 100)}" title="Opacity" /><span class="cs-val">${Math.round(parseInt(l.color.substring(7) || 'ff', 16) / 255 * 100)}%</span></div>
          ${mode === 'box' ? `<div class="cs-ctl cs-ctl-row"><label><input type="checkbox" data-prop="inset" ${l.inset ? 'checked' : ''} /> Inset</label></div>` : ''}
        </div>`).join('');

      controlsEl.querySelectorAll('.cs-slider').forEach(slider => {
        slider.addEventListener('input', () => {
          const idx = parseInt(slider.closest('.cs-layer-controls').dataset.layer); const prop = slider.dataset.prop;
          if (prop === 'opacity') { const hex = Math.round(slider.value / 100 * 255).toString(16).padStart(2, '0'); layers[idx].color = layers[idx].color.substring(0, 7) + hex; }
          else layers[idx][prop] = parseInt(slider.value);
          slider.closest('.cs-ctl').querySelector('.cs-val').textContent = prop === 'opacity' ? `${slider.value}%` : `${slider.value}px`;
          update();
        });
      });
      controlsEl.querySelectorAll('.cs-color-input').forEach(input => { input.addEventListener('input', () => { const idx = parseInt(input.closest('.cs-layer-controls').dataset.layer); layers[idx].color = input.value + (layers[idx].color.substring(7) || 'ff'); update(); }); });
      controlsEl.querySelectorAll('[data-prop="inset"]').forEach(cb => { cb.addEventListener('change', () => { layers[parseInt(cb.closest('.cs-layer-controls').dataset.layer)].inset = cb.checked; update(); }); });
      controlsEl.querySelectorAll('.cs-layer-del').forEach(btn => { btn.addEventListener('click', () => { layers.splice(parseInt(btn.dataset.idx), 1); buildControls(); update(); }); });
    }

    function buildShadow() { return layers.map(l => { const parts = []; if (mode === 'box' && l.inset) parts.push('inset'); parts.push(`${l.x}px`, `${l.y}px`, `${l.blur}px`); if (mode === 'box') parts.push(`${l.spread}px`); parts.push(l.color); return parts.join(' '); }).join(', '); }

    function update() {
      const shadow = buildShadow(); const prop = mode === 'box' ? 'box-shadow' : 'text-shadow'; const boxEl = document.getElementById('cs-box');
      if (mode === 'box') { boxEl.style.boxShadow = shadow; boxEl.style.textShadow = 'none'; }
      else { boxEl.style.textShadow = shadow; boxEl.style.boxShadow = 'none'; boxEl.style.fontSize = '2rem'; boxEl.style.fontWeight = '700'; }
      document.getElementById('cs-code').textContent = `${prop}: ${shadow};`;
    }

    document.getElementById('cs-bg').addEventListener('change', (e) => { document.getElementById('cs-preview').style.background = e.target.value; });
    document.getElementById('cs-add-layer').addEventListener('click', () => { layers.push({ x: 0, y: 8, blur: 24, spread: -4, color: '#00000022', inset: false }); buildControls(); update(); });
    document.getElementById('cs-copy').addEventListener('click', (e) => { copyToClipboard(`${mode === 'box' ? 'box-shadow' : 'text-shadow'}: ${buildShadow()};`, e.target); });
    document.getElementById('cs-tab-box').addEventListener('click', () => { mode = 'box'; document.getElementById('cs-tab-box').classList.add('cs-tab-active'); document.getElementById('cs-tab-text').classList.remove('cs-tab-active'); const b = document.getElementById('cs-box'); b.style.fontSize = ''; b.style.fontWeight = ''; buildControls(); update(); });
    document.getElementById('cs-tab-text').addEventListener('click', () => { mode = 'text'; document.getElementById('cs-tab-text').classList.add('cs-tab-active'); document.getElementById('cs-tab-box').classList.remove('cs-tab-active'); layers.forEach(l => { l.spread = 0; l.inset = false; }); buildControls(); update(); });
    buildControls(); update();
  },
  cleanup() { },
};
