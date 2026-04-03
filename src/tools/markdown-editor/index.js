import { marked } from 'marked';
import './style.css';

// Sanitize HTML output — strip script tags, event handlers, and dangerous elements
function sanitizeHtml(html) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const dangerous = doc.querySelectorAll('script, iframe, object, embed, form, meta, link, base');
    dangerous.forEach(el => el.remove());
    // Remove all on* event handler attributes
    doc.querySelectorAll('*').forEach(el => {
        for (const attr of [...el.attributes]) {
            if (attr.name.startsWith('on') || attr.name === 'srcdoc' ||
                (attr.name === 'href' && attr.value.trim().toLowerCase().startsWith('javascript:'))) {
                el.removeAttribute(attr.name);
            }
        }
    });
    return doc.body.innerHTML;
}

const defaultText = `# Welcome to Markdown Editor

Write your **Markdown** here and see the live preview on the right.

## Features
- Real-time preview
- Full Markdown support
- Copy HTML output

### Code Block
\`\`\`javascript
console.log("Hello, World!");
\`\`\`

> This is a blockquote

| Column 1 | Column 2 |
|----------|----------|
| Cell 1   | Cell 2   |
`;

export default {
    id: 'markdown-editor',
    name: 'Markdown Editor',
    description: 'Write Markdown with live HTML preview and copy output',
    icon: '📝',
    category: 'Text',

    render(container) {
        container.innerHTML = `
      <div class="md-layout">
        <div class="md-pane">
          <div class="md-pane-header">
            <span>Markdown</span>
            <button class="btn btn-secondary btn-sm" id="md-clear">Clear</button>
          </div>
          <textarea class="md-editor" id="md-input" spellcheck="false">${defaultText}</textarea>
        </div>
        <div class="md-pane">
          <div class="md-pane-header">
            <span>Preview</span>
            <button class="btn btn-secondary btn-sm" id="md-copy-html">Copy HTML</button>
          </div>
          <div class="md-preview" id="md-preview"></div>
        </div>
      </div>
    `;

        const input = document.getElementById('md-input');
        const preview = document.getElementById('md-preview');

        function update() {
            preview.innerHTML = sanitizeHtml(marked.parse(input.value));
        }

        input.addEventListener('input', update);
        update(); // Initial render

        document.getElementById('md-clear').addEventListener('click', () => {
            input.value = '';
            update();
        });

        document.getElementById('md-copy-html').addEventListener('click', (e) => {
            const html = marked.parse(input.value);
            navigator.clipboard.writeText(html).then(() => {
                const btn = e.target;
                const orig = btn.textContent;
                btn.textContent = '✓ Copied!';
                setTimeout(() => { btn.textContent = orig; }, 1200);
            });
        });
    },

    cleanup() { },
};
