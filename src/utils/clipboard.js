/**
 * Copy text to clipboard and show feedback on a button.
 */
export function copyToClipboard(text, btn, label = '✓ Copied!') {
    navigator.clipboard.writeText(text).then(() => {
        const orig = btn.textContent;
        btn.textContent = label;
        setTimeout(() => { btn.textContent = orig; }, 1200);
    });
}
