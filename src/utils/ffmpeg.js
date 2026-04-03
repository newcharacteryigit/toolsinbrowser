import { FFmpeg } from '@ffmpeg/ffmpeg';

let instance = null;

const BASE_URL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm';

/**
 * Get or create a singleton FFmpeg instance.
 * @param {HTMLElement} [statusEl] - optional status element to update during load
 * @returns {Promise<FFmpeg>}
 */
export async function getFFmpeg(statusEl) {
    if (instance && instance.loaded) return instance;

    instance = new FFmpeg();

    if (statusEl) {
        statusEl.textContent = 'Loading FFmpeg (first use may take a moment)...';
        statusEl.className = statusEl.className.replace(/\b\w+-status-\w+/g, '').trim();
    }

    await instance.load({
        coreURL: `${BASE_URL}/ffmpeg-core.js`,
        wasmURL: `${BASE_URL}/ffmpeg-core.wasm`,
    });

    return instance;
}
