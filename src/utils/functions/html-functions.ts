const HTML_ENTITIES: Record<string, string> = {
   '&': '&amp;',
   '<': '&lt;',
   '>': '&gt;',
   '"': '&quot;',
   "'": '&#39;'
};

/**
 * Escapes a value so it can be interpolated into an HTML template.
 *
 * Booking messages and comments come from the public form, so they must never
 * reach `innerHTML` or `document.write` unescaped.
 *
 * @param {unknown} value text to escape
 * @returns {string}
 */
export const escapeHtml = (value: unknown): string =>
   String(value ?? '').replace(/[&<>"']/g, (char) => HTML_ENTITIES[char]);
