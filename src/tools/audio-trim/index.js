import { fetchFile } from '@ffmpeg/util';
import { createDropZone } from '../../utils/drop-zone.js';
import { formatBytes, formatTime } from '../../utils/format.js';
import { getFFmpeg } from '../../utils/ffmpeg.js';
import './style.css';

let state = { file: null, objectUrl: null, resultUrl: null };

function startTrim(container, file) {
  state.file = file;
  if (state.objectUrl) URL.revokeObjectURL(state.objectUrl);
  state.objectUrl = URL.createObjectURL(file);

  container.innerHTML = `
    <div class="info-bar">
      <div class="info-item"><span class="info-label">File</span><span class="info-value">${file.name}</span></div>
      <div class="info-item"><span class="info-label">Size</span><span class="info-value">${formatBytes(file.size)}</span></div>
    </div>
    <div class="at-player"><audio id="at-audio" controls src="${state.objectUrl}"></audio></div>
    <div class="controls-row">
      <div class="control-group"><label class="label">Start (s)</label><input class="input" type="number" id="at-start" value="0" min="0" step="0.1" style="width:90px;" /></div>
      <div class="control-group"><label class="label">End (s)</label><input class="input" type="number" id="at-end" value="0" min="0" step="0.1" style="width:90px;" /></div>
      <div class="control-group"><label class="label">Duration</label><span class="at-duration" id="at-duration">—</span></div>
      <div class="control-group"><label class="label">Format</label><select class="select" id="at-format"><option value="mp3">MP3</option><option value="wav">WAV</option><option value="ogg">OGG</option></select></div>
    </div>
    <div class="at-status" id="at-status"></div>
    <div class="actions-bar">
      <button class="btn btn-secondary" id="at-set-start">Set Start ⏱</button>
      <button class="btn btn-secondary" id="at-set-end">Set End ⏱</button>
      <button class="btn btn-primary" id="at-trim">✂ Trim</button>
    </div>
  `;

  const audioEl = document.getElementById('at-audio');
  const startInput = document.getElementById('at-start');
  const endInput = document.getElementById('at-end');
  const durationEl = document.getElementById('at-duration');

  audioEl.addEventListener('loadedmetadata', () => { endInput.value = audioEl.duration.toFixed(1); endInput.max = audioEl.duration.toFixed(1); startInput.max = audioEl.duration.toFixed(1); updateDuration(); });
  function updateDuration() { const dur = parseFloat(endInput.value) - parseFloat(startInput.value); durationEl.textContent = dur > 0 ? formatTime(dur) : '—'; }
  startInput.addEventListener('input', updateDuration);
  endInput.addEventListener('input', updateDuration);
  document.getElementById('at-set-start').addEventListener('click', () => { startInput.value = audioEl.currentTime.toFixed(1); updateDuration(); });
  document.getElementById('at-set-end').addEventListener('click', () => { endInput.value = audioEl.currentTime.toFixed(1); updateDuration(); });

  document.getElementById('at-trim').addEventListener('click', async () => {
    const statusEl = document.getElementById('at-status');
    const trimBtn = document.getElementById('at-trim');
    trimBtn.disabled = true;
    try {
      const ffmpeg = await getFFmpeg(statusEl);
      statusEl.textContent = 'Trimming...'; statusEl.className = 'at-status at-status-loading';
      const start = parseFloat(startInput.value); const end = parseFloat(endInput.value);
      const format = document.getElementById('at-format').value;
      const ext = file.name.split('.').pop();
      await ffmpeg.writeFile(`input.${ext}`, await fetchFile(file));
      await ffmpeg.exec(['-i', `input.${ext}`, '-ss', String(start), '-to', String(end), '-c', 'copy', '-y', `output.${format}`]);
      const data = await ffmpeg.readFile(`output.${format}`);
      const blob = new Blob([data.buffer], { type: `audio/${format}` });
      if (state.resultUrl) URL.revokeObjectURL(state.resultUrl);
      state.resultUrl = URL.createObjectURL(blob);
      statusEl.textContent = `Trimmed! ${formatBytes(blob.size)}`; statusEl.className = 'at-status at-status-done';
      const a = document.createElement('a'); a.href = state.resultUrl;
      const baseName = file.name.replace(/\.[^.]+$/, '');
      a.download = `${baseName}-trimmed.${format}`; a.click();
      await ffmpeg.deleteFile(`input.${ext}`); await ffmpeg.deleteFile(`output.${format}`);
    } catch (err) { statusEl.textContent = `Error: ${err.message}`; statusEl.className = 'at-status at-status-error'; }
    trimBtn.disabled = false;
  });
}

export default {
  id: 'audio-trim',
  name: 'Audio Trim',
  description: 'Trim audio files by setting precise start and end points',
  icon: '🎧',
  category: 'Media',
  render(container) { createDropZone(container, { accept: 'audio/*', onFile: (file) => startTrim(container, file) }); },
  cleanup() { if (state.objectUrl) URL.revokeObjectURL(state.objectUrl); if (state.resultUrl) URL.revokeObjectURL(state.resultUrl); state = { file: null, objectUrl: null, resultUrl: null }; },
};
