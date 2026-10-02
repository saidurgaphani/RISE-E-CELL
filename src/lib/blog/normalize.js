// Normalization layer for RISE Journal & Studio articles
// Single source of truth across Editor, Preview, and Public Reader

export const JOURNAL_CATEGORIES = [
  'INNOVATION',
  'ENTREPRENEURSHIP',
  'STARTUPS',
  'TECHNOLOGY',
  'CAMPUS',
  'EVENTS',
  'COMMUNITY',
];

export function generateBlockId() {
  return 'b_' + Math.random().toString(36).substring(2, 9) + Date.now().toString(36);
}

export function createEmptyBlock(type = 'paragraph', props = {}) {
  const id = generateBlockId();
  switch (type) {
    case 'heading':
      return { id, type: 'heading', level: props.level || 2, content: props.content || '' };
    case 'quote':
      return { id, type: 'quote', content: props.content || '', citation: props.citation || '' };
    case 'image':
      return {
        id,
        type: 'image',
        url: props.url || '',
        fileId: props.fileId || '',
        alt: props.alt || '',
        caption: props.caption || '',
        data: {
          alignment: props.alignment || props.data?.alignment || 'center',
        },
      };
    case 'video':
      return {
        id,
        type: 'video',
        url: props.url || '',
        provider: props.provider || 'youtube',
      };
    case 'embed':
      return {
        id,
        type: 'embed',
        url: props.url || '',
        provider: props.provider || 'generic',
      };
    case 'code':
      return {
        id,
        type: 'code',
        code: props.code || '',
        language: props.language || 'javascript',
      };
    case 'divider':
      return { id, type: 'divider' };
    case 'callout':
      return {
        id,
        type: 'callout',
        calloutType: props.calloutType || 'info', // 'info' | 'warning' | 'tip' | 'quote'
        title: props.title || '',
        content: props.content || '',
      };
    case 'bullet_list':
      return {
        id,
        type: 'bullet_list',
        items: Array.isArray(props.items) && props.items.length > 0 ? props.items : [''],
      };
    case 'numbered_list':
      return {
        id,
        type: 'numbered_list',
        items: Array.isArray(props.items) && props.items.length > 0 ? props.items : [''],
      };
    case 'paragraph':
    default:
      return { id, type: 'paragraph', content: props.content || '' };
  }
}

// Convert HTML (from legacy articles or paste) into structured blocks
export function htmlToBlocks(html) {
  if (!html || typeof html !== 'string') {
    return [createEmptyBlock('paragraph')];
  }

  if (typeof DOMParser !== 'undefined') {
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, 'text/html');
      const blocks = [];
      const childNodes = Array.from(doc.body.children);

      if (childNodes.length === 0) {
        const text = doc.body.textContent?.trim();
        if (text) {
          blocks.push(createEmptyBlock('paragraph', { content: text }));
        }
      }

      for (const node of childNodes) {
        const tag = node.tagName.toLowerCase();
        if (tag === 'h1') {
          blocks.push(createEmptyBlock('heading', { level: 1, content: node.innerHTML }));
        } else if (tag === 'h2') {
          blocks.push(createEmptyBlock('heading', { level: 2, content: node.innerHTML }));
        } else if (tag === 'h3' || tag === 'h4' || tag === 'h5' || tag === 'h6') {
          blocks.push(createEmptyBlock('heading', { level: 3, content: node.innerHTML }));
        } else if (tag === 'blockquote') {
          blocks.push(createEmptyBlock('quote', { content: node.innerHTML }));
        } else if (tag === 'pre') {
          const codeEl = node.querySelector('code');
          blocks.push(
            createEmptyBlock('code', {
              code: codeEl ? codeEl.textContent : node.textContent,
              language: 'javascript',
            })
          );
        } else if (tag === 'hr') {
          blocks.push(createEmptyBlock('divider'));
        } else if (tag === 'ul') {
          const items = Array.from(node.querySelectorAll('li')).map((li) => li.innerHTML);
          if (items.length > 0) blocks.push(createEmptyBlock('bullet_list', { items }));
        } else if (tag === 'ol') {
          const items = Array.from(node.querySelectorAll('li')).map((li) => li.innerHTML);
          if (items.length > 0) blocks.push(createEmptyBlock('numbered_list', { items }));
        } else if (tag === 'figure' || tag === 'img') {
          const img = tag === 'img' ? node : node.querySelector('img');
          const caption = node.querySelector('figcaption')?.textContent || '';
          if (img?.src) {
            blocks.push(
              createEmptyBlock('image', {
                url: img.src,
                alt: img.alt || '',
                caption: caption || img.alt || '',
              })
            );
          }
        } else {
          const content = node.innerHTML.trim();
          if (content) {
            blocks.push(createEmptyBlock('paragraph', { content }));
          }
        }
      }

      if (blocks.length === 0) {
        blocks.push(createEmptyBlock('paragraph'));
      }
      return blocks;
    } catch (e) {
      console.warn('htmlToBlocks parsing error:', e);
    }
  }

  const clean = html.replace(/<[^>]+>/g, ' ').trim();
  return [createEmptyBlock('paragraph', { content: clean })];
}

