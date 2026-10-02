import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { getPost, recordPostView, formatDate } from '../../lib/blog/api';
import { normalizeArticle } from '../../lib/blog/normalize';
import ArticleRenderer from '../../components/blog/ArticleRenderer';
import RISECinematicFooter from '../../components/RISECinematicFooter';

function ReadingProgress() {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const update = () => {
      const el = document.documentElement;
      const scrollTop = el.scrollTop || document.body.scrollTop;
      const scrollHeight = el.scrollHeight - el.clientHeight;
      setProgress(scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0);
    };
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  return (
    <div className="fixed top-0 left-0 right-0 z-[200] h-[2px] bg-white/5">
      <motion.div
        className="h-full bg-[#c8a15a]"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

export default function ArticlePage() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    getPost(slug)
      .then((data) => setPost(normalizeArticle(data.post)))
      .catch(() => setError('Article not found'))
      .finally(() => setLoading(false));
  }, [slug]);

  // Deduplicated View Counting (1 view per visitor per 24 hours, after 2.5s engagement)
  useEffect(() => {
    if (!post || !post._id) return;

    // Exclude Studio administrators and preview sessions
    if (sessionStorage.getItem('rise_studio_pass')) return;

    const storageKey = `rise_journal_view_${post._id}`;
    const lastViewed = localStorage.getItem(storageKey);
    const now = Date.now();
    const TWENTY_FOUR_HOURS = 24 * 60 * 60 * 1000;

    if (lastViewed && now - Number(lastViewed) < TWENTY_FOUR_HOURS) {
      return;
    }

    // Require 2.5s of reading time to filter out accidental clicks/bounces
    const timer = setTimeout(async () => {
      try {
        const res = await recordPostView(post._id);
        if (res) {
          localStorage.setItem(storageKey, now.toString());
          if (res.counted && typeof res.views === 'number') {
            setPost((prev) => (prev ? { ...prev, views: res.views } : prev));
          }
        }
      } catch (err) {
        console.warn('View tracking:', err);
      }
    }, 2500);

    return () => clearTimeout(timer);
  }, [post?._id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080808] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 rounded-full border-2 border-[#c8a15a]/30 border-t-[#c8a15a] animate-spin" />
          <p className="text-xs tracking-widest text-[#5a5040] uppercase">Loading article</p>
        </div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="min-h-screen bg-[#080808] flex flex-col items-center justify-center gap-6">
        <p className="text-[#7a7060]">Article not found.</p>
        <Link to="/journal" className="text-xs font-bold tracking-widest uppercase text-[#c8a15a] border border-[#c8a15a]/30 px-5 py-2.5 rounded-full hover:bg-[#c8a15a] hover:text-[#080808] transition-all">
          Back to Journal
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080808] text-[#eee9dc]">
      <ReadingProgress />

      {/* Back link */}
      <div className="fixed top-24 left-6 z-50 hidden md:block">
        <Link
          to="/journal"
          className="inline-flex items-center gap-2 text-[11px] font-medium tracking-widest uppercase text-[#6b6357] hover:text-[#c8a15a] transition-colors group"
        >
          <svg className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Journal
        </Link>
      </div>

      {/* Cover Image */}
      {(() => {
        const coverUrl = typeof post.coverImage === 'string' ? post.coverImage : post.coverImage?.url;
        if (!coverUrl) return null;
        return (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="relative w-full h-[45vh] md:h-[55vh] overflow-hidden"
          >
            <img
              src={coverUrl}
              alt={post.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/40 to-transparent" />
          </motion.div>
        );
      })()}

      {/* Article content */}
      <div className={`max-w-2xl mx-auto px-6 ${post.coverImage ? '-mt-20 relative' : 'pt-36'}`}>
        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mb-12"
        >
          {/* Mobile back */}
          <Link to="/journal" className="inline-flex items-center gap-1.5 text-[10px] font-medium tracking-widest uppercase text-[#6b6357] hover:text-[#c8a15a] transition-colors mb-6 md:hidden">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back
          </Link>

          <h1 className="text-3xl md:text-5xl font-bold text-[#eee9dc] leading-tight mb-5">
            {post.title}
          </h1>
          {post.excerpt && (
            <p className="text-base text-[#7a7060] leading-relaxed mb-6">{post.excerpt}</p>
          )}
          <div className="flex items-center flex-wrap gap-x-4 gap-y-2 text-xs text-[#5a5040] tracking-wider pb-6 border-b border-white/[0.05]">
            {post.category && (
              <>
                <span className="font-mono text-[#c8a15a] tracking-widest">{post.category}</span>
                <span className="w-1 h-1 rounded-full bg-[#4a4030]" />
              </>
            )}
            <time>{formatDate(post.publishedAt || post.createdAt)}</time>
            {post.readTime && (
              <>
                <span className="w-1 h-1 rounded-full bg-[#4a4030]" />
                <span>{post.readTime}</span>
              </>
            )}
            {post.views > 0 && (
              <>
                <span className="w-1 h-1 rounded-full bg-[#4a4030]" />
                <span>{post.views.toLocaleString()} views</span>
              </>
            )}
          </div>

          {/* Tags */}
          {post.tags && post.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-4">
              {post.tags.map((tag) => (
                <span key={tag} className="px-2.5 py-1 rounded-full text-[10px] font-medium tracking-wider text-[#6b6357] border border-white/[0.06]">
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </motion.header>

        {/* Body */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="pb-24"
        >
          <ArticleRenderer blocks={post.blocks} />
        </motion.div>
      </div>

      {/* Footer nav */}
      <div className="max-w-2xl mx-auto px-6 pb-16">
        <div className="pt-8 border-t border-white/[0.05] flex items-center justify-between">
          <Link to="/journal" className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-[#c8a15a] border border-[#c8a15a]/30 rounded-full px-5 py-2.5 hover:bg-[#c8a15a] hover:text-[#080808] transition-all">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            All Articles
          </Link>
          <span className="text-xs text-[#4a4030] tracking-wider">RISE Journal</span>
        </div>
      </div>

      <RISECinematicFooter />

      {/* Article body typography styles */}
      <style>{`
        .article-body {
          font-size: 1.0625rem;
          line-height: 1.8;
          color: #c8bfae;
        }
        .article-body h1, .article-body h2, .article-body h3, .article-body h4 {
          color: #eee9dc;
          font-weight: 700;
          line-height: 1.3;
          margin-top: 2.5em;
          margin-bottom: 0.75em;
        }
        .article-body h1 { font-size: 2em; }
        .article-body h2 { font-size: 1.5em; }
        .article-body h3 { font-size: 1.25em; }
        .article-body h4 { font-size: 1.05em; color: #c8a15a; }
        .article-body p { margin-bottom: 1.5em; }
        .article-body a { color: #c8a15a; text-decoration: underline; text-underline-offset: 3px; }
        .article-body a:hover { color: #d4b06a; }
        .article-body strong { color: #eee9dc; font-weight: 600; }
        .article-body em { color: #b0a898; }
        .article-body blockquote {
          border-left: 2px solid #c8a15a;
          padding-left: 1.5em;
          margin: 2em 0;
          color: #9a9080;
          font-style: italic;
        }
        .article-body ul, .article-body ol {
          margin: 1.5em 0;
          padding-left: 1.5em;
        }
        .article-body li { margin-bottom: 0.5em; }
        .article-body ul li { list-style-type: disc; }
        .article-body ol li { list-style-type: decimal; }
        .article-body code {
          background: rgba(200,161,90,0.1);
          border: 1px solid rgba(200,161,90,0.2);
          border-radius: 4px;
          padding: 0.15em 0.4em;
          font-size: 0.875em;
          color: #c8a15a;
          font-family: 'Fira Code', 'Cascadia Code', monospace;
        }
        .article-body pre {
          background: #0d0b08;
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 10px;
          padding: 1.25em 1.5em;
          overflow-x: auto;
          margin: 2em 0;
        }
        .article-body pre code {
          background: none;
          border: none;
          padding: 0;
          font-size: 0.875em;
          color: #c8bfae;
        }
        .article-body img {
          width: 100%;
          border-radius: 10px;
          margin: 2em 0;
          border: 1px solid rgba(255,255,255,0.06);
        }
        .article-body hr {
          border: none;
          border-top: 1px solid rgba(255,255,255,0.06);
          margin: 3em 0;
        }
        .article-body figure { margin: 2em 0; }
        .article-body figcaption {
          text-align: center;
          font-size: 0.8em;
          color: #5a5040;
          margin-top: 0.75em;
          font-style: italic;
        }
      `}</style>
    </div>
  );
}
