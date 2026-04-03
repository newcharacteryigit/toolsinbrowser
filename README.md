# ToolsInBrowser

Free, open-source browser tools that run **100% client-side**. No uploads, no servers — everything stays on your device.

Built with vanilla JavaScript and [Vite](https://vitejs.dev/). Every tool is lazy-loaded so the initial page load stays fast.

## Tools (44)

### Image
| Tool | Description |
|------|-------------|
| Image Crop | Crop images to any size or aspect ratio |
| Image Resize | Resize images with aspect ratio lock |
| Image Compress | Reduce file size with adjustable quality |
| Format Converter | Convert between PNG, JPEG, WebP, BMP |
| Image to SVG | Convert raster images to true vector SVG |
| Background Remover | AI-powered background removal (client-side) |
| Image Upscale (AI) | 2x/4x upscale with Real-ESRGAN |
| Image Watermark | Add text watermarks with custom styling |
| Color Extractor | Extract dominant colors + eyedropper |
| EXIF Viewer/Remover | View and strip EXIF metadata from images |

### Media
| Tool | Description |
|------|-------------|
| Video to GIF | Convert video clips to animated GIFs |
| Audio Trim | Trim audio with precise start/end points |
| Audio Converter | Convert between MP3, WAV, OGG, AAC, FLAC |
| Video Trim | Trim video clips by start and end points |

### Document
| Tool | Description |
|------|-------------|
| PDF Manager | Reorder, delete and rearrange PDF pages |
| PDF Merge | Combine multiple PDFs into one |
| PDF Compress | Reduce PDF file size |
| PDF Password | Add or remove PDF password protection |
| Images to PDF | Combine images into a single PDF |

### Developer
| Tool | Description |
|------|-------------|
| JSON Formatter | Format, validate and minify JSON |
| Base64 Encode/Decode | Encode text/files to Base64 and back |
| SQLite Viewer | Open, explore and query SQLite databases |
| CSS Shadow Generator | Visual box-shadow and text-shadow editor |
| CSS Gradient Generator | Visual CSS gradient editor |
| Hash Generator | SHA-1, SHA-256, SHA-384, SHA-512 hashes |
| URL Encoder/Decoder | Encode and decode URLs |
| JWT Decoder | Decode JWT tokens with expiry status |
| Timestamp Converter | Unix timestamp to date and vice versa |
| RegEx Tester | Live regex testing with match highlighting |
| CSV Viewer | View CSV files in a clean table |
| YAML ↔ JSON | Convert between YAML and JSON |

### Text
| Tool | Description |
|------|-------------|
| Markdown Editor | Write Markdown with live preview |
| Text Diff | Compare two texts side-by-side |
| Lorem Ipsum Generator | Generate placeholder text |
| Word Counter | Count words, characters, reading time |

### Utility
| Tool | Description |
|------|-------------|
| QR Code | Generate and read QR codes |
| Color Picker | Pick colors, get HEX/RGB/HSL values |
| Password Generator | Generate strong passwords |
| UUID Generator | Generate RFC 4122 v4 UUIDs |

### Design
| Tool | Description |
|------|-------------|
| Contrast Checker | WCAG AA/AAA color contrast checker |

## Getting Started

```bash
# Clone the repository
git clone https://github.com/<your-username>/toolsinbrowser.git
cd toolsinbrowser

# Install dependencies
npm install

# Start development server
npm run dev
```

Open `http://localhost:5173` in your browser.

## Build

```bash
# Production build
npm run build

# Preview production build locally
npm run preview
```

The build output goes to the `dist/` directory. You can deploy it to any static hosting (Netlify, Vercel, GitHub Pages, etc.).

## Tech Stack

- **Vanilla JavaScript** — no frameworks, no virtual DOM
- **Vite** — fast dev server + optimized production builds
- **CSS Custom Properties** — design system with dark mode
- **Web APIs** — Web Crypto, Canvas, File, WebAssembly
- **FFmpeg WASM** — video/audio processing in the browser
- **pdf-lib** — PDF manipulation
- **TensorFlow.js / ONNX Runtime** — AI features (background removal, upscaling)

## Project Structure

```
src/
├── main.js              # Entry point, theme, router setup
├── router.js            # Hash-based SPA router
├── registry.js          # Tool metadata + lazy-load registry
├── pages/
│   ├── home.js          # Home page with search and filters
│   └── tool-page.js     # Dynamic tool loader
├── tools/               # 44 self-contained tool modules
│   ├── image-crop/
│   ├── json-formatter/
│   └── ...
├── utils/               # Shared utilities
│   ├── clipboard.js
│   ├── color.js
│   ├── drop-zone.js
│   ├── ffmpeg.js
│   ├── format.js
│   └── html.js
└── styles/
    ├── index.css        # Global design system
    └── home.css         # Home page styles
```

## Adding a New Tool

1. Create a folder under `src/tools/your-tool/` with `index.js` and `style.css`
2. Export a default object:

```javascript
import './style.css';

export default {
    id: 'your-tool',
    name: 'Your Tool',
    description: 'What it does',
    icon: '🔧',
    category: 'Developer',

    render(container) {
        container.innerHTML = `<div>Your UI here</div>`;
        // Set up event listeners
    },

    cleanup() {
        // Clean up resources (intervals, object URLs, etc.)
    },
};
```

3. Register it in `src/registry.js`:

```javascript
{ id: 'your-tool', name: 'Your Tool', description: '...', icon: '🔧', category: 'Developer', load: () => import('./tools/your-tool/index.js') },
```

That's it. The home page and routing handle the rest automatically.

## License

MIT
