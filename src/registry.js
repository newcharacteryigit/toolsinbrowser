// Tool registry — lazy loading via dynamic imports
// Only metadata is loaded eagerly; tool code is loaded on-demand
const tools = [
    { id: 'image-crop', name: 'Image Crop', description: 'Crop images to any size or aspect ratio', icon: '✂️', category: 'Image', load: () => import('./tools/image-crop/index.js') },
    { id: 'image-resize', name: 'Image Resize', description: 'Resize images to any dimensions with aspect ratio lock', icon: '↔️', category: 'Image', load: () => import('./tools/image-resize/index.js') },
    { id: 'image-compress', name: 'Image Compress', description: 'Reduce image file size with adjustable quality', icon: '📦', category: 'Image', load: () => import('./tools/image-compress/index.js') },
    { id: 'image-convert', name: 'Format Converter', description: 'Convert images between PNG, JPEG, WebP and BMP formats', icon: '🔄', category: 'Image', load: () => import('./tools/image-convert/index.js') },
    { id: 'image-to-svg', name: 'Image to SVG', description: 'Convert raster images to true vector SVG with real paths and shapes', icon: '🔷', category: 'Image', load: () => import('./tools/image-to-svg/index.js') },
    { id: 'bg-remove', name: 'Background Remover', description: 'Remove image backgrounds using AI — fully client-side', icon: '🪄', category: 'Image', load: () => import('./tools/bg-remove/index.js') },
    { id: 'image-upscale', name: 'Image Upscale (AI)', description: 'Upscale images 2x or 4x using Real-ESRGAN AI models', icon: '🔍', category: 'Image', load: () => import('./tools/image-upscale/index.js') },
    { id: 'watermark', name: 'Image Watermark', description: 'Add text watermarks to images with custom position, opacity and style', icon: '💦', category: 'Image', load: () => import('./tools/watermark/index.js') },
    { id: 'color-extractor', name: 'Color Extractor', description: 'Extract dominant colors and pick any color with the eyedropper', icon: '🎯', category: 'Image', load: () => import('./tools/color-extractor/index.js') },
    { id: 'video-to-gif', name: 'Video to GIF', description: 'Convert video clips to animated GIFs with customizable settings', icon: '🎞', category: 'Media', load: () => import('./tools/video-to-gif/index.js') },
    { id: 'audio-trim', name: 'Audio Trim', description: 'Trim audio files by setting precise start and end points', icon: '🎧', category: 'Media', load: () => import('./tools/audio-trim/index.js') },
    { id: 'audio-convert', name: 'Audio Converter', description: 'Convert audio files between MP3, WAV, OGG, AAC and FLAC formats', icon: '🎵', category: 'Media', load: () => import('./tools/audio-convert/index.js') },
    { id: 'video-trim', name: 'Video Trim', description: 'Trim video clips by setting start and end points', icon: '🎬', category: 'Media', load: () => import('./tools/video-trim/index.js') },
    { id: 'pdf-manager', name: 'PDF Manager', description: 'Reorder, delete and rearrange pages in a PDF file', icon: '📑', category: 'Document', load: () => import('./tools/pdf-manager/index.js') },
    { id: 'pdf-merge', name: 'PDF Merge', description: 'Combine multiple PDF files into a single document', icon: '📎', category: 'Document', load: () => import('./tools/pdf-merge/index.js') },
    { id: 'pdf-compress', name: 'PDF Compress', description: 'Reduce PDF file size by optimizing and removing metadata', icon: '🗜️', category: 'Document', load: () => import('./tools/pdf-compress/index.js') },
    { id: 'pdf-password', name: 'PDF Password', description: 'Add or remove password protection from PDF files', icon: '🔒', category: 'Document', load: () => import('./tools/pdf-password/index.js') },
    { id: 'images-to-pdf', name: 'Images to PDF', description: 'Combine multiple images into a single PDF document', icon: '🖼️', category: 'Document', load: () => import('./tools/images-to-pdf/index.js') },
    { id: 'qr-code', name: 'QR Code', description: 'Generate and read QR codes from text, URLs, or images', icon: '📱', category: 'Utility', load: () => import('./tools/qr-code/index.js') },
    { id: 'color-picker', name: 'Color Picker', description: 'Pick colors and get HEX, RGB, HSL values with clipboard copy', icon: '🎨', category: 'Utility', load: () => import('./tools/color-picker/index.js') },
    { id: 'password-gen', name: 'Password Generator', description: 'Generate strong, secure passwords with customizable options', icon: '🔑', category: 'Utility', load: () => import('./tools/password-gen/index.js') },
    { id: 'markdown-editor', name: 'Markdown Editor', description: 'Write Markdown and preview it live side-by-side', icon: '📝', category: 'Text', load: () => import('./tools/markdown-editor/index.js') },
    { id: 'json-formatter', name: 'JSON Formatter', description: 'Format, validate, and minify JSON data', icon: '{ }', category: 'Developer', load: () => import('./tools/json-formatter/index.js') },
    { id: 'text-diff', name: 'Text Diff', description: 'Compare two texts side-by-side and highlight the differences', icon: '📊', category: 'Text', load: () => import('./tools/text-diff/index.js') },
    { id: 'base64', name: 'Base64 Encode/Decode', description: 'Encode text or files to Base64 and decode Base64 back to text', icon: '🔐', category: 'Developer', load: () => import('./tools/base64/index.js') },
    { id: 'lorem-ipsum', name: 'Lorem Ipsum Generator', description: 'Generate placeholder text — paragraphs, sentences, or words', icon: '📜', category: 'Text', load: () => import('./tools/lorem-ipsum/index.js') },
    { id: 'word-counter', name: 'Word Counter', description: 'Count words, characters, sentences, paragraphs and estimate reading time', icon: '🔢', category: 'Text', load: () => import('./tools/word-counter/index.js') },
    { id: 'sqlite-viewer', name: 'SQLite Viewer', description: 'Open, explore and query SQLite databases in the browser', icon: '🗃️', category: 'Developer', load: () => import('./tools/sqlite-viewer/index.js') },
    { id: 'css-shadow', name: 'CSS Shadow Generator', description: 'Create CSS box-shadow and text-shadow with a visual editor', icon: '🔲', category: 'Developer', load: () => import('./tools/css-shadow/index.js') },
    { id: 'css-gradient', name: 'CSS Gradient Generator', description: 'Create beautiful CSS gradients with a visual editor', icon: '🌈', category: 'Developer', load: () => import('./tools/css-gradient/index.js') },
    { id: 'hash-generator', name: 'Hash Generator', description: 'Generate SHA-1, SHA-256, SHA-384 and SHA-512 hashes from text or files', icon: '#️⃣', category: 'Developer', load: () => import('./tools/hash-generator/index.js') },
    { id: 'url-encoder', name: 'URL Encoder/Decoder', description: 'Encode and decode URLs and URL components', icon: '🔗', category: 'Developer', load: () => import('./tools/url-encoder/index.js') },
    { id: 'jwt-decoder', name: 'JWT Decoder', description: 'Decode and inspect JWT tokens — header, payload and expiry status', icon: '🎟️', category: 'Developer', load: () => import('./tools/jwt-decoder/index.js') },
    { id: 'uuid-generator', name: 'UUID Generator', description: 'Generate RFC 4122 v4 UUIDs instantly in the browser', icon: '🆔', category: 'Utility', load: () => import('./tools/uuid-generator/index.js') },
    { id: 'timestamp-converter', name: 'Timestamp Converter', description: 'Convert Unix timestamps to human-readable dates and vice versa', icon: '⏱️', category: 'Developer', load: () => import('./tools/timestamp-converter/index.js') },
    { id: 'regex-tester', name: 'RegEx Tester', description: 'Test regular expressions live with match highlighting and group extraction', icon: '🔍', category: 'Developer', load: () => import('./tools/regex-tester/index.js') },
    { id: 'csv-viewer', name: 'CSV Viewer', description: 'View and explore CSV files in a clean, scrollable table', icon: '📋', category: 'Developer', load: () => import('./tools/csv-viewer/index.js') },
    { id: 'yaml-json', name: 'YAML ↔ JSON', description: 'Convert between YAML and JSON formats instantly', icon: '⇄', category: 'Developer', load: () => import('./tools/yaml-json/index.js') },
    { id: 'contrast-checker', name: 'Contrast Checker', description: 'Check WCAG color contrast ratio for AA and AAA accessibility compliance', icon: '🌗', category: 'Design', load: () => import('./tools/contrast-checker/index.js') },
    { id: 'exif-viewer', name: 'EXIF Viewer/Remover', description: 'View EXIF metadata in images and download a clean copy with metadata removed', icon: '🔎', category: 'Image', load: () => import('./tools/exif-viewer/index.js') },
];

export function getTools() {
    return tools;
}

export function getToolById(id) {
    return tools.find(t => t.id === id) || null;
}
