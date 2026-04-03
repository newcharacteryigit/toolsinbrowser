import { fetchFile } from '@ffmpeg/util';
import { createDropZone } from '../../utils/drop-zone.js';
import { formatBytes } from '../../utils/format.js';
import { getFFmpeg } from '../../utils/ffmpeg.js';
import './style.css';

let state = { file: null, objectUrl: null, resultUrl: null };

function startConvert(container, file) {
  state.file = file;
  if (state.objectUrl) URL.revokeObjectURL(state.objectUrl);
  state.objectUrl = URL.createObjectURL(file);

  container.innerHTML = `
    <div class="info-bar">
      <div class="info-item"><span class="info-label">File</span><span class="info-value">${file.name}</span></div>
      <div class="info-item"><span class="info-label">Size</span><span class="info-value">${formatBytes(file.size)}</span></div>
    </div>
    <div class="controls-row">
      <div class="control-group"><label class="label">Start (s)</label><input class="input" type="number" id="gif-start" value="0" min="0" step="0.1" style="width:90px;" /></div>
      <div class="control-group"><label class="label">Duration (s)</label><input class="input" type="number" id="gif-duration" value="5" min="0.5" max="30" step="0.5" style="width:90px;" /></div>
      <div class="control-group"><label class="label">Width (px)</label><input class="input" type="number" id="gif-width" value="480" min="100" max="1280" style="width:90px;" /></div>
      <div class="control-group"><label class="label">FPS</label><input class="input" type="number" id="gif-fps" value="10" min="5" max="30" style="width:70px;" /></div>
    </div>
    <div class="gif-status" id="gif-status"></div>
    <div class="gif-preview" id="gif-preview" style="display:none;"><img id="gif-result" /></div>
    <div class="actions-bar">
      <button class="btn btn-primary" id="gif-convert">🎞 Convert to GIF</button>
      <button class="btn btn-primary" id="gif-download" style="display:none;">⬇ Download GIF</button>
    </div>
  `;

  document.getElementById('gif-convert').addEventListener('click', async () => {
    const statusEl = document.getElementById('gif-status');
    const convertBtn = document.getElementById('gif-convert');
    convertBtn.disabled = true;
    try {
      const ffmpeg = await getFFmpeg(statusEl);
      statusEl.textContent = 'Converting...'; statusEl.className = 'gif-status gif-status-loading';
      const start = document.getElementById('gif-start').value;
      const duration = document.getElementById('gif-duration').value;
      const width = document.getElementById('gif-width').value;
      const fps = document.getElementById('gif-fps').value;
      const ext = file.name.split('.').pop();
      await ffmpeg.writeFile(`input.${ext}`, await fetchFile(file));
      ffmpeg.on('progress', ({ progress }) => { statusEl.textContent = `Converting... ${Math.round(progress * 100)}%`; });
      await ffmpeg.exec(['-i', `input.${ext}`, '-ss', start, '-t', duration, '-vf', `fps=${fps},scale=${width}:-1:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse`, '-y', 'output.gif']);
      const data = await ffmpeg.readFile('output.gif');
      const blob = new Blob([data.buffer], { type: 'image/gif' });
      if (state.resultUrl) URL.revokeObjectURL(state.resultUrl);
      state.resultUrl = URL.createObjectURL(blob);
      document.getElementById('gif-result').src = state.resultUrl;
      document.getElementById('gif-preview').style.display = '';
      document.getElementById('gif-download').style.display = '';
      statusEl.textContent = `GIF created! ${formatBytes(blob.size)}`; statusEl.className = 'gif-status gif-status-done';

      document.getElementById('gif-download').onclick = () => {
        const a = document.createElement('a'); a.href = state.resultUrl;
        const baseName = file.name.replace(/\.[^.]+$/, '');
        a.download = `${baseName}.gif`; a.click();
      };
      await ffmpeg.deleteFile(`input.${ext}`); await ffmpeg.deleteFile('output.gif');
    } catch (err) { statusEl.textContent = `Error: ${err.message}`; statusEl.className = 'gif-status gif-status-error'; }
    convertBtn.disabled = false;
  });
}

export default {
  id: 'video-to-gif',
  name: 'Video to GIF',
  description: 'Convert video clips to animated GIFs with customizable settings',
  icon: '🎞',
  category: 'Media',
  render(container) { createDropZone(container, { accept: 'video/*', onFile: (file) => startConvert(container, file) }); },
  cleanup() { if (state.objectUrl) URL.revokeObjectURL(state.objectUrl); if (state.resultUrl) URL.revokeObjectURL(state.resultUrl); state = { file: null, objectUrl: null, resultUrl: null }; },
};
