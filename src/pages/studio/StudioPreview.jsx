import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { getPost, formatDate } from '../../lib/blog/api';
import { normalizeArticle } from '../../lib/blog/normalize';
import ArticleRenderer from '../../components/blog/ArticleRenderer';
import RISECinematicFooter from '../../components/RISECinematicFooter';

export default function StudioPreview() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!sessionStorage.getItem('rise_studio_pass')) {
      navigate('/studio/gate', { replace: true });
      return;
    }

    setLoading(true);
    getPost(id)
      .then((data) => {
        const normalized = normalizeArticle(data.post);
        setArticle(normalized);
      })
      .catch((err) => setError(err.message || 'Story not found'))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080808] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 rounded-full border-2 border-[#C8A15A]/30 border-t-[#C8A15A] animate-spin" />
          <p className="text-xs font-mono tracking-widest text-[#AAA394] uppercase">
            Loading preview…
          </p>
        </div>
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="min-h-screen bg-[#080808] flex flex-col items-center justify-center gap-6 px-6 text-center">
        <p className="text-sm font-mono text-[#AAA394]">{error || 'Story not found.'}</p>
        <Link
          to="/studio"
          className="text-xs font-mono tracking-widest uppercase text-[#C8A15A] border border-[#C8A15A]/40 px-5 py-2.5 rounded-md hover:bg-[#C8A15A] hover:text-[#080808] transition-colors"
        >
          Return to Studio
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080808] text-[#EEE9DC]">
      {/* Authoritative Studio Preview Header */}
      <header className="sticky top-0 z-[200] bg-[#101010]/95 backdrop-blur border-b border-white/[0.08] px-6 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <Link
              to={`/studio/editor/${article._id || id}`}
              className="text-xs font-mono uppercase tracking-wider text-[#AAA394] hover:text-[#EEE9DC] flex items-center gap-1.5 transition-colors flex-shrink-0"
            >
              <span>←</span>
              <span>Back to Editor</span>
            </Link>

            <span className="text-white/20">|</span>

            <span className="text-xs font-mono text-[#AAA394] truncate hidden sm:inline">
              Previewing: <span className="text-[#EEE9DC]">{article.title || 'Untitled'}</span>
            </span>
          </div>

          <div className="flex items-center gap-3 flex-shrink-0">
            {/* Status Pill */}
            <span
              className={`px-2.5 py-0.5 rounded text-[10px] font-mono tracking-widest uppercase ${
                article.status === 'published'
                  ? 'bg-emerald-950/60 border border-emerald-800/40 text-emerald-300'
                  : article.status === 'hidden'
                  ? 'bg-amber-950/60 border border-amber-800/40 text-amber-300'
                  : 'bg-white/[0.06] border border-white/[0.1] text-[#AAA394]'
              }`}
            >
              {article.status}
            </span>

            {article.status === 'published' && article.slug && (
              <a
                href={`/journal/${article.slug}`}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1 rounded text-xs font-mono uppercase tracking-wider text-[#C8A15A] border border-[#C8A15A]/30 hover:bg-[#C8A15A] hover:text-[#080808] transition-colors hidden sm:inline-block"
              >
                Public Link ↗
              </a>
            )}

            <Link
              to={`/studio/editor/${article._id || id}`}
              className="px-3.5 py-1 bg-[#C8A15A] text-[#080808] rounded text-xs font-mono uppercase tracking-wider font-semibold hover:bg-[#d8b068] transition-colors"
            >
              Edit
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Cover Image */}
      {(() => {
        const coverUrl = typeof article.coverImage === 'string' ? article.coverImage : article.coverImage?.url;
        if (!coverUrl) return null;
        return (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7 }}
            className="relative w-full h-[45vh] md:h-[55vh] overflow-hidden bg-[#101010]"
          >
            <img
              src={coverUrl}
              alt={article.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/40 to-transparent" />
          </motion.div>
        );
      })()}

      {/* Article Container */}
      <div
        className={`max-w-2xl mx-auto px-6 ${
          article.coverImage ? '-mt-24 relative z-10' : 'pt-20'
        }`}
      >
        <motion.header
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-[#EEE9DC] leading-tight mb-4 tracking-tight">
            {article.title || 'Untitled Story'}
          </h1>

          {article.excerpt && (
            <p className="text-base sm:text-lg text-[#AAA394] leading-relaxed mb-6 font-light">
              {article.excerpt}
            </p>
          )}

          <div className="flex items-center flex-wrap gap-x-4 gap-y-2 text-xs font-mono text-[#AAA394]/70 tracking-wider pb-6 border-b border-white/[0.08]">
            {article.category && (
              <>
                <span className="text-[#C8A15A] font-semibold tracking-widest">{article.category}</span>
                <span className="text-[#AAA394]/30">·</span>
              </>
            )}
            <time>{formatDate(article.publishedAt || article.createdAt)}</time>
            <span className="text-[#AAA394]/30">·</span>
            <span>{article.readTime}</span>
            <span className="text-[#AAA394]/30">·</span>
            <span className="text-[#C8A15A]">RISE Studio Preview</span>
          </div>

          {/* Tags */}
          {article.tags && article.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-4">
              {article.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 rounded-sm text-[10px] font-mono tracking-wider text-[#AAA394] bg-[#141414] border border-white/[0.06]"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </motion.header>

        {/* Canonical Shared Body Renderer */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="pb-24"
        >
          <ArticleRenderer blocks={article.blocks} />
        </motion.div>
      </div>

      <RISECinematicFooter />
    </div>
  );
}
