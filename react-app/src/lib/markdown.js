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

function cleanFaqText(value) {
  return stripTags(
    String(value || '')
      .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/[*_`~]/g, '')
  )
    .replace(/\s+/g, ' ')
    .trim();
}

export function extractFaqItems(markdown) {
  const lines = String(markdown || '').split(/\r?\n/);
  const items = [];
  let inFaq = false;
  let current = null;

  const finish = () => {
    if (!current) return;
    const answer = cleanFaqText(current.answerLines.join(' '));
    if (current.question && answer) {
      items.push({ question: current.question, answer });
    }
    current = null;
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    const h2 = line.match(/^##\s+(.+?)\s*#*$/);
    if (h2) {
      const heading = cleanFaqText(h2[1]);
      if (/faq|frequently asked questions/i.test(heading)) {
        inFaq = true;
        current = null;
        continue;
      }
      if (inFaq) break;
    }

    if (!inFaq) continue;

    const h3 = line.match(/^###\s+(.+?)\s*#*$/);
    if (h3) {
      finish();
      current = { question: cleanFaqText(h3[1]), answerLines: [] };
      continue;
    }

    if (line.startsWith('#')) break;
    if (current && line) current.answerLines.push(line);
  }

  finish();
  return items;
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
