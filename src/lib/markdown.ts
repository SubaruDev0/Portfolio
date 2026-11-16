import { marked } from 'marked';
import sanitizeHtml from 'sanitize-html';

const sanitizeOptions: sanitizeHtml.IOptions = {
  allowedTags: [
    'p', 'br', 'hr', 'blockquote', 'pre', 'code', 'em', 'strong', 'del',
    'ul', 'ol', 'li', 'a', 'img', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  ],
  allowedAttributes: {
    a: ['href', 'title'],
    img: ['src', 'alt', 'title', 'loading', 'decoding'],
    code: ['class'],
  },
  allowedSchemes: ['http', 'https', 'mailto'],
  allowedSchemesByTag: { img: ['http', 'https'] },
  transformTags: {
    img: sanitizeHtml.simpleTransform('img', { loading: 'lazy', decoding: 'async' }),
  },
};

/**
 * Renders admin-authored markdown (CommonMark, like the previous client-side
 * renderer) to sanitized HTML on the server. Raw HTML tags, scripts, event
 * handlers and non-http(s)/mailto URLs are stripped.
 */
export function renderMarkdown(markdown: string): string {
  if (!markdown) return '';
  const html = marked.parse(markdown, { async: false, gfm: false }) as string;
  return sanitizeHtml(html, sanitizeOptions);
}
