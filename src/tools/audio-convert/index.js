import { fetchFile } from '@ffmpeg/util';
import { createDropZone } from '../../utils/drop-zone.js';
import { formatBytes } from '../../utils/format.js';
import { getFFmpeg } from '../../utils/ffmpeg.js';
import './style.css';

let state = { file: null, objectUrl: null };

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
      <div class="control-group"><label class="label">Convert To</label>
        <select class="select" id="ac-format"><option value="mp3">MP3</option><option value="wav">WAV</option><option value="ogg">OGG</option><option value="aac">AAC</option><option value="flac">FLAC</option></select>
      </div>
    </div>
    <div class="ac-status" id="ac-status"></div>
    <div class="ac-player" id="ac-player" style="display:none;">
      <h4>Preview</h4><audio id="ac-audio" controls></audio>
    </div>
    <div class="actions-bar">
      <button class="btn btn-primary" id="ac-convert">🔄 Convert</button>
      <button class="btn btn-primary" id="ac-download" style="display:none;">⬇ Download</button>
    </div>
  `;

  let resultUrl = null;

  document.getElementById('ac-convert').addEventListener('click', async () => {
    const format = document.getElementById('ac-format').value;
    const statusEl = document.getElementById('ac-status');
    const convertBtn = document.getElementById('ac-convert');
    convertBtn.disabled = true;

    try {
      const ffmpeg = await getFFmpeg(statusEl);
      statusEl.textContent = 'Converting...';
      statusEl.className = 'ac-status ac-status-loading';

      const ext = file.name.split('.').pop();
      const inputName = `input.${ext}`;
      const outputName = `output.${format}`;

      ffmpeg.on('progress', ({ progress }) => { statusEl.textContent = `Converting... ${Math.round(progress * 100)}%`; });
      await ffmpeg.writeFile(inputName, await fetchFile(file));
      await ffmpeg.exec(['-i', inputName, '-y', outputName]);
      const data = await ffmpeg.readFile(outputName);

      const mimeMap = { mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', aac: 'audio/aac', flac: 'audio/flac' };
      const blob = new Blob([data.buffer], { type: mimeMap[format] || 'audio/mpeg' });

      if (resultUrl) URL.revokeObjectURL(resultUrl);
      resultUrl = URL.createObjectURL(blob);

      const audioEl = document.getElementById('ac-audio');
      audioEl.src = resultUrl;
      document.getElementById('ac-player').style.display = '';
      document.getElementById('ac-download').style.display = '';

      statusEl.textContent = `Converted to ${format.toUpperCase()} (${formatBytes(blob.size)})`;
      statusEl.className = 'ac-status ac-status-done';

      document.getElementById('ac-download').onclick = () => {
        const a = document.createElement('a');
        a.href = resultUrl;
        const baseName = file.name.replace(/\.[^.]+$/, '');
        a.download = `${baseName}.${format}`;
        a.click();
      };

      await ffmpeg.deleteFile(inputName);
      await ffmpeg.deleteFile(outputName);
    } catch (err) {
      statusEl.textContent = `Error: ${err.message}`;
      statusEl.className = 'ac-status ac-status-error';
    }
    convertBtn.disabled = false;
  });
}

export default {
  id: 'audio-convert',
  name: 'Audio Converter',
  description: 'Convert audio files between MP3, WAV, OGG, AAC and FLAC formats',
  icon: '🎵',
  category: 'Media',
  render(container) { createDropZone(container, { accept: 'audio/*', onFile: (file) => startConvert(container, file) }); },
  cleanup() { if (state.objectUrl) URL.revokeObjectURL(state.objectUrl); state = { file: null, objectUrl: null }; },
};
