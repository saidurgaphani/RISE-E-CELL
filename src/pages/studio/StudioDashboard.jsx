import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  getAllPostsStudio,
  deletePost,
  updatePost,
  duplicatePost,
  formatDate,
} from '../../lib/blog/api';

function ConfirmModal({ title, message, onConfirm, onCancel }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[500] bg-black/80 backdrop-blur-sm flex items-center justify-center px-6"
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-[#101010] border border-white/[0.08] rounded-md p-6 max-w-sm w-full shadow-2xl"
      >
        <h3 className="text-sm font-semibold tracking-wide text-[#EEE9DC] mb-2">{title}</h3>
        <p className="text-xs text-[#AAA394] leading-relaxed mb-6">{message}</p>
        <div className="flex gap-3 justify-end">
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded-md border border-white/[0.08] text-xs font-mono tracking-wider text-[#AAA394] hover:text-[#EEE9DC] hover:border-white/20 transition-colors"
          >
            CANCEL
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 rounded-md bg-red-950/60 border border-red-800/40 text-xs font-mono tracking-wider text-red-300 hover:bg-red-900/60 transition-colors"
          >
            DELETE
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function StudioDashboard() {
  const [posts, setPosts] = useState([]);
  const [counts, setCounts] = useState({ all: 0, published: 0, hidden: 0, drafts: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toasting, setToasting] = useState('');
  const [activeFilter, setActiveFilter] = useState('ALL'); // 'ALL' | 'PUBLISHED' | 'HIDDEN' | 'DRAFTS'
  const [searchQuery, setSearchQuery] = useState('');
  const [openMenuId, setOpenMenuId] = useState(null);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  const loadPosts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAllPostsStudio({
        limit: 100,
        filter: activeFilter,
        search: searchQuery,
      });
      setPosts(data.posts || []);
      if (data.counts) {
        setCounts(data.counts);
      }
    } catch (err) {
      setError(err?.message || 'Unable to load stories. Passcode session may have expired.');
    } finally {
      setLoading(false);
    }
  }, [activeFilter, searchQuery]);

  useEffect(() => {
    if (!sessionStorage.getItem('rise_studio_pass')) {
      navigate('/studio/gate', { replace: true });
      return;
    }
    loadPosts();
  }, [loadPosts, navigate]);

  // Close row dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toast = (msg) => {
    setToasting(msg);
    setTimeout(() => setToasting(''), 3000);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deletePost(deleteTarget._id);
      setPosts((p) => p.filter((x) => x._id !== deleteTarget._id));
      setCounts((prev) => ({
        ...prev,
        all: Math.max(0, prev.all - 1),
        [deleteTarget.status === 'published'
          ? 'published'
          : deleteTarget.status === 'hidden'
          ? 'hidden'
          : 'drafts']: Math.max(0, prev[deleteTarget.status === 'published' ? 'published' : deleteTarget.status === 'hidden' ? 'hidden' : 'drafts'] - 1),
      }));
      toast('Story deleted permanently.');
    } catch {
      toast('Failed to delete story.');
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleStatusChange = async (post, targetStatus) => {
    try {
      await updatePost(post._id, {
        status: targetStatus,
        published: targetStatus === 'published',
      });
      toast(`Story status changed to ${targetStatus.toUpperCase()}.`);
      loadPosts();
    } catch {
      toast('Status update failed.');
    } finally {
      setOpenMenuId(null);
    }
  };

  const handleDuplicate = async (post) => {
    try {
      toast('Duplicating story…');
      const res = await duplicatePost(post._id);
      if (res?.post) {
        toast(`Duplicated as "${res.post.title}"`);
        loadPosts();
      }
    } catch {
      toast('Failed to duplicate story.');
    } finally {
      setOpenMenuId(null);
    }
  };

  const handleCopyLink = (post) => {
    const url = `${window.location.origin}/journal/${post.slug || post._id}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url);
      toast('Public link copied to clipboard.');
    } else {
      toast('Copy unavailable.');
    }
    setOpenMenuId(null);
  };

  const handleLogout = () => {
    sessionStorage.removeItem('rise_studio_pass');
    navigate('/studio/gate', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#080808] text-[#EEE9DC] selection:bg-[#C8A15A]/20 selection:text-[#EEE9DC]">
      {/* Toast Notification */}
      <AnimatePresence>
        {toasting && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-[500] px-4 py-2 bg-[#141414] border border-white/[0.08] text-xs font-mono tracking-wider text-[#EEE9DC] rounded-md shadow-2xl flex items-center gap-2"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#C8A15A]" />
            {toasting}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteTarget && (
          <ConfirmModal
            title="Delete Story"
            message={`"${deleteTarget.title}" will be permanently removed from RISE Studio and database.`}
            onConfirm={handleDelete}
            onCancel={() => setDeleteTarget(null)}
          />
        )}
      </AnimatePresence>

      {/* Settings Modal */}
      <AnimatePresence>
        {showSettingsModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[500] bg-black/80 backdrop-blur-sm flex items-center justify-center px-6"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#101010] border border-white/[0.08] rounded-md p-6 max-w-md w-full shadow-2xl"
            >
              <div className="flex items-center justify-between pb-4 border-b border-white/[0.08] mb-5">
                <h3 className="text-xs font-mono font-semibold tracking-wider text-[#EEE9DC] uppercase">
                  Studio Publication Settings
                </h3>
                <button
                  onClick={() => setShowSettingsModal(false)}
                  className="text-xs text-[#AAA394] hover:text-[#EEE9DC] font-mono"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4 text-xs text-[#AAA394] mb-6">
                <div className="flex justify-between py-2 border-b border-white/[0.04]">
                  <span>Editorial Newsroom</span>
                  <span className="text-[#EEE9DC] font-mono">RISE E-CELL Studio</span>
                </div>
                <div className="flex justify-between py-2 border-b border-white/[0.04]">
                  <span>Access Mode</span>
                  <span className="text-[#EEE9DC] font-mono">Passcode Verified</span>
                </div>
                <div className="flex justify-between py-2 border-b border-white/[0.04]">
                  <span>Public Publication</span>
                  <a
                    href="/journal"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#C8A15A] hover:underline font-mono"
                  >
                    /journal ↗
                  </a>
                </div>
                <div className="flex justify-between py-2 border-b border-white/[0.04]">
                  <span>Total Articles</span>
                  <span className="text-[#EEE9DC] font-mono">{counts.all}</span>
                </div>
              </div>

              <div className="flex gap-3 justify-end pt-2">
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 rounded-md border border-white/[0.08] text-xs font-mono tracking-wider text-[#AAA394] hover:text-red-400 hover:border-red-400/30 transition-colors"
                >
                  SIGN OUT
                </button>
                <button
                  onClick={() => setShowSettingsModal(false)}
                  className="px-4 py-2 rounded-md bg-[#181818] border border-white/[0.08] text-xs font-mono tracking-wider text-[#EEE9DC] hover:bg-[#202020] transition-colors"
                >
                  CLOSE
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Editorial Header */}
      <header className="border-b border-white/[0.08] bg-[#080808] sticky top-0 z-[100]">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Left: Brand */}
          <div className="flex items-center gap-2">
            <Link to="/studio" className="flex items-center gap-2 group">
              <span className="text-xs font-semibold tracking-[0.25em] text-[#EEE9DC] uppercase group-hover:text-[#C8A15A] transition-colors">
                RISE
              </span>
              <span className="text-xs text-[#AAA394]/40 font-light">/</span>
              <span className="text-xs font-mono tracking-[0.2em] text-[#AAA394] uppercase group-hover:text-[#EEE9DC] transition-colors">
                STUDIO
              </span>
            </Link>
          </div>

          {/* Center: Editorial Navigation */}
          <nav className="hidden sm:flex items-center gap-8">
            <button
              onClick={() => setActiveFilter('ALL')}
              className={`py-1 text-xs font-mono tracking-[0.2em] uppercase transition-colors relative ${
                activeFilter === 'ALL' ? 'text-[#EEE9DC]' : 'text-[#AAA394] hover:text-[#EEE9DC]'
              }`}
            >
              STORIES
              {activeFilter === 'ALL' && (
                <div className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#C8A15A]" />
              )}
            </button>
            <button
              onClick={() => setActiveFilter('DRAFTS')}
              className={`py-1 text-xs font-mono tracking-[0.2em] uppercase transition-colors relative ${
                activeFilter === 'DRAFTS' ? 'text-[#EEE9DC]' : 'text-[#AAA394] hover:text-[#EEE9DC]'
              }`}
            >
              DRAFTS
              {activeFilter === 'DRAFTS' && (
                <div className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#C8A15A]" />
              )}
            </button>
            <button
              onClick={() => setShowSettingsModal(true)}
              className="py-1 text-xs font-mono tracking-[0.2em] uppercase transition-colors text-[#AAA394] hover:text-[#EEE9DC]"
            >
              SETTINGS
            </button>
          </nav>

          {/* Right: Actions */}
          <div className="flex items-center gap-3">
            <Link
              to="/studio/editor"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#C8A15A] text-[#080808] rounded-md text-xs font-mono uppercase font-semibold tracking-wider hover:bg-[#d8b068] transition-colors"
            >
              <span>+</span>
              <span>NEW POST</span>
            </Link>
            <button
              onClick={handleLogout}
              className="w-7 h-7 rounded-full border border-white/[0.08] text-[#AAA394] hover:text-[#EEE9DC] hover:border-white/20 flex items-center justify-center transition-colors text-xs font-mono"
              title="Sign Out"
            >
              ○
            </button>
          </div>
        </div>
      </header>

      {/* Main Studio Body */}
      <main className="max-w-5xl mx-auto px-6 pt-12 pb-24">
        {/* Editorial Heading */}
        <section className="mb-10">
          <h1 className="text-3xl md:text-4xl font-normal tracking-tight text-[#EEE9DC]">
            Journal
          </h1>
          <p className="text-xs font-mono tracking-wider text-[#AAA394] mt-1.5 uppercase">
            Manage your stories
          </p>
        </section>

        {/* Filter and Search Bar */}
        <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/[0.08] mb-4">
          {/* Dynamic Filter Tabs */}
          <div className="flex items-center gap-6 overflow-x-auto">
            {[
              { id: 'ALL', label: 'ALL', count: counts.all },
              { id: 'PUBLISHED', label: 'PUBLISHED', count: counts.published },
              { id: 'HIDDEN', label: 'HIDDEN', count: counts.hidden },
              { id: 'DRAFTS', label: 'DRAFTS', count: counts.drafts },
            ].map((tab) => {
              const active = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveFilter(tab.id)}
                  className={`text-xs font-mono tracking-[0.16em] uppercase transition-colors flex items-center gap-1.5 ${
                    active ? 'text-[#EEE9DC] font-medium' : 'text-[#AAA394] hover:text-[#EEE9DC]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className="text-[10px] text-[#AAA394]/60">({tab.count})</span>
                  {active && <span className="w-1 h-1 rounded-full bg-[#C8A15A]" />}
                </button>
              );
            })}
          </div>

          {/* Search Input */}
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search stories…"
              className="w-full sm:w-56 bg-[#101010] border border-white/[0.08] rounded-md px-3 py-1.5 text-xs text-[#EEE9DC] placeholder-[#AAA394]/50 focus:outline-none focus:border-white/20 transition-colors font-mono"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-[#AAA394] hover:text-[#EEE9DC]"
              >
                ✕
              </button>
            )}
          </div>
        </section>

        {/* Content Area */}
        {loading ? (
          <div className="py-24 flex items-center justify-center">
            <span className="text-xs font-mono text-[#AAA394] tracking-widest uppercase animate-pulse">
              Loading stories…
            </span>
          </div>
        ) : error ? (
          <div className="py-20 text-center">
            <p className="text-xs font-mono text-[#AAA394] mb-4">{error}</p>
            <button
              onClick={loadPosts}
              className="text-xs font-mono tracking-widest uppercase text-[#C8A15A] border border-[#C8A15A]/30 px-4 py-2 rounded-md hover:bg-[#C8A15A] hover:text-[#080808] transition-colors"
            >
              Retry
            </button>
          </div>
        ) : posts.length === 0 ? (
          <div className="py-24 text-center">
            <p className="text-xs font-mono uppercase tracking-widest text-[#AAA394] mb-4">
              {searchQuery ? 'NO STORIES MATCH YOUR SEARCH' : 'YOUR JOURNAL IS EMPTY'}
            </p>
            <Link
              to="/studio/editor"
              className="inline-flex items-center gap-2 text-xs font-mono tracking-widest uppercase text-[#C8A15A] border border-[#C8A15A]/40 px-5 py-2.5 rounded-md hover:bg-[#C8A15A] hover:text-[#080808] transition-colors"
            >
              + Create New Story
            </Link>
          </div>
        ) : (
          /* Editorial Row Index */
          <div className="divide-y divide-white/[0.06]">
            {posts.map((post) => {
              const isMenuOpen = openMenuId === post._id;
              const postDate = formatDate(post.publishedAt || post.createdAt).toUpperCase();
              const postReadTime = (post.readTime || '3 MIN READ').toUpperCase();
              const currentStatus = post.status || (post.published ? 'published' : 'draft');

              return (
                <motion.div
                  key={post._id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="group py-5 px-3 -mx-3 rounded-md transition-colors duration-150 hover:bg-[#121212] flex items-center justify-between gap-6"
                >
                  {/* Left Column: Title & Meta */}
                  <div className="flex-1 min-w-0 pr-4">
                    <Link
                      to={`/studio/editor/${post._id}`}
                      className="text-base sm:text-lg font-medium text-[#EEE9DC] hover:text-[#C8A15A] transition-colors block truncate leading-snug"
                    >
                      {post.title || 'Untitled Story'}
                    </Link>

                    <div className="flex items-center gap-2 text-[11px] font-mono tracking-[0.14em] text-[#AAA394] uppercase mt-2 truncate">
                      <span>{postDate}</span>
                      <span className="text-[#AAA394]/30">·</span>
                      <span>{postReadTime}</span>
                      {post.views > 0 && (
                        <>
                          <span className="text-[#AAA394]/30">·</span>
                          <span>{post.views} VIEWS</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Right Column: Status & Actions */}
                  <div className="flex items-center gap-4 flex-shrink-0">
                    {/* Status Badge */}
                    <span
                      className={`text-[11px] font-mono tracking-[0.18em] uppercase ${
                        currentStatus === 'published'
                          ? 'text-[#C8A15A]'
                          : currentStatus === 'hidden'
                          ? 'text-amber-400/80'
                          : 'text-[#AAA394]/50'
                      }`}
                    >
                      {currentStatus.toUpperCase()}
                    </span>

                    {/* Actions Appearing on Hover */}
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-150 flex items-center gap-2">
                      <Link
                        to={`/studio/editor/${post._id}`}
                        className="px-2.5 py-1 rounded text-xs font-mono tracking-wider text-[#EEE9DC] bg-[#181818] border border-white/[0.08] hover:border-white/20 transition-colors uppercase"
                      >
                        EDIT
                      </Link>

                      <Link
                        to={`/studio/preview/${post._id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-2 py-1 rounded text-xs font-mono tracking-wider text-[#AAA394] hover:text-[#EEE9DC] bg-[#181818] border border-white/[0.08] hover:border-white/20 transition-colors uppercase"
                      >
                        PREVIEW
                      </Link>

                      {/* Dropdown Menu Trigger */}
                      <div className="relative" ref={isMenuOpen ? menuRef : null}>
                        <button
                          onClick={() => setOpenMenuId(isMenuOpen ? null : post._id)}
                          className="px-2 py-1 rounded text-xs font-mono text-[#AAA394] hover:text-[#EEE9DC] bg-[#181818] border border-white/[0.08] hover:border-white/20 transition-colors"
                          title="More options"
                        >
                          ···
                        </button>

                        {/* Dropdown Menu */}
                        <AnimatePresence>
                          {isMenuOpen && (
                            <motion.div
                              initial={{ opacity: 0, scale: 0.95, y: 4 }}
                              animate={{ opacity: 1, scale: 1, y: 0 }}
                              exit={{ opacity: 0, scale: 0.95, y: 4 }}
                              className="absolute right-0 top-full mt-1 w-44 bg-[#101010] border border-white/[0.08] rounded-md py-1 z-50 shadow-2xl"
                            >
                              <Link
                                to={`/studio/preview/${post._id}`}
                                target="_blank"
                                rel="noreferrer"
                                className="block px-3 py-1.5 text-xs text-[#AAA394] hover:text-[#EEE9DC] hover:bg-[#181818] transition-colors font-mono"
                              >
                                Full Preview ↗
                              </Link>

                              {currentStatus === 'published' ? (
                                <>
                                  <button
                                    onClick={() => handleStatusChange(post, 'draft')}
                                    className="w-full text-left px-3 py-1.5 text-xs text-[#AAA394] hover:text-[#EEE9DC] hover:bg-[#181818] transition-colors font-mono"
                                  >
                                    Move to Drafts
                                  </button>
                                  <button
                                    onClick={() => handleStatusChange(post, 'hidden')}
                                    className="w-full text-left px-3 py-1.5 text-xs text-[#AAA394] hover:text-[#EEE9DC] hover:bg-[#181818] transition-colors font-mono"
                                  >
                                    Hide from Public
                                  </button>
                                </>
                              ) : currentStatus === 'hidden' ? (
                                <>
                                  <button
                                    onClick={() => handleStatusChange(post, 'published')}
                                    className="w-full text-left px-3 py-1.5 text-xs text-[#C8A15A] hover:bg-[#181818] transition-colors font-mono"
                                  >
                                    Republish Story
                                  </button>
                                  <button
                                    onClick={() => handleStatusChange(post, 'draft')}
                                    className="w-full text-left px-3 py-1.5 text-xs text-[#AAA394] hover:text-[#EEE9DC] hover:bg-[#181818] transition-colors font-mono"
                                  >
                                    Move to Drafts
                                  </button>
                                </>
                              ) : (
                                <button
                                  onClick={() => handleStatusChange(post, 'published')}
                                  className="w-full text-left px-3 py-1.5 text-xs text-[#C8A15A] hover:bg-[#181818] transition-colors font-mono"
                                >
                                  Publish Story
                                </button>
                              )}

                              <button
                                onClick={() => handleCopyLink(post)}
                                className="w-full text-left px-3 py-1.5 text-xs text-[#AAA394] hover:text-[#EEE9DC] hover:bg-[#181818] transition-colors font-mono"
                              >
                                Copy Public Link
                              </button>

                              <button
                                onClick={() => handleDuplicate(post)}
                                className="w-full text-left px-3 py-1.5 text-xs text-[#AAA394] hover:text-[#EEE9DC] hover:bg-[#181818] transition-colors font-mono"
                              >
                                Duplicate Story
                              </button>

                              <div className="border-t border-white/[0.06] my-1" />

                              <button
                                onClick={() => {
                                  setDeleteTarget(post);
                                  setOpenMenuId(null);
                                }}
                                className="w-full text-left px-3 py-1.5 text-xs text-red-400 hover:bg-red-950/40 transition-colors font-mono"
                              >
                                Delete
                              </button>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>

                    {/* Cover Thumbnail */}
                    {(() => {
                      const coverThumbUrl = typeof post.coverImage === 'string' ? post.coverImage : post.coverImage?.url;
                      if (!coverThumbUrl) return null;
                      return (
                        <div className="w-12 h-12 rounded-sm overflow-hidden bg-[#101010] border border-white/[0.08] hidden sm:block flex-shrink-0">
                          <img
                            src={coverThumbUrl}
                            alt=""
                            className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-300"
                          />
                        </div>
                      );
                    })()}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
