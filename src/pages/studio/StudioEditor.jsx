import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  createPost,
  updatePost,
  getPost,
  uploadImage,
  slugify,
  estimateReadTime,
} from '../../lib/blog/api';

// ─── Minimal Formatting Command Helper ────────────────────────────────────────
function execCmd(cmd, value = null) {
  document.execCommand(cmd, false, value);
}

function FormatBtn({ title, onClick, children, active }) {
  return (
    <button
      type="button"
      title={title}
      onMouseDown={(e) => {
        e.preventDefault();
        onClick();
      }}
      className={`px-2 py-1 rounded text-xs transition-colors font-mono ${
        active
          ? 'bg-[#C8A15A]/20 text-[#C8A15A]'
          : 'text-[#AAA394] hover:text-[#EEE9DC] hover:bg-white/[0.04]'
      }`}
    >
      {children}
    </button>
  );
}

function MinimalToolbar() {
  const [activeFormats, setActiveFormats] = useState({});

  useEffect(() => {
    const update = () => {
      setActiveFormats({
        bold: document.queryCommandState('bold'),
        italic: document.queryCommandState('italic'),
        underline: document.queryCommandState('underline'),
      });
    };
    document.addEventListener('selectionchange', update);
    return () => document.removeEventListener('selectionchange', update);
  }, []);

  const insertLink = () => {
    const url = prompt('Enter link URL:');
    if (url) execCmd('createLink', url);
  };

  const insertImage = () => {
    const url = prompt('Enter external image URL:');
    if (url) execCmd('insertImage', url);
  };

  const insertHR = () => {
    execCmd(
      'insertHTML',
      '<hr style="border:none;border-top:1px solid rgba(255,255,255,0.08);margin:2.5em 0;" />'
    );
  };

  return (
    <div className="sticky top-16 z-30 mb-8 py-1.5 px-3 bg-[#101010]/95 backdrop-blur border border-white/[0.08] rounded-md flex items-center justify-between gap-1 flex-wrap shadow-sm">
      <div className="flex items-center gap-1">
        <select
          onMouseDown={(e) => e.stopPropagation()}
          onChange={(e) => {
            if (e.target.value) {
              execCmd('formatBlock', e.target.value);
              e.target.value = '';
            }
          }}
          defaultValue=""
          className="text-xs bg-transparent border-none text-[#AAA394] hover:text-[#EEE9DC] focus:outline-none cursor-pointer font-mono mr-2"
        >
          <option value="" disabled className="bg-[#101010]">
            STYLE
          </option>
          <option value="P" className="bg-[#101010]">
            Paragraph
          </option>
          <option value="H2" className="bg-[#101010]">
            Heading 1
          </option>
          <option value="H3" className="bg-[#101010]">
            Heading 2
          </option>
          <option value="BLOCKQUOTE" className="bg-[#101010]">
            Quote
          </option>
          <option value="PRE" className="bg-[#101010]">
            Code Block
          </option>
        </select>

        <div className="w-px h-3.5 bg-white/[0.08] mx-1" />

        <FormatBtn title="Bold (⌘B)" onClick={() => execCmd('bold')} active={activeFormats.bold}>
          B
        </FormatBtn>
        <FormatBtn title="Italic (⌘I)" onClick={() => execCmd('italic')} active={activeFormats.italic}>
          I
        </FormatBtn>
        <FormatBtn title="Underline (⌘U)" onClick={() => execCmd('underline')} active={activeFormats.underline}>
          U
        </FormatBtn>

        <div className="w-px h-3.5 bg-white/[0.08] mx-1" />

        <FormatBtn title="Bulleted list" onClick={() => execCmd('insertUnorderedList')}>
          • List
        </FormatBtn>
        <FormatBtn title="Numbered list" onClick={() => execCmd('insertOrderedList')}>
          1. List
        </FormatBtn>

        <div className="w-px h-3.5 bg-white/[0.08] mx-1" />

        <FormatBtn title="Insert link" onClick={insertLink}>
          Link
        </FormatBtn>
        <FormatBtn title="Divider" onClick={insertHR}>
          Divider
        </FormatBtn>
      </div>

      <div className="text-[10px] font-mono text-[#AAA394]/40 hidden md:block tracking-widest uppercase">
        Editorial Markdown
      </div>
    </div>
  );
}

