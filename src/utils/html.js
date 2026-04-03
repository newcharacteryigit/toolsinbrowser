/**
 * Escape HTML special characters to prevent XSS.
 */
export function escapeHtml(str) {
    if (str === null || str === undefined) return '<span class="sq-null">NULL</span>';
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
