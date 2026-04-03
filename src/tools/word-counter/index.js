import './style.css';

export default {
    id: 'word-counter',
    name: 'Word Counter',
    description: 'Count words, characters, sentences, paragraphs and estimate reading time',
    icon: '🔢',
    category: 'Text',

    render(container) {
        container.innerHTML = `
      <div class="wc-stats" id="wc-stats">
        <div class="wc-stat"><span class="wc-stat-val" id="wc-words">0</span><span class="wc-stat-label">Words</span></div>
        <div class="wc-stat"><span class="wc-stat-val" id="wc-chars">0</span><span class="wc-stat-label">Characters</span></div>
        <div class="wc-stat"><span class="wc-stat-val" id="wc-chars-ns">0</span><span class="wc-stat-label">Chars (no spaces)</span></div>
        <div class="wc-stat"><span class="wc-stat-val" id="wc-sentences">0</span><span class="wc-stat-label">Sentences</span></div>
        <div class="wc-stat"><span class="wc-stat-val" id="wc-paragraphs">0</span><span class="wc-stat-label">Paragraphs</span></div>
        <div class="wc-stat"><span class="wc-stat-val" id="wc-reading">0s</span><span class="wc-stat-label">Reading Time</span></div>
      </div>
      <textarea class="input wc-textarea" id="wc-input" placeholder="Paste or type your text here..." rows="14"></textarea>
      <div class="wc-bottom">
        <button class="btn btn-secondary btn-sm" id="wc-clear">Clear</button>
        <button class="btn btn-secondary btn-sm" id="wc-paste">📋 Paste</button>
      </div>
    `;

        const input = document.getElementById('wc-input');

        function update() {
            const text = input.value;
            const words = text.trim() ? text.trim().split(/\s+/).length : 0;
            const chars = text.length;
            const charsNoSpaces = text.replace(/\s/g, '').length;
            const sentences = text.trim() ? (text.match(/[.!?]+(\s|$)/g) || []).length || (text.trim() ? 1 : 0) : 0;
            const paragraphs = text.trim() ? text.split(/\n\s*\n/).filter(p => p.trim()).length : 0;
            const readingMins = words / 200;
            let readingStr;
            if (readingMins < 1) readingStr = `${Math.ceil(readingMins * 60)}s`;
            else readingStr = `${Math.floor(readingMins)}m ${Math.ceil((readingMins % 1) * 60)}s`;

            document.getElementById('wc-words').textContent = words;
            document.getElementById('wc-chars').textContent = chars;
            document.getElementById('wc-chars-ns').textContent = charsNoSpaces;
            document.getElementById('wc-sentences').textContent = sentences;
            document.getElementById('wc-paragraphs').textContent = paragraphs || (text.trim() ? 1 : 0);
            document.getElementById('wc-reading').textContent = readingStr;
        }

        input.addEventListener('input', update);
        document.getElementById('wc-clear').addEventListener('click', () => { input.value = ''; update(); });
        document.getElementById('wc-paste').addEventListener('click', async () => {
            input.value = await navigator.clipboard.readText();
            update();
        });
        update();
    },
    cleanup() { },
};
