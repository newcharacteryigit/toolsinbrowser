import { copyToClipboard } from '../../utils/clipboard.js';
import './style.css';

const WORDS = ['lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit', 'sed', 'do', 'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore', 'magna', 'aliqua', 'enim', 'ad', 'minim', 'veniam', 'quis', 'nostrud', 'exercitation', 'ullamco', 'laboris', 'nisi', 'aliquip', 'ex', 'ea', 'commodo', 'consequat', 'duis', 'aute', 'irure', 'in', 'reprehenderit', 'voluptate', 'velit', 'esse', 'cillum', 'fugiat', 'nulla', 'pariatur', 'excepteur', 'sint', 'occaecat', 'cupidatat', 'non', 'proident', 'sunt', 'culpa', 'qui', 'officia', 'deserunt', 'mollit', 'anim', 'id', 'est', 'laborum', 'cras', 'justo', 'odio', 'dapibus', 'facilisis', 'sociis', 'natoque', 'penatibus', 'magnis', 'dis', 'parturient', 'montes', 'nascetur', 'ridiculus', 'mus', 'donec', 'quam', 'felis', 'ultricies', 'nec', 'pellentesque', 'pretium', 'maecenas', 'faucibus', 'blandit', 'praesent', 'egestas', 'accumsan', 'augue', 'vivamus', 'elementum', 'semper', 'arcu', 'vitae', 'sapien', 'condimentum', 'rhoncus'];

function generateWords(count) { const r = []; for (let i = 0; i < count; i++) r.push(WORDS[Math.floor(Math.random() * WORDS.length)]); return r; }
function generateSentence(min = 5, max = 15) { const w = generateWords(min + Math.floor(Math.random() * (max - min + 1))); w[0] = w[0].charAt(0).toUpperCase() + w[0].slice(1); return w.join(' ') + '.'; }
function generateParagraph(n = 4) { const r = []; for (let i = 0; i < n; i++) r.push(generateSentence()); return r.join(' '); }

export default {
    id: 'lorem-ipsum',
    name: 'Lorem Ipsum Generator',
    description: 'Generate placeholder text — paragraphs, sentences, or words',
    icon: '📜',
    category: 'Text',

    render(container) {
        container.innerHTML = `
      <div class="controls-row">
        <div class="control-group"><label class="label">Type</label><select class="select" id="li-type"><option value="paragraphs">Paragraphs</option><option value="sentences">Sentences</option><option value="words">Words</option></select></div>
        <div class="control-group"><label class="label">Count</label><input class="input" type="number" id="li-count" value="3" min="1" max="100" style="width:80px;" /></div>
        <div class="control-group"><label class="label" style="visibility:hidden;">Gen</label><button class="btn btn-primary" id="li-generate">Generate</button></div>
      </div>
      <div class="li-output-wrap"><textarea class="input li-output" id="li-output" rows="12" readonly></textarea></div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:var(--space-sm);">
        <span class="li-stats" id="li-stats" style="font-size:var(--font-sm);color:var(--text-tertiary);"></span>
        <button class="btn btn-secondary btn-sm" id="li-copy">📋 Copy</button>
      </div>
    `;

        function generate() {
            const type = document.getElementById('li-type').value; const count = parseInt(document.getElementById('li-count').value) || 3; let text = '';
            if (type === 'paragraphs') { const p = []; for (let i = 0; i < count; i++) p.push(generateParagraph(3 + Math.floor(Math.random() * 4))); text = p.join('\n\n'); }
            else if (type === 'sentences') { const s = []; for (let i = 0; i < count; i++) s.push(generateSentence()); text = s.join(' '); }
            else text = generateWords(count).join(' ');
            document.getElementById('li-output').value = text;
            const wc = text.split(/\s+/).filter(w => w).length;
            document.getElementById('li-stats').textContent = `${wc} words · ${text.length} characters`;
        }

        document.getElementById('li-generate').addEventListener('click', generate);
        document.getElementById('li-copy').addEventListener('click', (e) => { copyToClipboard(document.getElementById('li-output').value, e.target); });
        generate();
    },
    cleanup() { },
};