// Convert structured blocks to clean semantic HTML for legacy consumers / fallback
export function blocksToHtml(blocks) {
  if (!Array.isArray(blocks)) return '';

  return blocks
    .map((block) => {
      switch (block.type) {
        case 'heading': {
          const level = block.level || 2;
          return `<h${level}>${block.content || ''}</h${level}>`;
        }
        case 'quote':
          return `<blockquote>${block.content || ''}</blockquote>`;
        case 'image':
          return `<figure><img src="${block.url || ''}" alt="${escapeHtml(block.alt || '')}" />${
            block.caption ? `<figcaption>${escapeHtml(block.caption)}</figcaption>` : ''
          }</figure>`;
        case 'video':
          return `<div class="video-embed"><a href="${escapeHtml(block.url || '')}">Watch Video</a></div>`;
        case 'embed':
          return `<div class="embed"><a href="${escapeHtml(block.url || '')}">View Embed</a></div>`;
        case 'code':
          return `<pre><code class="language-${block.language || 'text'}">${escapeHtml(
            block.code || ''
          )}</code></pre>`;
        case 'divider':
          return `<hr />`;
        case 'callout':
          return `<div class="callout callout-${block.calloutType || 'info'}"><strong>${escapeHtml(
            block.title || ''
          )}</strong><p>${block.content || ''}</p></div>`;
        case 'bullet_list':
          return `<ul>${(block.items || []).map((item) => `<li>${item}</li>`).join('')}</ul>`;
        case 'numbered_list':
          return `<ol>${(block.items || []).map((item) => `<li>${item}</li>`).join('')}</ol>`;
        case 'paragraph':
        default:
          return `<p>${block.content || ''}</p>`;
      }
    })
    .join('\n');
}

function escapeHtml(text) {
  if (!text) return '';
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Calculate reading time accurately from blocks
export function calculateReadingTime(blocks, title = '', excerpt = '') {
  let wordCount = 0;
  if (title) wordCount += title.trim().split(/\s+/).filter(Boolean).length;
  if (excerpt) wordCount += excerpt.trim().split(/\s+/).filter(Boolean).length;

  if (Array.isArray(blocks)) {
    for (const b of blocks) {
      if (!b) continue;
      if (b.content && typeof b.content === 'string') {
        const text = b.content.replace(/<[^>]+>/g, ' ');
        wordCount += text.trim().split(/\s+/).filter(Boolean).length;
      }
      if (b.items && Array.isArray(b.items)) {
        for (const it of b.items) {
          const text = (it || '').replace(/<[^>]+>/g, ' ');
          wordCount += text.trim().split(/\s+/).filter(Boolean).length;
        }
      }
      if (b.code) {
        wordCount += b.code.trim().split(/\s+/).filter(Boolean).length;
      }
    }
  }

  const minutes = Math.max(1, Math.ceil(wordCount / 200));
  return `${minutes} MIN READ`;
}

// Canonical normalization for any article document
export function normalizeArticle(raw) {
  if (!raw) return null;

  let blocks = [];
  if (Array.isArray(raw.blocks) && raw.blocks.length > 0) {
    blocks = raw.blocks.map((b) => ({
      ...b,
      id: b.id || generateBlockId(),
      data: b.data || { alignment: b.alignment || 'center' },
    }));
  } else if (raw.content && typeof raw.content === 'string' && raw.content.trim()) {
    blocks = htmlToBlocks(raw.content);
  } else {
    blocks = [createEmptyBlock('paragraph')];
  }

  // Determine canonical status ('published' | 'draft' | 'hidden')
  let status = 'draft';
  if (raw.status) {
    status = raw.status;
  } else if (raw.published) {
    status = 'published';
  }

  // Canonical coverImage object normalization
  let coverImage = null;
  if (raw.coverImage) {
    if (typeof raw.coverImage === 'string') {
      coverImage = { url: raw.coverImage, fileId: '', alt: '' };
    } else if (typeof raw.coverImage === 'object') {
      coverImage = {
        url: raw.coverImage.url || '',
        fileId: raw.coverImage.fileId || '',
        alt: raw.coverImage.alt || '',
      };
    }
  }

  const category = (raw.category && JOURNAL_CATEGORIES.includes(raw.category.toUpperCase()))
    ? raw.category.toUpperCase()
    : 'INNOVATION';

  const readTime = raw.readTime || calculateReadingTime(blocks, raw.title, raw.excerpt);

  return {
    _id: raw._id ? String(raw._id) : '',
    title: raw.title || '',
    subtitle: raw.subtitle || raw.excerpt || '',
    excerpt: raw.excerpt || raw.subtitle || '',
    slug: raw.slug || '',
    category,
    coverImage,
    tags: Array.isArray(raw.tags) ? raw.tags : [],
    status,
    published: status === 'published',
    publishedAt: raw.publishedAt || null,
    createdAt: raw.createdAt || new Date().toISOString(),
    updatedAt: raw.updatedAt || new Date().toISOString(),
    readTime,
    views: typeof raw.views === 'number' ? raw.views : 0,
    blocks,
    content: raw.content || blocksToHtml(blocks),
    seo: raw.seo || { title: raw.title || '', description: raw.excerpt || '' },
  };
}
