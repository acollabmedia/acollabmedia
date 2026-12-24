import 'server-only';
import { marked } from 'marked';
import sanitizeHtml from 'sanitize-html';

function slugifyHeading(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function stripTags(value) {
  return String(value || '')
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

export function renderMarkdown(markdown) {
  const raw = marked.parse(String(markdown || ''), { gfm: true, breaks: false });
  const html = typeof raw === 'string' ? raw : '';
  return sanitizeHtml(html, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', 'h1', 'h2']),
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      a: ['href', 'name', 'target', 'rel'],
      img: ['src', 'alt', 'title', 'width', 'height', 'loading'],
    },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
  });
}

export function buildArticle(markdown) {
  const cleanHtml = renderMarkdown(markdown);
  const toc = [];
  const used = new Set();
  let headingIndex = 0;

  const html = cleanHtml.replace(
    /<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi,
    (match, level, attrs, inner) => {
      const index = headingIndex;
      headingIndex += 1;
      const text = stripTags(inner);
      let id = slugifyHeading(text) || `section-${index + 1}`;
      if (used.has(id)) id = `${id}-${index + 1}`;
      used.add(id);
      toc.push({ id, text, level: `h${level}` });
      const cleanAttrs = String(attrs || '').replace(/\sid=(["']).*?\1/gi, '');
      return `<h${level}${cleanAttrs} id="${id}">${inner}</h${level}>`;
    }
  );

  return { html, toc };
}
