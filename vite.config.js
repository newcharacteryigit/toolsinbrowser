import { defineConfig } from 'vite';

export default defineConfig({
    optimizeDeps: {
        exclude: ['@ffmpeg/ffmpeg', '@ffmpeg/util'],
    },
    server: {
        headers: {
            'Cross-Origin-Opener-Policy': 'same-origin',
            'Cross-Origin-Embedder-Policy': 'require-corp',
        },
    },
    build: {
        rollupOptions: {
            output: {
                manualChunks: {
                    'vendor-pdf': ['pdf-lib'],
                    'vendor-media': ['@ffmpeg/ffmpeg', '@ffmpeg/util'],
                    'vendor-ai': ['upscaler', '@upscalerjs/esrgan-slim', '@upscalerjs/esrgan-thick', '@imgly/background-removal'],
                    'vendor-misc': ['cropperjs', 'qrcode', 'jsqr', 'marked', 'diff', 'imagetracerjs', 'sql.js'],
                    'vendor-utils': ['js-yaml', 'exifr'],
                },
            },
        },
    },
});
