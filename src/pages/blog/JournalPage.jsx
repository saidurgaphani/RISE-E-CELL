import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { getPosts, formatDate } from '../../lib/blog/api';
import RISECinematicFooter from '../../components/RISECinematicFooter';

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: (i) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: i * 0.07, ease: [0.16, 1, 0.3, 1] },
  }),
};

function PostCard({ post, index }) {
  const coverUrl = typeof post.coverImage === 'string' ? post.coverImage : post.coverImage?.url;

  return (
    <motion.article
      custom={index}
      variants={fadeUp}
      initial="hidden"
      animate="show"
      className="group"
    >
      <Link to={`/journal/${post.slug || post._id}`} className="block">
        {/* Cover Image */}
        <div className="relative overflow-hidden rounded-xl mb-4 aspect-[16/9] bg-[#0f1420]">
          {coverUrl ? (
            <img
              src={coverUrl}
              alt={post.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <div className="w-16 h-16 rounded-full border border-[#c8a15a]/20 flex items-center justify-center">
                <span className="text-[#c8a15a]/40 text-2xl font-bold">R</span>
              </div>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#080808]/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </div>

        {/* Meta */}
        <div className="flex items-center gap-3 mb-2 text-[11px] tracking-wider text-[#6b6357]">
          <time>{formatDate(post.publishedAt || post.createdAt)}</time>
          {post.readTime && (
            <>
              <span className="w-1 h-1 rounded-full bg-[#6b6357]" />
              <span>{post.readTime}</span>
            </>
          )}
        </div>

        {/* Title */}
        <h2 className="text-base font-semibold text-[#eee9dc] leading-snug mb-2 group-hover:text-[#c8a15a] transition-colors duration-200 line-clamp-2">
          {post.title}
        </h2>

        {/* Excerpt */}
        {post.excerpt && (
          <p className="text-sm text-[#7a7060] leading-relaxed line-clamp-2">{post.excerpt}</p>
        )}

        {/* Read more */}
        <div className="mt-3 flex items-center gap-1.5 text-[11px] font-semibold tracking-widest uppercase text-[#c8a15a] opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <span>Read</span>
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 8l4 4m0 0l-4 4m4-4H3" />
          </svg>
        </div>
      </Link>
    </motion.article>
  );
}

function FeaturedPost({ post }) {
  const coverUrl = typeof post.coverImage === 'string' ? post.coverImage : post.coverImage?.url;

  return (
    <motion.article
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="group mb-16"
    >
      <Link to={`/journal/${post.slug || post._id}`} className="grid md:grid-cols-2 gap-8 items-center">
        {/* Image */}
        <div className="relative overflow-hidden rounded-2xl aspect-[16/10] bg-[#0f1420]">
          {coverUrl ? (
            <img
              src={coverUrl}
              alt={post.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#1a1711] to-[#0d0b08]">
              <span className="text-[#c8a15a]/20 text-8xl font-bold">R</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#080808]/50 to-transparent" />
          <div className="absolute top-4 left-4">
            <span className="px-3 py-1 bg-[#c8a15a] text-[#080808] rounded-full text-[10px] font-bold tracking-widest uppercase">
              Featured
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="py-4">
          <h2 className="text-2xl md:text-3xl font-bold text-[#eee9dc] leading-tight mb-4 group-hover:text-[#c8a15a] transition-colors duration-300">
            {post.title}
          </h2>
          {post.excerpt && (
            <p className="text-sm text-[#7a7060] leading-relaxed mb-5 line-clamp-3">{post.excerpt}</p>
          )}
          <div className="flex items-center gap-3 text-[11px] text-[#6b6357] tracking-wider mb-6">
            <time>{formatDate(post.publishedAt || post.createdAt)}</time>
            {post.readTime && (
              <>
                <span className="w-1 h-1 rounded-full bg-[#6b6357]" />
                <span>{post.readTime}</span>
              </>
            )}
          </div>
          <span className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-[#c8a15a] border border-[#c8a15a]/30 rounded-full px-5 py-2.5 group-hover:bg-[#c8a15a] group-hover:text-[#080808] transition-all duration-300">
            Read Article
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </span>
        </div>
      </Link>
    </motion.article>
  );
}

export default function JournalPage() {
  const [posts, setPosts] = useState([]);
  const [featured, setFeatured] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {
        limit: 9,
        page,
      };
      const data = await getPosts(params);
      const allPosts = data.posts || [];
      if (page === 1) {
        setFeatured(allPosts[0] || null);
        setPosts(allPosts.slice(1));
      } else {
        setFeatured(null);
        setPosts(allPosts);
      }
      setTotalPages(data.pages || 1);
    } catch (err) {
      setError(err?.message || 'Failed to load articles. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  return (
    <div className="min-h-screen bg-[#080808] text-[#eee9dc]">
      {/* Clean minimal hero header */}
      <div className="relative pt-36 pb-14 px-6">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0d0a06] via-[#080808] to-[#080808]" />
        <div className="relative max-w-5xl mx-auto text-center">
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="text-5xl md:text-7xl font-bold text-[#eee9dc] tracking-tight"
          >
            The Journal
          </motion.h1>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-6 pb-24">
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-32 gap-4"
            >
              <div className="w-8 h-8 rounded-full border-2 border-[#c8a15a]/30 border-t-[#c8a15a] animate-spin" />
              <p className="text-xs tracking-widest text-[#5a5040] uppercase">Loading articles</p>
            </motion.div>
          ) : error ? (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-24"
            >
              <p className="text-[#7a7060] mb-4">{error}</p>
              <button
                onClick={fetchPosts}
                className="text-xs font-bold tracking-widest uppercase text-[#c8a15a] border border-[#c8a15a]/30 px-5 py-2.5 rounded-full hover:bg-[#c8a15a] hover:text-[#080808] transition-all"
              >
                Retry
              </button>
            </motion.div>
          ) : posts.length === 0 && !featured ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-24"
            >
              <p className="text-4xl mb-4">✦</p>
              <p className="text-[#5a5040] text-sm tracking-wider">No articles yet. Check back soon.</p>
            </motion.div>
          ) : (
            <motion.div
              key={`page-${page}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {/* Featured */}
              {featured && <FeaturedPost post={featured} />}

              {/* Divider */}
              {featured && posts.length > 0 && (
                <div className="flex items-center gap-4 mb-12">
                  <div className="flex-1 h-px bg-white/5" />
                  <span className="text-[10px] tracking-[0.3em] text-[#4a4030] uppercase">Latest</span>
                  <div className="flex-1 h-px bg-white/5" />
                </div>
              )}

              {/* Grid */}
              {posts.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                  {posts.map((post, i) => (
                    <PostCard key={post._id} post={post} index={i} />
                  ))}
                </div>
              )}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-3 mt-16">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="p-2 rounded-full border border-white/10 text-[#6b6357] disabled:opacity-30 hover:border-[#c8a15a]/40 hover:text-[#c8a15a] transition-all"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                  <span className="text-xs text-[#5a5040] tracking-wider">
                    {page} / {totalPages}
                  </span>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="p-2 rounded-full border border-white/10 text-[#6b6357] disabled:opacity-30 hover:border-[#c8a15a]/40 hover:text-[#c8a15a] transition-all"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <RISECinematicFooter />
    </div>
  );
}
