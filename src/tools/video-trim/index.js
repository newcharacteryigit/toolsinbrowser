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
    <div class="vt-player"><video id="vt-video" controls src="${state.objectUrl}" style="width:100%;max-height:400px;border-radius:var(--radius-md);"></video></div>
    <div class="controls-row">
      <div class="control-group"><label class="label">Start (s)</label><input class="input" type="number" id="vt-start" value="0" min="0" step="0.1" style="width:90px;" /></div>
      <div class="control-group"><label class="label">End (s)</label><input class="input" type="number" id="vt-end" value="0" min="0" step="0.1" style="width:90px;" /></div>
      <div class="control-group"><label class="label">Duration</label><span class="vt-duration" id="vt-duration">—</span></div>
      <div class="control-group"><label class="label">Format</label><select class="select" id="vt-format"><option value="mp4">MP4</option><option value="webm">WebM</option></select></div>
    </div>
    <div class="vt-status" id="vt-status"></div>
    <div class="actions-bar">
      <button class="btn btn-secondary" id="vt-set-start">Set Start ⏱</button>
      <button class="btn btn-secondary" id="vt-set-end">Set End ⏱</button>
      <button class="btn btn-primary" id="vt-trim">✂ Trim</button>
    </div>
  `;

  const videoEl = document.getElementById('vt-video');
  const startInput = document.getElementById('vt-start');
  const endInput = document.getElementById('vt-end');
  const durationEl = document.getElementById('vt-duration');

  videoEl.addEventListener('loadedmetadata', () => { endInput.value = videoEl.duration.toFixed(1); endInput.max = videoEl.duration.toFixed(1); startInput.max = videoEl.duration.toFixed(1); updateDuration(); });
  function updateDuration() { const dur = parseFloat(endInput.value) - parseFloat(startInput.value); durationEl.textContent = dur > 0 ? formatTime(dur) : '—'; }
  startInput.addEventListener('input', updateDuration);
  endInput.addEventListener('input', updateDuration);
  document.getElementById('vt-set-start').addEventListener('click', () => { startInput.value = videoEl.currentTime.toFixed(1); updateDuration(); });
  document.getElementById('vt-set-end').addEventListener('click', () => { endInput.value = videoEl.currentTime.toFixed(1); updateDuration(); });

  document.getElementById('vt-trim').addEventListener('click', async () => {
    const statusEl = document.getElementById('vt-status');
    const trimBtn = document.getElementById('vt-trim');
    trimBtn.disabled = true;
    try {
      const ffmpeg = await getFFmpeg(statusEl);
      statusEl.textContent = 'Trimming...'; statusEl.className = 'vt-status vt-status-loading';
      const start = parseFloat(startInput.value); const end = parseFloat(endInput.value);
      const format = document.getElementById('vt-format').value;
      const ext = file.name.split('.').pop();
      await ffmpeg.writeFile(`input.${ext}`, await fetchFile(file));
      await ffmpeg.exec(['-i', `input.${ext}`, '-ss', String(start), '-to', String(end), '-c', 'copy', '-y', `output.${format}`]);
      const data = await ffmpeg.readFile(`output.${format}`);
      const mimeMap = { mp4: 'video/mp4', webm: 'video/webm' };
      const blob = new Blob([data.buffer], { type: mimeMap[format] });
      if (state.resultUrl) URL.revokeObjectURL(state.resultUrl);
      state.resultUrl = URL.createObjectURL(blob);
      statusEl.textContent = `Trimmed! ${formatBytes(blob.size)}`; statusEl.className = 'vt-status vt-status-done';
      const a = document.createElement('a'); a.href = state.resultUrl;
      const baseName = file.name.replace(/\.[^.]+$/, '');
      a.download = `${baseName}-trimmed.${format}`; a.click();
      await ffmpeg.deleteFile(`input.${ext}`); await ffmpeg.deleteFile(`output.${format}`);
    } catch (err) { statusEl.textContent = `Error: ${err.message}`; statusEl.className = 'vt-status vt-status-error'; }
    trimBtn.disabled = false;
  });
}

export default {
  id: 'video-trim',
  name: 'Video Trim',
  description: 'Trim video clips by setting start and end points',
  icon: '🎬',
  category: 'Media',
  render(container) { createDropZone(container, { accept: 'video/*', onFile: (file) => startTrim(container, file) }); },
  cleanup() { if (state.objectUrl) URL.revokeObjectURL(state.objectUrl); if (state.resultUrl) URL.revokeObjectURL(state.resultUrl); state = { file: null, objectUrl: null, resultUrl: null }; },
};
