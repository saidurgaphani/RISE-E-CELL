import React from 'react';

// Extract YouTube ID safely
function getYouTubeEmbedUrl(url) {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11
    ? `https://www.youtube-nocookie.com/embed/${match[2]}`
    : null;
}

// Extract Vimeo ID safely
function getVimeoEmbedUrl(url) {
  if (!url) return null;
  const match = url.match(/vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/(?:[^/]*)\/videos\/|album\/(?:\d+)\/video\/|video\/|)(\d+)/);
  return match && match[1] ? `https://player.vimeo.com/video/${match[1]}` : null;
}

// Single Block Renderer
function RenderBlock({ block }) {
  if (!block) return null;

  switch (block.type) {
    case 'heading': {
      const level = block.level || 2;
      const content = block.content || '';
      if (level === 1) {
        return (
          <h1
            className="text-3xl sm:text-4xl md:text-[52px] font-bold text-[#EEE9DC] tracking-tight mt-14 mb-6 leading-[1.15]"
            dangerouslySetInnerHTML={{ __html: content }}
          />
        );
      }
      if (level === 3) {
        return (
          <h3
            className="text-xl sm:text-2xl md:text-[28px] font-semibold text-[#EEE9DC] tracking-normal mt-10 mb-4 leading-snug"
            dangerouslySetInnerHTML={{ __html: content }}
          />
        );
      }
      return (
        <h2
          className="text-2xl sm:text-3xl md:text-[38px] font-semibold text-[#EEE9DC] tracking-tight mt-12 mb-5 leading-snug"
          dangerouslySetInnerHTML={{ __html: content }}
        />
      );
    }

    case 'paragraph': {
      const content = block.content || '';
      if (!content.trim()) {
        return <div className="h-4" />;
      }
      return (
        <p
          className="text-[18px] sm:text-[19px] md:text-[20px] text-[#EEE9DC] leading-[1.8] mb-6 font-normal selection:bg-[#C8A15A]/20"
          dangerouslySetInnerHTML={{ __html: content }}
        />
      );
    }

    case 'quote': {
      return (
        <figure className="my-10 pl-6 sm:pl-8 border-l-2 border-[#C8A15A] relative">
          <blockquote
            className="text-xl sm:text-2xl font-serif italic text-[#EEE9DC] leading-relaxed mb-3"
            dangerouslySetInnerHTML={{ __html: block.content || '' }}
          />
          {block.citation && (
            <figcaption className="text-xs font-mono uppercase tracking-widest text-[#AAA394]">
              — {block.citation}
            </figcaption>
          )}
        </figure>
      );
    }

    case 'image': {
      if (!block.url) return null;
      const align = block.alignment || 'center';
      const containerClass =
        align === 'full'
          ? 'w-full my-12 -mx-4 sm:-mx-8 md:-mx-16'
          : align === 'wide'
          ? 'w-full my-10 max-w-4xl mx-auto'
          : 'w-full my-8';

      return (
        <figure className={containerClass}>
          <div className="overflow-hidden rounded-md border border-white/[0.08] bg-[#101010]">
            <img
              src={block.url}
              alt={block.alt || block.caption || 'Article illustration'}
              loading="lazy"
              className="w-full h-auto object-cover max-h-[700px]"
            />
          </div>
          {block.caption && (
            <figcaption className="text-center text-xs text-[#AAA394] font-mono tracking-wider mt-3 italic">
              {block.caption}
            </figcaption>
          )}
        </figure>
      );
    }

    case 'video': {
      if (!block.url) return null;
      const ytUrl = getYouTubeEmbedUrl(block.url);
      const vimeoUrl = getVimeoEmbedUrl(block.url);
      const embedSrc = ytUrl || vimeoUrl;

      if (!embedSrc) {
        return (
          <div className="my-8 p-4 rounded-md border border-white/[0.08] bg-[#101010] flex items-center justify-between">
            <span className="text-xs font-mono text-[#AAA394] truncate">{block.url}</span>
            <a
              href={block.url}
              target="_blank"
              rel="noreferrer"
              className="text-xs font-mono text-[#C8A15A] hover:underline flex-shrink-0 ml-4"
            >
              Watch Video ↗
            </a>
          </div>
        );
      }

      return (
        <div className="my-10 aspect-video w-full rounded-md overflow-hidden border border-white/[0.08] bg-black">
          <iframe
            src={embedSrc}
            title="Video embed"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full border-0"
          />
        </div>
      );
    }

    case 'embed': {
      if (!block.url) return null;
      return (
        <div className="my-8 p-5 rounded-md border border-white/[0.08] bg-[#101010] flex items-center justify-between gap-4">
          <div className="min-w-0">
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#C8A15A] block mb-1">
              External Resource
            </span>
            <p className="text-sm text-[#EEE9DC] truncate font-mono">{block.url}</p>
          </div>
          <a
            href={block.url}
            target="_blank"
            rel="noreferrer"
            className="px-3 py-1.5 rounded border border-[#C8A15A]/40 text-xs font-mono uppercase text-[#C8A15A] hover:bg-[#C8A15A] hover:text-[#080808] transition-colors flex-shrink-0"
          >
            Open Link ↗
          </a>
        </div>
      );
    }

    case 'code': {
      return (
        <div className="my-8 rounded-md overflow-hidden border border-white/[0.08] bg-[#0C0C0C]">
          <div className="px-4 py-2 bg-[#141414] border-b border-white/[0.06] flex items-center justify-between text-xs font-mono text-[#AAA394]">
            <span className="uppercase tracking-widest text-[10px] text-[#C8A15A]">
              {block.language || 'code'}
            </span>
          </div>
          <pre className="p-4 overflow-x-auto text-[13px] font-mono leading-relaxed text-[#EEE9DC] selection:bg-[#C8A15A]/20">
            <code>{block.code || ''}</code>
          </pre>
        </div>
      );
    }

    case 'divider': {
      return (
        <div className="my-12 flex items-center justify-center gap-2">
          <span className="h-px flex-1 bg-white/[0.08]" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#C8A15A]/60" />
          <span className="h-px flex-1 bg-white/[0.08]" />
        </div>
      );
    }

    case 'callout': {
      const type = block.calloutType || 'info';
      const borderClass =
        type === 'warning'
          ? 'border-amber-600/40 bg-amber-950/20'
          : type === 'tip'
          ? 'border-emerald-600/40 bg-emerald-950/20'
          : 'border-[#C8A15A]/40 bg-[#141414]';

      return (
        <aside className={`my-8 p-5 sm:p-6 rounded-md border-l-2 border ${borderClass}`}>
          {block.title && (
            <h4 className="text-sm font-semibold text-[#EEE9DC] tracking-wide mb-2 uppercase font-mono">
              {block.title}
            </h4>
          )}
          <div
            className="text-[15px] sm:text-[16px] text-[#C8BFAE] leading-relaxed"
            dangerouslySetInnerHTML={{ __html: block.content || '' }}
          />
        </aside>
      );
    }

    case 'bullet_list': {
      const items = Array.isArray(block.items) ? block.items : [];
      return (
        <ul className="my-6 space-y-2.5 pl-2">
          {items.map((item, idx) => (
            <li key={idx} className="flex items-start gap-3 text-[17px] text-[#C8BFAE] leading-relaxed">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C8A15A] mt-2.5 flex-shrink-0" />
              <span className="flex-1" dangerouslySetInnerHTML={{ __html: item }} />
            </li>
          ))}
        </ul>
      );
    }

    case 'numbered_list': {
      const items = Array.isArray(block.items) ? block.items : [];
      return (
        <ol className="my-6 space-y-2.5 pl-2">
          {items.map((item, idx) => (
            <li key={idx} className="flex items-start gap-3 text-[17px] text-[#C8BFAE] leading-relaxed">
              <span className="font-mono text-xs text-[#C8A15A] mt-1 w-5 flex-shrink-0">
                {String(idx + 1).padStart(2, '0')}.
              </span>
              <span className="flex-1" dangerouslySetInnerHTML={{ __html: item }} />
            </li>
          ))}
        </ol>
      );
    }

    default:
      return null;
  }
}

