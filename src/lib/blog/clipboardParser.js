// Rich Clipboard & HTML Parser for RISE Editorial Canvas
// Converts Google Docs, Word, Notion, Canva, and web clipboard HTML into canonical RISE blocks

import { createEmptyBlock } from './normalize.js';

// Pre-process HTML to turn inline styles on spans into semantic HTML tags
function convertStyledSpans(html) {
  if (!html || typeof html !== 'string') return '';

  let res = html;

  // Convert spans with font-weight: bold / 700 / 800 / 900
  res = res.replace(
    /<span\s+[^>]*style=["'][^"']*font-weight:\s*(?:700|800|900|bold)[^"']*["'][^>]*>(.*?)<\/span>/gis,
    '<strong>$1</strong>'
  );

  // Convert spans with font-style: italic
  res = res.replace(
    /<span\s+[^>]*style=["'][^"']*font-style:\s*italic[^"']*["'][^>]*>(.*?)<\/span>/gis,
    '<em>$1</em>'
  );

  // Convert spans with text-decoration: underline
  res = res.replace(
    /<span\s+[^>]*style=["'][^"']*text-decoration:[^"']*underline[^"']*["'][^>]*>(.*?)<\/span>/gis,
    '<u>$1</u>'
  );

  // Convert spans with font-family monospace / consolas
  res = res.replace(
    /<span\s+[^>]*style=["'][^"']*(?:font-family:\s*(?:monospace|consolas|courier)|background-color:\s*rgba?\([^)]+\))[^"']*["'][^>]*>(.*?)<\/span>/gis,
    '<code>$1</code>'
  );

  return res;
}

// Clean inline HTML to keep only safe semantic tags: strong, em, u, a, code
export function sanitizeInlineHtml(html) {
  if (!html) return '';

  // 1. Convert styled spans first
  let cleaned = convertStyledSpans(html);

  // 2. Convert standard tags
  cleaned = cleaned
    .replace(/<b(\s+[^>]*)?>/gi, '<strong>')
    .replace(/<\/b>/gi, '</strong>')
    .replace(/<i(\s+[^>]*)?>/gi, '<em>')
    .replace(/<\/i>/gi, '</em>')
    // Clean anchor tags: preserve only href
    .replace(/<a\s+[^>]*href=["']([^"']+)["'][^>]*>(.*?)<\/a>/gi, '<a href="$1" target="_blank" rel="noopener noreferrer">$2</a>')
    // Remove unwanted tags like span, font, mark, small, big, abbr, time, label, div inside inline content
    .replace(/<\/?(?:span|font|mark|small|big|abbr|time|label)[^>]*>/gi, '')
    // Strip all inline style attributes, class names, IDs, data attributes from the allowed tags
    .replace(/\s+(?:style|class|id|data-[a-z0-9_-]+|dir|align|valign|color|face|size)=["'][^"']*["']/gi, '')
    // Remove empty tags
    .replace(/<(strong|em|u|code)>\s*<\/\1>/gi, '')
    .trim();

  return cleaned;
}

// Check if an element or its styles represent a heading
function detectHeadingLevel(el) {
  if (!el || el.nodeType !== Node.ELEMENT_NODE) return 0;

  const tag = el.tagName.toLowerCase();
  if (tag === 'h1') return 1;
  if (tag === 'h2') return 2;
  if (tag === 'h3') return 3;
  if (tag === 'h4' || tag === 'h5' || tag === 'h6') return 3;

  // ARIA role
  const role = el.getAttribute('role');
  if (role === 'heading') {
    const level = parseInt(el.getAttribute('aria-level') || '2', 10);
    return Math.min(3, Math.max(1, level));
  }

  // Google Docs / Word inline font size styling
  const style = el.getAttribute('style') || '';
  if (/font-size:\s*(?:2[4-9]|[3-9]\d)pt/i.test(style) || /font-size:\s*(?:3[2-9]|[4-9]\d)px/i.test(style)) {
    return 1;
  }
  if (/font-size:\s*(?:1[8-9]|2[0-3])pt/i.test(style) || /font-size:\s*(?:2[4-9]|3[0-1])px/i.test(style)) {
    return 2;
  }

  // Check first child span for font size
  const firstSpan = el.querySelector('span');
  if (firstSpan) {
    const spanStyle = firstSpan.getAttribute('style') || '';
    if (/font-size:\s*(?:2[4-9]|[3-9]\d)pt/i.test(spanStyle) || /font-size:\s*(?:3[2-9]|[4-9]\d)px/i.test(spanStyle)) {
      return 1;
    }
    if (/font-size:\s*(?:1[8-9]|2[0-3])pt/i.test(spanStyle) || /font-size:\s*(?:2[4-9]|3[0-1])px/i.test(spanStyle)) {
      return 2;
    }
  }

  // Detect short uppercase lines as headings (e.g. "THE FUTURE OF INNOVATION")
  const text = (el.textContent || '').trim();
  if (
    text.length >= 3 &&
    text.length < 70 &&
    text === text.toUpperCase() &&
    /^[A-Z0-9\s:—–-]+$/.test(text) &&
    !/[.?!]/.test(text)
  ) {
    return 2;
  }

  return 0;
}

// Check if element is a quote or blockquote
function isQuoteElement(el) {
  if (!el || el.nodeType !== Node.ELEMENT_NODE) return false;
  const tag = el.tagName.toLowerCase();
  if (tag === 'blockquote') return true;
  const className = (el.className || '').toLowerCase();
  return className.includes('quote') || className.includes('callout');
}

// Convert rich HTML clipboard content into canonical RISE blocks
export function parseHtmlToBlocks(html) {
  if (!html || typeof html !== 'string') return [];

  if (typeof DOMParser === 'undefined') {
    return parsePlainTextToBlocks(html.replace(/<[^>]+>/g, ' '));
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const blocks = [];

  // Flatten nested Google Docs / Word wrappers (e.g. <b style="font-weight:normal"> or <div id="docs-internal">)
  const extractSemanticNodes = (root) => {
    const nodes = [];

    const walker = (node) => {
      if (node.nodeType !== Node.ELEMENT_NODE) return;

      const tag = node.tagName.toLowerCase();

      // Top-level block elements
      if (
        tag === 'p' ||
        tag === 'h1' ||
        tag === 'h2' ||
        tag === 'h3' ||
        tag === 'h4' ||
        tag === 'h5' ||
        tag === 'h6' ||
        tag === 'blockquote' ||
        tag === 'pre' ||
        tag === 'ul' ||
        tag === 'ol' ||
        tag === 'hr' ||
        tag === 'figure' ||
        tag === 'img' ||
        tag === 'table'
      ) {
        nodes.push(node);
        return;
      }

      // If it's a wrapper tag (div, section, article, b, span, body), check if it contains block children
      if (['div', 'section', 'article', 'main', 'b', 'span', 'body'].includes(tag)) {
        const hasBlockChildren = Array.from(node.children).some((c) =>
          ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'ul', 'ol', 'pre', 'div', 'figure', 'hr'].includes(
            c.tagName.toLowerCase()
          )
        );

        if (hasBlockChildren) {
          Array.from(node.children).forEach(walker);
        } else {
          // Wrapper contains plain text/inline elements -> treat as a paragraph
          const text = node.textContent?.trim();
          if (text) nodes.push(node);
        }
        return;
      }

      // Otherwise continue traversing
      Array.from(node.children).forEach(walker);
    };

    Array.from(root.children).forEach(walker);
    return nodes;
  };

  const semanticNodes = extractSemanticNodes(doc.body);

  for (const node of semanticNodes) {
    const tag = node.tagName.toLowerCase();
    const headingLevel = detectHeadingLevel(node);

    // Headings
    if (headingLevel > 0) {
      const content = sanitizeInlineHtml(node.innerHTML);
      if (content) {
        blocks.push(createEmptyBlock('heading', { level: headingLevel, content }));
      }
      continue;
    }

    // Quotes
    if (isQuoteElement(node)) {
      const content = sanitizeInlineHtml(node.innerHTML);
      if (content) {
        blocks.push(createEmptyBlock('quote', { content }));
      }
      continue;
    }

    // Lists (ul / ol)
    if (tag === 'ul') {
      const items = Array.from(node.querySelectorAll('li'))
        .map((li) => {
          // If li contains <p>, unwrap it
          const innerP = li.querySelector('p');
          const source = innerP ? innerP.innerHTML : li.innerHTML;
          return sanitizeInlineHtml(source);
        })
        .filter(Boolean);
      if (items.length > 0) {
        blocks.push(createEmptyBlock('bullet_list', { items }));
      }
      continue;
    }

    if (tag === 'ol') {
      const items = Array.from(node.querySelectorAll('li'))
        .map((li) => {
          const innerP = li.querySelector('p');
          const source = innerP ? innerP.innerHTML : li.innerHTML;
          return sanitizeInlineHtml(source);
        })
        .filter(Boolean);
      if (items.length > 0) {
        blocks.push(createEmptyBlock('numbered_list', { items }));
      }
      continue;
    }

    // Pre / Code
    if (tag === 'pre') {
      const codeEl = node.querySelector('code');
      const code = codeEl ? codeEl.textContent : node.textContent;
      if (code?.trim()) {
        blocks.push(createEmptyBlock('code', { code: code.trim(), language: 'javascript' }));
      }
      continue;
    }

    // Divider
    if (tag === 'hr') {
      blocks.push(createEmptyBlock('divider'));
      continue;
    }

    // Image
    if (tag === 'img' || tag === 'figure') {
      const img = tag === 'img' ? node : node.querySelector('img');
      const caption = node.querySelector('figcaption')?.textContent || '';
      if (img?.src && !img.src.startsWith('data:')) {
        blocks.push(
          createEmptyBlock('image', {
            url: img.src,
            alt: img.alt || '',
            caption,
          })
        );
      }
      continue;
    }

    // Default: Paragraph
    const cleanContent = sanitizeInlineHtml(node.innerHTML);
    if (cleanContent) {
      // Check if text looks like a markdown heading e.g. "## Heading"
      const plainText = node.textContent?.trim() || '';
      if (plainText.startsWith('# ')) {
        blocks.push(createEmptyBlock('heading', { level: 1, content: cleanContent.replace(/^#\s*/, '') }));
      } else if (plainText.startsWith('## ')) {
        blocks.push(createEmptyBlock('heading', { level: 2, content: cleanContent.replace(/^##\s*/, '') }));
      } else if (plainText.startsWith('### ')) {
        blocks.push(createEmptyBlock('heading', { level: 3, content: cleanContent.replace(/^###\s*/, '') }));
      } else if (plainText.startsWith('> ')) {
        blocks.push(createEmptyBlock('quote', { content: cleanContent.replace(/^>\s*/, '') }));
      } else {
        blocks.push(createEmptyBlock('paragraph', { content: cleanContent }));
      }
    }
  }

  return blocks.length > 0 ? blocks : [createEmptyBlock('paragraph')];
}

// Convert plain text into canonical RISE blocks
export function parsePlainTextToBlocks(text) {
  if (!text || typeof text !== 'string') return [createEmptyBlock('paragraph')];

  const paragraphs = text
    .split(/\r?\n\r?\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (paragraphs.length === 0) return [createEmptyBlock('paragraph')];

  const blocks = [];

  for (const para of paragraphs) {
    // Markdown Heading 1
    if (para.startsWith('# ')) {
      blocks.push(createEmptyBlock('heading', { level: 1, content: para.replace(/^#\s*/, '') }));
      continue;
    }
    // Markdown Heading 2
    if (para.startsWith('## ')) {
      blocks.push(createEmptyBlock('heading', { level: 2, content: para.replace(/^##\s*/, '') }));
      continue;
    }
    // Markdown Heading 3
    if (para.startsWith('### ')) {
      blocks.push(createEmptyBlock('heading', { level: 3, content: para.replace(/^###\s*/, '') }));
      continue;
    }
    // Quote
    if (para.startsWith('> ')) {
      blocks.push(createEmptyBlock('quote', { content: para.replace(/^>\s*/, '') }));
      continue;
    }
    // Divider
    if (para === '---' || para === '***' || para === '___') {
      blocks.push(createEmptyBlock('divider'));
      continue;
    }
    // Bullet list (lines starting with - or * or •)
    const lines = para.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const isBulletList = lines.length > 1 && lines.every((l) => /^[-*•]\s+/.test(l));
    if (isBulletList) {
      const items = lines.map((l) => l.replace(/^[-*•]\s+/, ''));
      blocks.push(createEmptyBlock('bullet_list', { items }));
      continue;
    }
    // Numbered list (lines starting with 1., 2., etc.)
    const isNumberedList = lines.length > 1 && lines.every((l) => /^\d+\.\s+/.test(l));
    if (isNumberedList) {
      const items = lines.map((l) => l.replace(/^\d+\.\s+/, ''));
      blocks.push(createEmptyBlock('numbered_list', { items }));
      continue;
    }

    // Check if short uppercase title (< 70 chars, no periods at end)
    if (
      para.length >= 3 &&
      para.length < 70 &&
      para === para.toUpperCase() &&
      /^[A-Z0-9\s:—–-]+$/.test(para) &&
      !/[.?!]/.test(para)
    ) {
      blocks.push(createEmptyBlock('heading', { level: 2, content: para }));
      continue;
    }

    // Standard paragraph (single line breaks become <br />)
    const formattedContent = lines.join('<br />');
    blocks.push(createEmptyBlock('paragraph', { content: formattedContent }));
  }

  return blocks.length > 0 ? blocks : [createEmptyBlock('paragraph')];
}

// Master clipboard processor: reads HTML first, falls back to plain text
export function processClipboardData(clipboardData) {
  if (!clipboardData) return [];

  const html = clipboardData.getData('text/html');
  const text = clipboardData.getData('text/plain');

  if (html && html.trim()) {
    const blocks = parseHtmlToBlocks(html);
    if (blocks.length > 0) return blocks;
  }

  if (text && text.trim()) {
    return parsePlainTextToBlocks(text);
  }

  return [];
}