// ─── Main Editor Component ───────────────────────────────────────────────────
export default function StudioEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;

  const [form, setForm] = useState({
    title: '',
    slug: '',
    excerpt: '',
    tags: '',
    readTime: '',
    coverImage: '',
    published: false,
  });
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(isEditing);
  const [savingState, setSavingState] = useState('saved'); // 'saved' | 'saving' | 'unsaved'
  const [lastSavedTime, setLastSavedTime] = useState(null);
  const [toasting, setToasting] = useState('');
  const [imgUploading, setImgUploading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showPublishModal, setShowPublishModal] = useState(false);

  const editorRef = useRef(null);
  const autoSaveTimer = useRef(null);
  const postId = useRef(null);

  const toast = useCallback((msg) => {
    setToasting(msg);
    setTimeout(() => setToasting(''), 3000);
  }, []);

  // Check auth & load existing post
  useEffect(() => {
    if (!sessionStorage.getItem('rise_studio_pass')) {
      navigate('/studio/gate', { replace: true });
      return;
    }
    if (!isEditing) return;

    getPost(id)
      .then(({ post }) => {
        postId.current = post._id;
        setForm({
          title: post.title || '',
          slug: post.slug || '',
          excerpt: post.excerpt || '',
          tags: (post.tags || []).join(', '),
          readTime: post.readTime || '',
          coverImage: post.coverImage || '',
          published: post.published || false,
        });
        setContent(post.content || '');
        if (editorRef.current) {
          editorRef.current.innerHTML = post.content || '';
        }
        setLastSavedTime(new Date());
      })
      .catch(() => toast('Unable to load story.'))
      .finally(() => setLoading(false));
  }, [id, isEditing, navigate, toast]);

  const getFormData = useCallback(() => {
    const html = editorRef.current?.innerHTML || '';
    return {
      title: form.title,
      slug: form.slug || slugify(form.title),
      excerpt: form.excerpt,
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      readTime: form.readTime || estimateReadTime(html),
      coverImage: form.coverImage,
      published: form.published,
      content: html,
    };
  }, [form]);

  const handleSave = useCallback(
    async (publish = null, silent = false) => {
      if (!form.title.trim()) {
        if (!silent) toast('Please add a story title before saving.');
        return;
      }
      if (!silent) setSavingState('saving');
      const data = getFormData();
      if (publish !== null) data.published = publish;

      try {
        if (isEditing || postId.current) {
          const pid = postId.current || id;
          const result = await updatePost(pid, data);
          postId.current = result.post._id;
          if (data.published !== form.published) {
            setForm((f) => ({ ...f, published: data.published }));
          }
        } else {
          const result = await createPost(data);
          postId.current = result.post._id;
          navigate(`/studio/editor/${result.post._id}`, { replace: true });
        }
        setLastSavedTime(new Date());
        setSavingState('saved');
        if (!silent) {
          toast(data.published ? 'Story published to Journal.' : 'Draft saved.');
        }
      } catch {
        setSavingState('unsaved');
        if (!silent) toast('Save failed. Check API connection.');
      }
    },
    [form, getFormData, id, isEditing, navigate, toast]
  );

  // Auto-save draft every 60s
  useEffect(() => {
    autoSaveTimer.current = setInterval(() => {
      if (postId.current || isEditing) {
        handleSave(null, true);
      }
    }, 60000);
    return () => clearInterval(autoSaveTimer.current);
  }, [form, content, isEditing, handleSave]);

  // Keyboard save shortcut (⌘S / Ctrl+S)
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleSave]);

  // Cover image upload
  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      toast('Image exceeds 8MB limit.');
      return;
    }
    setImgUploading(true);
    try {
      const reader = new FileReader();
      reader.onload = async ({ target: { result } }) => {
        try {
          const { url } = await uploadImage(result, file.name);
          setForm((f) => ({ ...f, coverImage: url }));
          setSavingState('unsaved');
          toast('Cover image uploaded.');
        } catch (err) {
          toast(err.message || 'Image upload failed.');
        } finally {
          setImgUploading(false);
        }
      };
      reader.readAsDataURL(file);
    } catch {
      toast('Failed to process image file.');
      setImgUploading(false);
    }
  };

  const handleTitleChange = (val) => {
    setForm((f) => ({
      ...f,
      title: val,
      slug: slugify(val),
    }));
    setSavingState('unsaved');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080808] flex items-center justify-center">
        <span className="text-xs font-mono text-[#AAA394] tracking-widest uppercase animate-pulse">
          Opening story…
        </span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080808] text-[#EEE9DC] selection:bg-[#C8A15A]/20 selection:text-[#EEE9DC] flex flex-col">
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

      {/* Publish Confirmation Modal */}
      <AnimatePresence>
        {showPublishModal && (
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
              className="bg-[#101010] border border-white/[0.08] rounded-md p-6 max-w-sm w-full"
            >
              <h3 className="text-sm font-semibold tracking-wide text-[#EEE9DC] mb-2">
                {form.published ? 'Update Published Story?' : 'Publish Story to RISE Journal?'}
              </h3>
              <p className="text-xs text-[#AAA394] leading-relaxed mb-6">
                {form.published
                  ? 'Changes will immediately update the live article on the public journal.'
                  : 'This story will become immediately visible to all readers on the public RISE Journal.'}
              </p>
              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setShowPublishModal(false)}
                  className="px-4 py-2 rounded-md border border-white/[0.08] text-xs font-mono tracking-wider text-[#AAA394] hover:text-[#EEE9DC] transition-colors"
                >
                  CANCEL
                </button>
                <button
                  onClick={() => {
                    setShowPublishModal(false);
                    handleSave(true);
                  }}
                  className="px-4 py-2 rounded-md bg-[#C8A15A] text-[#080808] text-xs font-mono font-bold tracking-wider hover:bg-[#d8b068] transition-colors"
                >
                  {form.published ? 'CONFIRM UPDATE' : 'PUBLISH NOW'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Minimal Header */}
      <header className="border-b border-white/[0.08] bg-[#080808] sticky top-0 z-[100]">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          {/* Left: Back & Brand */}
          <div className="flex items-center gap-3">
            <Link
              to="/studio"
              className="text-xs font-mono text-[#AAA394] hover:text-[#EEE9DC] transition-colors flex items-center gap-1.5"
            >
              <span>←</span>
              <span className="font-semibold tracking-[0.2em] text-[#EEE9DC] uppercase">RISE</span>
              <span className="text-[#AAA394]/40 font-light">/</span>
              <span className="tracking-[0.16em] uppercase">STUDIO</span>
            </Link>
          </div>

          {/* Right: Status Indicator & Action Buttons */}
          <div className="flex items-center gap-4">
            {/* Save state transition: Unsaved → Saving → Saved */}
            <div className="text-[11px] font-mono text-[#AAA394] hidden sm:block tracking-wider">
              {savingState === 'saving' ? (
                <span className="text-[#C8A15A] animate-pulse">Saving…</span>
              ) : savingState === 'unsaved' ? (
                <span className="text-[#AAA394]/60">Unsaved changes</span>
              ) : lastSavedTime ? (
                <span className="text-[#AAA394]/50">
                  Saved {lastSavedTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              ) : null}
            </div>

            {/* Settings Drawer Toggle */}
            <button
              onClick={() => setShowSettings(!showSettings)}
              className={`px-3 py-1.5 rounded-md text-xs font-mono tracking-wider transition-colors border ${
                showSettings
                  ? 'border-[#C8A15A] text-[#C8A15A] bg-[#C8A15A]/10'
                  : 'border-white/[0.08] text-[#AAA394] hover:text-[#EEE9DC] hover:border-white/20'
              }`}
              title="Story Settings"
            >
              SETTINGS
            </button>

            {/* Save Draft */}
            <button
              onClick={() => handleSave(false)}
              disabled={savingState === 'saving'}
              className="px-3.5 py-1.5 rounded-md border border-white/[0.08] text-xs font-mono tracking-wider text-[#AAA394] hover:text-[#EEE9DC] hover:border-white/20 transition-colors uppercase disabled:opacity-40"
            >
              SAVE DRAFT
            </button>

            {/* Preview in new tab */}
            {(postId.current || id) && (
              <a
                href={`/journal/${form.slug || postId.current || id}`}
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-1.5 rounded-md border border-white/[0.08] text-xs font-mono tracking-wider text-[#AAA394] hover:text-[#EEE9DC] hover:border-white/20 transition-colors uppercase hidden md:inline-block"
              >
                PREVIEW
              </a>
            )}

            {/* Publish (Rare Gold Accent) */}
            <button
              onClick={() => setShowPublishModal(true)}
              disabled={savingState === 'saving'}
              className="px-4 py-1.5 rounded-md bg-[#C8A15A] text-[#080808] text-xs font-mono font-bold tracking-wider hover:bg-[#d8b068] transition-colors disabled:opacity-40 uppercase"
            >
              {form.published ? 'UPDATE' : 'PUBLISH'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout Container */}
      <div className="flex-1 flex max-w-5xl mx-auto w-full relative">
        {/* Centered Narrow Writing Area (Ghost / Medium inspired: 720-760px) */}
        <main className="flex-1 min-w-0 max-w-[760px] mx-auto px-6 py-12">
          {/* Status Tag Header */}
          <div className="mb-6 flex items-center justify-between">
            <div className="inline-flex items-center gap-2">
              <span className="text-[11px] font-mono tracking-[0.25em] text-[#C8A15A] uppercase font-medium">
                {isEditing ? 'STORY' : 'NEW STORY'}
              </span>
              <span className="text-[10px] text-[#AAA394]/40 font-mono">
                {form.published ? '· PUBLISHED' : '· DRAFT'}
              </span>
            </div>

            <button
              onClick={() => setShowSettings(true)}
              className="text-[11px] font-mono tracking-widest text-[#AAA394] hover:text-[#EEE9DC] transition-colors uppercase"
            >
              Story Settings →
            </button>
          </div>

          {/* Story Title */}
          <div className="mb-4">
            <input
              type="text"
              value={form.title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="Title of your story…"
              className="w-full bg-transparent text-3xl sm:text-4xl md:text-5xl font-medium tracking-tight text-[#EEE9DC] placeholder-[#38332B] outline-none border-none resize-none leading-tight"
            />
          </div>

          {/* Short Introduction / Excerpt */}
          <div className="mb-8">
            <textarea
              value={form.excerpt}
              onChange={(e) => {
                setForm((f) => ({ ...f, excerpt: e.target.value }));
                setSavingState('unsaved');
              }}
              placeholder="Write a short introduction or subtitle…"
              rows={2}
              className="w-full bg-transparent text-base sm:text-lg text-[#AAA394] placeholder-[#38332B] outline-none border-none resize-none leading-relaxed font-light"
            />
          </div>

          {/* Minimal Cover Image Section */}
          <div className="mb-10">
            {form.coverImage ? (
              <div className="relative group rounded-sm overflow-hidden border border-white/[0.08] bg-[#101010]">
                <img
                  src={form.coverImage}
                  alt="Story cover"
                  className="w-full h-64 md:h-80 object-cover"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                  <label className="cursor-pointer px-3 py-1.5 rounded-md bg-[#101010] border border-white/[0.12] text-xs font-mono text-[#EEE9DC] hover:border-white/30 transition-colors uppercase">
                    Replace Image
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleCoverUpload}
                    />
                  </label>
                  <button
                    onClick={() => {
                      setForm((f) => ({ ...f, coverImage: '' }));
                      setSavingState('unsaved');
                    }}
                    className="px-3 py-1.5 rounded-md bg-red-950/80 border border-red-800/40 text-xs font-mono text-red-300 hover:bg-red-900/80 transition-colors uppercase"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center h-32 cursor-pointer border border-dashed border-white/[0.08] hover:border-white/[0.16] bg-[#101010]/30 hover:bg-[#101010]/60 rounded-sm transition-all group">
                {imgUploading ? (
                  <span className="text-xs font-mono text-[#AAA394] animate-pulse">
                    Uploading image to ImageKit…
                  </span>
                ) : (
                  <div className="text-center">
                    <span className="text-xs font-mono tracking-wider text-[#AAA394] group-hover:text-[#EEE9DC] transition-colors block uppercase">
                      + Add Cover Image
                    </span>
                    <span className="text-[10px] text-[#AAA394]/40 mt-1 block">
                      Recommended 1600 × 900 · Max 8MB
                    </span>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleCoverUpload}
                />
              </label>
            )}
          </div>

          {/* Minimal Formatting Toolbar */}
          <MinimalToolbar />

          {/* Body Content Editor */}
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            onInput={() => {
              const html = editorRef.current?.innerHTML || '';
              setContent(html);
              setSavingState('unsaved');
            }}
            className="editorial-canvas min-h-[500px] outline-none text-[#EEE9DC]"
            data-placeholder="Start writing your story…"
          />
        </main>

        {/* Slide-Out Metadata Drawer */}
        <AnimatePresence>
          {showSettings && (
            <motion.aside
              initial={{ x: '100%', opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: '100%', opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="fixed top-16 right-0 bottom-0 w-80 bg-[#101010] border-l border-white/[0.08] z-40 p-6 overflow-y-auto shadow-2xl"
            >
              <div className="flex items-center justify-between pb-4 border-b border-white/[0.08] mb-6">
                <h3 className="text-xs font-mono font-semibold tracking-[0.2em] text-[#EEE9DC] uppercase">
                  Story Settings
                </h3>
                <button
                  onClick={() => setShowSettings(false)}
                  className="text-xs font-mono text-[#AAA394] hover:text-[#EEE9DC]"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-6">
                {/* Slug */}
                <div>
                  <label className="text-[10px] font-mono tracking-widest text-[#AAA394] uppercase block mb-2">
                    URL Slug
                  </label>
                  <input
                    type="text"
                    value={form.slug}
                    onChange={(e) => {
                      setForm((f) => ({ ...f, slug: e.target.value }));
                      setSavingState('unsaved');
                    }}
                    placeholder="url-slug"
                    className="w-full bg-[#141414] border border-white/[0.08] rounded-md px-3 py-2 text-xs text-[#EEE9DC] focus:outline-none focus:border-white/20 transition-colors font-mono"
                  />
                  <p className="text-[10px] font-mono text-[#AAA394]/50 mt-1 truncate">
                    /journal/{form.slug || '…'}
                  </p>
                </div>

                {/* Estimated Reading Time */}
                <div>
                  <label className="text-[10px] font-mono tracking-widest text-[#AAA394] uppercase block mb-2">
                    Read Time
                  </label>
                  <input
                    type="text"
                    value={form.readTime}
                    onChange={(e) => {
                      setForm((f) => ({ ...f, readTime: e.target.value }));
                      setSavingState('unsaved');
                    }}
                    placeholder="e.g. 5 MIN READ"
                    className="w-full bg-[#141414] border border-white/[0.08] rounded-md px-3 py-2 text-xs text-[#EEE9DC] focus:outline-none focus:border-white/20 transition-colors font-mono"
                  />
                  <p className="text-[10px] font-mono text-[#AAA394]/50 mt-1">
                    Leave blank to auto-calculate from word count.
                  </p>
                </div>

                {/* Tags */}
                <div>
                  <label className="text-[10px] font-mono tracking-widest text-[#AAA394] uppercase block mb-2">
                    Tags
                  </label>
                  <input
                    type="text"
                    value={form.tags}
                    onChange={(e) => {
                      setForm((f) => ({ ...f, tags: e.target.value }));
                      setSavingState('unsaved');
                    }}
                    placeholder="innovation, tech, founders"
                    className="w-full bg-[#141414] border border-white/[0.08] rounded-md px-3 py-2 text-xs text-[#EEE9DC] focus:outline-none focus:border-white/20 transition-colors font-mono"
                  />
                  <p className="text-[10px] font-mono text-[#AAA394]/50 mt-1">
                    Comma separated keywords.
                  </p>
                </div>

                {/* Cover Image URL Manual Override */}
                <div>
                  <label className="text-[10px] font-mono tracking-widest text-[#AAA394] uppercase block mb-2">
                    Cover Image URL
                  </label>
                  <input
                    type="text"
                    value={form.coverImage}
                    onChange={(e) => {
                      setForm((f) => ({ ...f, coverImage: e.target.value }));
                      setSavingState('unsaved');
                    }}
                    placeholder="https://..."
                    className="w-full bg-[#141414] border border-white/[0.08] rounded-md px-3 py-2 text-xs text-[#EEE9DC] focus:outline-none focus:border-white/20 transition-colors font-mono"
                  />
                </div>

                <div className="pt-4 border-t border-white/[0.08]">
                  <button
                    onClick={() => {
                      setShowSettings(false);
                      setShowPublishModal(true);
                    }}
                    className="w-full py-2.5 rounded-md bg-[#C8A15A] text-[#080808] text-xs font-mono font-bold tracking-wider hover:bg-[#d8b068] transition-colors uppercase"
                  >
                    {form.published ? 'UPDATE STORY' : 'PUBLISH STORY'}
                  </button>
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      {/* Editorial Content Typography Styles */}
      <style>{`
        .editorial-canvas:empty:before {
          content: attr(data-placeholder);
          color: #38332B;
          pointer-events: none;
        }
        .editorial-canvas {
          font-size: 1.125rem;
          line-height: 1.85;
          color: #D6D0C4;
          font-weight: 300;
        }
        .editorial-canvas p {
          margin-bottom: 1.6em;
        }
        .editorial-canvas h2 {
          font-size: 1.75rem;
          font-weight: 500;
          color: #EEE9DC;
          margin-top: 2.2em;
          margin-bottom: 0.6em;
          letter-spacing: -0.01em;
        }
        .editorial-canvas h3 {
          font-size: 1.35rem;
          font-weight: 500;
          color: #EEE9DC;
          margin-top: 1.8em;
          margin-bottom: 0.5em;
        }
        .editorial-canvas blockquote {
          border-left: 2px solid #C8A15A;
          padding-left: 1.5em;
          margin: 2em 0;
          color: #AAA394;
          font-style: italic;
          font-size: 1.15rem;
        }
        .editorial-canvas a {
          color: #C8A15A;
          text-decoration: underline;
          text-underline-offset: 3px;
        }
        .editorial-canvas code {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 4px;
          padding: 0.15em 0.4em;
          font-family: monospace;
          font-size: 0.9em;
          color: #EEE9DC;
        }
        .editorial-canvas pre {
          background: #101010;
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 4px;
          padding: 1.25em 1.5em;
          overflow-x: auto;
          margin: 2em 0;
          font-family: monospace;
          font-size: 0.9rem;
          color: #EEE9DC;
        }
        .editorial-canvas ul {
          list-style: disc;
          padding-left: 1.5em;
          margin-bottom: 1.6em;
        }
        .editorial-canvas ol {
          list-style: decimal;
          padding-left: 1.5em;
          margin-bottom: 1.6em;
        }
        .editorial-canvas li {
          margin-bottom: 0.5em;
        }
        .editorial-canvas img {
          max-width: 100%;
          border-radius: 2px;
          margin: 2.5em 0;
          border: 1px solid rgba(255, 255, 255, 0.08);
        }
        .editorial-canvas hr {
          border: none;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          margin: 2.5em 0;
        }
      `}</style>
    </div>
  );
}