// Canonical Article Renderer: used identically in Public Article and Studio Preview
export default function ArticleRenderer({ blocks = [], className = '' }) {
  if (!Array.isArray(blocks) || blocks.length === 0) {
    return (
      <div className="py-12 text-center text-sm font-mono text-[#AAA394]/60">
        No story content to display.
      </div>
    );
  }

  return (
    <div className={`article-content-flow ${className}`}>
      {blocks.map((block, index) => (
        <RenderBlock key={block.id || index} block={block} />
      ))}

      {/* Global typography polish for inline links and accents */}
      <style>{`
        .article-content-flow a {
          color: #C8A15A;
          text-decoration: underline;
          text-underline-offset: 3px;
          transition: color 0.15s ease;
        }
        .article-content-flow a:hover {
          color: #D8B068;
        }
        .article-content-flow strong {
          color: #EEE9DC;
          font-weight: 600;
        }
        .article-content-flow em {
          color: #AAA394;
          font-style: italic;
        }
        .article-content-flow code {
          background: rgba(200, 161, 90, 0.1);
          border: 1px solid rgba(200, 161, 90, 0.2);
          border-radius: 4px;
          padding: 0.15em 0.4em;
          font-size: 0.88em;
          color: #C8A15A;
          font-family: monospace;
        }
      `}</style>
    </div>
  );
}
