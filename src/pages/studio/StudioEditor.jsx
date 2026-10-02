import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  createPost,
  updatePost,
  getPost,
  uploadImage,
  slugify,
} from '../../lib/blog/api';
import {
  normalizeArticle,
  createEmptyBlock,
  calculateReadingTime,
  blocksToHtml,
} from '../../lib/blog/normalize';

// Available block types for the slash command menu
const BLOCK_COMMANDS = [
  { type: 'paragraph', label: 'Text', desc: 'Plain editorial paragraph', icon: '¶' },
  { type: 'heading', level: 1, label: 'Heading 1', desc: 'Large section title', icon: 'H1' },
  { type: 'heading', level: 2, label: 'Heading 2', desc: 'Medium section title', icon: 'H2' },
  { type: 'heading', level: 3, label: 'Heading 3', desc: 'Small subsection title', icon: 'H3' },
  { type: 'quote', label: 'Quote', desc: 'Editorial pull quote', icon: '“' },
  { type: 'image', label: 'Image', desc: 'ImageKit uploaded photo', icon: '🖼' },
  { type: 'bullet_list', label: 'Bullet List', desc: 'Unordered bullet points', icon: '•' },
  { type: 'numbered_list', label: 'Numbered List', desc: 'Sequential numbered steps', icon: '1.' },
  { type: 'callout', label: 'Callout', desc: 'Highlighted editorial box', icon: '✦' },
  { type: 'code', label: 'Code Block', desc: 'Code snippet with syntax frame', icon: '<>' },
  { type: 'video', label: 'Video', desc: 'YouTube or Vimeo embed', icon: '▶' },
  { type: 'divider', label: 'Divider', desc: 'Subtle hairline section break', icon: '—' },
];

export default function StudioEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  // Core Article State
  const [currentId, setCurrentId] = useState(id || null);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [coverImage, setCoverImage] = useState(null);
  const [slug, setSlug] = useState('');
  const [tags, setTags] = useState('');
  const [status, setStatus] = useState('draft'); // 'draft' | 'published' | 'hidden'
  const [blocks, setBlocks] = useState([createEmptyBlock('paragraph')]);

  // UI & Lifecycle States
  const [loading, setLoading] = useState(isEditing);
  const [savingState, setSavingState] = useState('saved'); // 'saved' | 'saving' | 'unsaved' | 'failed'
  const [lastSaved, setLastSaved] = useState(null);
  const [toastMessage, setToastMessage] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [slashMenu, setSlashMenu] = useState(null); // { blockIndex, query, selectedIndex }

  // Refs for Concurrency & Autosave
  const saveSeq = useRef(0);
  const isDirty = useRef(false);
  const autoSaveTimer = useRef(null);
  const titleTextareaRef = useRef(null);
  const coverFileInputRef = useRef(null);

  const toast = useCallback((msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  }, []);

  // Compute live reading time
  const readingTime = calculateReadingTime(blocks, title, subtitle);

  // Auto-resize title textarea
  const adjustTitleHeight = () => {
    if (titleTextareaRef.current) {
      titleTextareaRef.current.style.height = 'auto';
      titleTextareaRef.current.style.height = `${titleTextareaRef.current.scrollHeight}px`;
    }
  };

  // Load article if editing existing ID
  useEffect(() => {
    if (!sessionStorage.getItem('rise_studio_pass')) {
      navigate('/studio/gate', { replace: true });
      return;
    }

    if (!isEditing) {
      setLoading(false);
      return;
    }

    setLoading(true);
    getPost(id)
      .then((data) => {
        const post = normalizeArticle(data.post);
        if (!post) throw new Error('Article empty');

        setCurrentId(post._id);
        setTitle(post.title || '');
        setSubtitle(post.excerpt || post.subtitle || '');
        setCoverImage(post.coverImage || null);
        setSlug(post.slug || '');
        setTags((post.tags || []).join(', '));
        setStatus(post.status || 'draft');
        setBlocks(post.blocks && post.blocks.length > 0 ? post.blocks : [createEmptyBlock('paragraph')]);
        setSavingState('saved');
        setLastSaved(new Date());
      })
      .catch((err) => {
        console.error('Error loading article:', err);
        toast('Unable to load story from server.');
      })
      .finally(() => setLoading(false));
  }, [id, isEditing, navigate, toast]);

  useEffect(() => {
    adjustTitleHeight();
  }, [title]);

  // Construct current canonical payload
  const buildPayload = useCallback((overrideStatus = null) => {
    const canonicalStatus = overrideStatus || status;
    const finalSlug = slug.trim() || slugify(title.trim() || 'untitled-story');
    const parsedTags = tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    return {
      title: title.trim() || 'Untitled Story',
      subtitle: subtitle.trim(),
      excerpt: subtitle.trim(),
      slug: finalSlug,
      coverImage,
      tags: parsedTags,
      status: canonicalStatus,
      published: canonicalStatus === 'published',
      blocks,
      content: blocksToHtml(blocks),
      readTime: calculateReadingTime(blocks, title, subtitle),
    };
  }, [status, slug, title, subtitle, coverImage, tags, blocks]);

  // Master Save Handler with sequence IDs and race-condition prevention
  const performSave = useCallback(
    async ({ overrideStatus = null, silent = false } = {}) => {
      const thisSeq = ++saveSeq.current;
      setSavingState('saving');

      const payload = buildPayload(overrideStatus);

      try {
        let result;
        if (currentId) {
          result = await updatePost(currentId, payload);
        } else {
          result = await createPost(payload);
          if (result?.post?._id) {
            setCurrentId(result.post._id);
            // Replace URL without reloading page
            window.history.replaceState(null, '', `/studio/editor/${result.post._id}`);
          }
        }

        // Only commit if no newer save was triggered
        if (thisSeq === saveSeq.current) {
          isDirty.current = false;
          setSavingState('saved');
          setLastSaved(new Date());
          if (overrideStatus) {
            setStatus(overrideStatus);
          }
          if (result?.post?.slug) {
            setSlug(result.post.slug);
          }
          if (!silent) {
            toast(
              payload.status === 'published'
                ? 'Story published successfully.'
                : 'Draft saved to RISE Studio.'
            );
          }
        }
        return true;
      } catch (err) {
        console.error('Save failed:', err);
        if (thisSeq === saveSeq.current) {
          setSavingState('failed');
          if (!silent) toast('Save failed. Check network or database connection.');
        }
        return false;
      }
    },
    [buildPayload, currentId, toast]
  );

  // Trigger dirty & debounce autosave
  const markDirty = useCallback(() => {
    isDirty.current = true;
    setSavingState('unsaved');

    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    autoSaveTimer.current = setTimeout(() => {
      if (isDirty.current) {
        performSave({ silent: true });
      }
    }, 2000);
  }, [performSave]);

  // Clean up timer on unmount
  useEffect(() => {
    return () => {
      if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    };
  }, []);

  // Publish button click handler
  const handlePublish = async () => {
    if (!title.trim()) {
      toast('Please provide a story title before publishing.');
      return;
    }
    const hasContent = blocks.some((b) => {
      if (b.type === 'paragraph' || b.type === 'heading' || b.type === 'quote') {
        return Boolean(b.content && b.content.trim());
      }
      if (b.type === 'bullet_list' || b.type === 'numbered_list') {
        return Boolean(b.items && b.items.some((it) => it && it.trim()));
      }
      if (b.type === 'image') return Boolean(b.url);
      if (b.type === 'code') return Boolean(b.code);
      return true;
    });

    if (!hasContent) {
      toast('Story content cannot be empty. Please write some paragraphs.');
      return;
    }

    const ok = await performSave({ overrideStatus: 'published', silent: false });
    if (ok) {
      toast('Story is now LIVE in the RISE Journal!');
    }
  };

  // Cover image upload via ImageKit
  const handleCoverUpload = async (file) => {
    if (!file) return;
    setUploadingCover(true);
    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const base64 = e.target.result;
          const res = await uploadImage(base64, file.name);
          if (res?.url) {
            setCoverImage(res.url);
            markDirty();
            toast('Cover image uploaded.');
          }
        } catch (err) {
          toast(err.message || 'Image upload failed.');
        } finally {
          setUploadingCover(false);
        }
      };
      reader.readAsDataURL(file);
    } catch {
      setUploadingCover(false);
      toast('Failed to process image file.');
    }
  };

  // Block manipulation helpers
  const updateBlock = (index, updates) => {
    setBlocks((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], ...updates };
      return next;
    });
    markDirty();
  };

  const removeBlock = (index) => {
    setBlocks((prev) => {
      if (prev.length <= 1) {
        return [createEmptyBlock('paragraph')];
      }
      return prev.filter((_, i) => i !== index);
    });
    markDirty();
  };

  const moveBlock = (index, direction) => {
    setBlocks((prev) => {
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= prev.length) return prev;
      const next = [...prev];
      const temp = next[index];
      next[index] = next[targetIndex];
      next[targetIndex] = temp;
      return next;
    });
    markDirty();
  };

  const duplicateBlock = (index) => {
    setBlocks((prev) => {
      const blockToClone = prev[index];
      const clone = {
        ...blockToClone,
        id: 'b_' + Math.random().toString(36).substring(2, 9),
      };
      const next = [...prev];
      next.splice(index + 1, 0, clone);
      return next;
    });
    markDirty();
  };

  const insertBlockAfter = useCallback((index, type = 'paragraph', props = {}) => {
    const newBlock = createEmptyBlock(type, props);
    setBlocks((prev) => {
      const next = [...prev];
      next.splice(index + 1, 0, newBlock);
      return next;
    });
    setSlashMenu(null);
    markDirty();
  }, [markDirty]);

  // Keyboard navigation for Slash Command Menu
  useEffect(() => {
    if (!slashMenu) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSlashMenu(null);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSlashMenu((prev) => ({
          ...prev,
          selectedIndex: (prev.selectedIndex + 1) % BLOCK_COMMANDS.length,
        }));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSlashMenu((prev) => ({
          ...prev,
          selectedIndex:
            (prev.selectedIndex - 1 + BLOCK_COMMANDS.length) % BLOCK_COMMANDS.length,
        }));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const cmd = BLOCK_COMMANDS[slashMenu.selectedIndex];
        if (cmd) {
          const targetIndex = slashMenu.blockIndex;
          // If current block is empty paragraph, transform it; else insert after
          const currentB = blocks[targetIndex];
          if (currentB && currentB.type === 'paragraph' && !currentB.content.trim()) {
            setBlocks((prev) => {
              const next = [...prev];
              next[targetIndex] = createEmptyBlock(cmd.type, { level: cmd.level });
              return next;
            });
          } else {
            insertBlockAfter(targetIndex, cmd.type, { level: cmd.level });
          }
          setSlashMenu(null);
          markDirty();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [slashMenu, blocks, markDirty, insertBlockAfter]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080808] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 rounded-full border-2 border-[#C8A15A]/30 border-t-[#C8A15A] animate-spin" />
          <p className="text-xs font-mono tracking-widest text-[#AAA394] uppercase">
            Opening editorial studio…
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080808] text-[#EEE9DC] selection:bg-[#C8A15A]/20 selection:text-[#EEE9DC]">
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-[600] px-4 py-2 bg-[#141414] border border-white/[0.1] text-xs font-mono tracking-wider text-[#EEE9DC] rounded shadow-2xl flex items-center gap-2"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#C8A15A]" />
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Editorial Bar */}
      <header className="sticky top-0 z-[150] bg-[#080808]/95 backdrop-blur border-b border-white/[0.08] px-4 sm:px-8 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          {/* Left: Back & Breadcrumb */}
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to="/studio"
              className="text-xs font-mono uppercase tracking-widest text-[#AAA394] hover:text-[#EEE9DC] transition-colors flex items-center gap-1.5 flex-shrink-0"
            >
              <span>←</span>
              <span className="hidden sm:inline">RISE STUDIO</span>
              <span className="sm:hidden">STUDIO</span>
            </Link>

            <span className="text-white/20">/</span>

            {/* Autosave Status Pill */}
            <div className="flex items-center gap-2 text-xs font-mono">
              {savingState === 'saving' && (
                <span className="text-[#C8A15A] flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C8A15A] animate-pulse" />
                  Saving…
                </span>
              )}
              {savingState === 'saved' && (
                <span className="text-[#AAA394]/60 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500/60" />
                  Saved {lastSaved ? `· ${lastSaved.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : ''}
                </span>
              )}
              {savingState === 'unsaved' && (
                <span className="text-[#AAA394]/70 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500/60" />
                  Unsaved changes
                </span>
              )}
              {savingState === 'failed' && (
                <button
                  onClick={() => performSave({ silent: false })}
                  className="text-red-400 hover:underline flex items-center gap-1.5"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                  Save failed · Retry
                </button>
              )}
            </div>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-2.5 sm:gap-3 flex-shrink-0">
            {/* Settings Toggle */}
            <button
              onClick={() => setShowSettings(!showSettings)}
              className={`px-3 py-1.5 rounded text-xs font-mono tracking-wider transition-colors border ${
                showSettings
                  ? 'bg-white/[0.1] text-[#EEE9DC] border-white/20'
                  : 'text-[#AAA394] hover:text-[#EEE9DC] border-transparent hover:border-white/[0.08]'
              }`}
            >
              Settings
            </button>

            {/* Preview Button */}
            {currentId && (
              <Link
                to={`/studio/preview/${currentId}`}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded border border-white/[0.08] hover:border-white/20 text-xs font-mono tracking-wider text-[#AAA394] hover:text-[#EEE9DC] transition-colors hidden sm:inline-flex items-center gap-1"
              >
                Preview ↗
              </Link>
            )}

            {/* Save Draft */}
            <button
              onClick={() => performSave({ overrideStatus: 'draft', silent: false })}
              className="px-3.5 py-1.5 rounded border border-white/[0.1] hover:border-white/20 text-xs font-mono tracking-wider text-[#EEE9DC] bg-[#141414] hover:bg-[#181818] transition-colors uppercase"
            >
              Save Draft
            </button>

            {/* Publish Button */}
            <button
              onClick={handlePublish}
              className="px-4 py-1.5 rounded bg-[#C8A15A] hover:bg-[#d8b068] text-[#080808] text-xs font-mono tracking-wider uppercase font-semibold transition-colors"
            >
              {status === 'published' ? 'Update & Publish' : 'Publish'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Studio Editor Workspace */}
      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Cover Image Section */}
        <div className="mb-10">
          {coverImage ? (
            <div className="relative group rounded-md overflow-hidden border border-white/[0.08] bg-[#101010] max-h-[460px]">
              <img
                src={coverImage}
                alt="Story cover"
                className="w-full h-auto object-cover max-h-[460px]"
              />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => coverFileInputRef.current?.click()}
                  className="px-3.5 py-1.5 rounded bg-[#101010] border border-white/20 text-xs font-mono uppercase tracking-wider text-[#EEE9DC] hover:border-[#C8A15A] transition-colors"
                >
                  Replace Cover
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCoverImage(null);
                    markDirty();
                  }}
                  className="px-3.5 py-1.5 rounded bg-red-950/80 border border-red-800/40 text-xs font-mono uppercase tracking-wider text-red-300 hover:bg-red-900 transition-colors"
                >
                  Remove
                </button>
              </div>
            </div>
          ) : (
            <div
              onClick={() => coverFileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files?.[0];
                if (file) handleCoverUpload(file);
              }}
              className="border border-dashed border-white/[0.12] hover:border-[#C8A15A]/40 rounded-md p-8 text-center cursor-pointer transition-colors bg-[#101010]/30 hover:bg-[#101010]/60 group"
            >
              <input
                ref={coverFileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleCoverUpload(file);
                }}
              />
              {uploadingCover ? (
                <div className="flex items-center justify-center gap-2 text-xs font-mono text-[#C8A15A]">
                  <span className="w-2 h-2 rounded-full bg-[#C8A15A] animate-ping" />
                  Uploading cover to ImageKit…
                </div>
              ) : (
                <div>
                  <p className="text-xs font-mono uppercase tracking-widest text-[#AAA394] group-hover:text-[#EEE9DC] transition-colors">
                    + Add a cinematic cover image
                  </p>
                  <span className="text-[10px] font-mono text-[#AAA394]/40 mt-1 block">
                    Supports high-resolution PNG, JPG, WebP via ImageKit
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Title & Subtitle Area */}
        <div className="mb-8">
          <textarea
            ref={titleTextareaRef}
            rows={1}
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              markDirty();
            }}
            placeholder="Story Title…"
            className="w-full bg-transparent resize-none overflow-hidden text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#EEE9DC] placeholder-[#AAA394]/30 focus:outline-none leading-tight border-none p-0"
          />

          <input
            type="text"
            value={subtitle}
            onChange={(e) => {
              setSubtitle(e.target.value);
              markDirty();
            }}
            placeholder="Add an editorial subtitle or excerpt…"
            className="w-full bg-transparent text-base sm:text-lg text-[#AAA394] placeholder-[#AAA394]/30 focus:outline-none mt-3 border-none p-0 font-light"
          />

          <div className="flex items-center gap-3 text-xs font-mono text-[#AAA394]/50 tracking-wider mt-4 pb-6 border-b border-white/[0.06]">
            <span>{readingTime}</span>
            <span>·</span>
            <span>Type "/" for block commands</span>
          </div>
        </div>

        {/* Structured Canonical Block Editor */}
        <div className="space-y-6">
          {blocks.map((block, index) => (
            <div
              key={block.id || index}
              className="group relative rounded px-2 -mx-2 transition-colors hover:bg-white/[0.01]"
            >
              {/* Floating Side Block Toolbar (appears on hover) */}
              <div className="absolute -left-12 top-1.5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 z-20">
                <button
                  type="button"
                  title="Move Up"
                  disabled={index === 0}
                  onClick={() => moveBlock(index, -1)}
                  className="w-5 h-5 rounded flex items-center justify-center bg-[#141414] border border-white/[0.08] text-[10px] text-[#AAA394] hover:text-[#EEE9DC] disabled:opacity-20"
                >
                  ↑
                </button>
                <button
                  type="button"
                  title="Move Down"
                  disabled={index === blocks.length - 1}
                  onClick={() => moveBlock(index, 1)}
                  className="w-5 h-5 rounded flex items-center justify-center bg-[#141414] border border-white/[0.08] text-[10px] text-[#AAA394] hover:text-[#EEE9DC] disabled:opacity-20"
                >
                  ↓
                </button>
                <button
                  type="button"
                  title="Duplicate Block"
                  onClick={() => duplicateBlock(index)}
                  className="w-5 h-5 rounded flex items-center justify-center bg-[#141414] border border-white/[0.08] text-[10px] text-[#AAA394] hover:text-[#C8A15A]"
                >
                  ⧉
                </button>
                <button
                  type="button"
                  title="Delete Block"
                  onClick={() => removeBlock(index)}
                  className="w-5 h-5 rounded flex items-center justify-center bg-[#141414] border border-white/[0.08] text-[10px] text-[#AAA394] hover:text-red-400"
                >
                  ✕
                </button>
              </div>

              {/* Block Component by Type */}
              {block.type === 'heading' && (
                <div>
                  <input
                    type="text"
                    value={block.content || ''}
                    onChange={(e) => updateBlock(index, { content: e.target.value })}
                    placeholder={`Heading ${block.level || 2}…`}
                    className={`w-full bg-transparent text-[#EEE9DC] placeholder-[#AAA394]/30 focus:outline-none font-bold tracking-tight ${
                      block.level === 1
                        ? 'text-2xl sm:text-3xl mt-6 mb-2'
                        : block.level === 3
                        ? 'text-lg sm:text-xl mt-4 mb-2'
                        : 'text-xl sm:text-2xl mt-5 mb-2'
                    }`}
                  />
                </div>
              )}

              {block.type === 'paragraph' && (
                <div>
                  <textarea
                    rows={2}
                    value={block.content || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      updateBlock(index, { content: val });
                      if (val === '/') {
                        setSlashMenu({ blockIndex: index, query: '', selectedIndex: 0 });
                      } else if (slashMenu && !val.includes('/')) {
                        setSlashMenu(null);
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey && !slashMenu) {
                        e.preventDefault();
                        insertBlockAfter(index, 'paragraph');
                      }
                    }}
                    placeholder="Write your story… Type '/' for commands"
                    className="w-full bg-transparent resize-y text-[17px] sm:text-[18px] text-[#C8BFAE] placeholder-[#AAA394]/25 focus:outline-none leading-[1.85] font-normal"
                  />
                </div>
              )}

              {block.type === 'quote' && (
                <div className="pl-6 border-l-2 border-[#C8A15A] my-4">
                  <textarea
                    rows={2}
                    value={block.content || ''}
                    onChange={(e) => updateBlock(index, { content: e.target.value })}
                    placeholder="Enter pull quote…"
                    className="w-full bg-transparent resize-none text-xl sm:text-2xl italic font-serif text-[#EEE9DC] placeholder-[#AAA394]/30 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={block.citation || ''}
                    onChange={(e) => updateBlock(index, { citation: e.target.value })}
                    placeholder="— Citation / Author (optional)"
                    className="w-full bg-transparent text-xs font-mono uppercase tracking-wider text-[#AAA394] placeholder-[#AAA394]/30 focus:outline-none mt-2"
                  />
                </div>
              )}

              {block.type === 'image' && (
                <div className="my-4 p-4 rounded-md border border-white/[0.08] bg-[#101010]">
                  {block.url ? (
                    <div>
                      <img
                        src={block.url}
                        alt={block.alt || 'Story block'}
                        className="w-full h-auto max-h-[500px] object-cover rounded mb-3"
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={block.caption || ''}
                          onChange={(e) => updateBlock(index, { caption: e.target.value })}
                          placeholder="Caption (optional)…"
                          className="bg-[#141414] border border-white/[0.08] rounded px-3 py-1.5 text-xs text-[#EEE9DC] font-mono focus:outline-none"
                        />
                        <input
                          type="text"
                          value={block.alt || ''}
                          onChange={(e) => updateBlock(index, { alt: e.target.value })}
                          placeholder="Alt text (for accessibility)…"
                          className="bg-[#141414] border border-white/[0.08] rounded px-3 py-1.5 text-xs text-[#EEE9DC] font-mono focus:outline-none"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-6">
                      <input
                        type="file"
                        accept="image/*"
                        id={`block-img-${index}`}
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const reader = new FileReader();
                          reader.onload = async (ev) => {
                            try {
                              const res = await uploadImage(ev.target.result, file.name);
                              if (res?.url) {
                                updateBlock(index, { url: res.url, fileId: res.fileId });
                                toast('Image uploaded to ImageKit.');
                              }
                            } catch (err) {
                              toast(err.message || 'Image upload failed');
                            }
                          };
                          reader.readAsDataURL(file);
                        }}
                      />
                      <label
                        htmlFor={`block-img-${index}`}
                        className="cursor-pointer text-xs font-mono uppercase tracking-wider text-[#C8A15A] border border-[#C8A15A]/30 px-4 py-2 rounded inline-block hover:bg-[#C8A15A] hover:text-[#080808] transition-colors"
                      >
                        Upload Image via ImageKit
                      </label>
                      <p className="text-[10px] font-mono text-[#AAA394]/40 mt-2">
                        Or paste external image URL below
                      </p>
                      <input
                        type="url"
                        placeholder="https://..."
                        onBlur={(e) => {
                          if (e.target.value) {
                            updateBlock(index, { url: e.target.value });
                          }
                        }}
                        className="mt-2 w-full max-w-md mx-auto bg-[#141414] border border-white/[0.08] rounded px-3 py-1 text-xs text-[#EEE9DC] font-mono focus:outline-none"
                      />
                    </div>
                  )}
                </div>
              )}

              {block.type === 'video' && (
                <div className="my-4 p-4 rounded-md border border-white/[0.08] bg-[#101010]">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-[#C8A15A] block mb-2">
                    Video URL (YouTube or Vimeo)
                  </label>
                  <input
                    type="url"
                    value={block.url || ''}
                    onChange={(e) => updateBlock(index, { url: e.target.value })}
                    placeholder="https://www.youtube.com/watch?v=... or https://vimeo.com/..."
                    className="w-full bg-[#141414] border border-white/[0.08] rounded px-3 py-2 text-xs text-[#EEE9DC] font-mono focus:outline-none focus:border-white/20"
                  />
                </div>
              )}

              {block.type === 'bullet_list' && (
                <div className="my-4 pl-2 space-y-2">
                  {(block.items || ['']).map((item, itemIdx) => (
                    <div key={itemIdx} className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#C8A15A] flex-shrink-0" />
                      <input
                        type="text"
                        value={item}
                        onChange={(e) => {
                          const nextItems = [...(block.items || [])];
                          nextItems[itemIdx] = e.target.value;
                          updateBlock(index, { items: nextItems });
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            const nextItems = [...(block.items || [])];
                            nextItems.splice(itemIdx + 1, 0, '');
                            updateBlock(index, { items: nextItems });
                          } else if (e.key === 'Backspace' && !item && block.items.length > 1) {
                            e.preventDefault();
                            const nextItems = block.items.filter((_, i) => i !== itemIdx);
                            updateBlock(index, { items: nextItems });
                          }
                        }}
                        placeholder="List item…"
                        className="flex-1 bg-transparent text-[17px] text-[#C8BFAE] focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
              )}

              {block.type === 'numbered_list' && (
                <div className="my-4 pl-2 space-y-2">
                  {(block.items || ['']).map((item, itemIdx) => (
                    <div key={itemIdx} className="flex items-center gap-2">
                      <span className="text-xs font-mono text-[#C8A15A] w-5 flex-shrink-0">
                        {String(itemIdx + 1).padStart(2, '0')}.
                      </span>
                      <input
                        type="text"
                        value={item}
                        onChange={(e) => {
                          const nextItems = [...(block.items || [])];
                          nextItems[itemIdx] = e.target.value;
                          updateBlock(index, { items: nextItems });
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            const nextItems = [...(block.items || [])];
                            nextItems.splice(itemIdx + 1, 0, '');
                            updateBlock(index, { items: nextItems });
                          } else if (e.key === 'Backspace' && !item && block.items.length > 1) {
                            e.preventDefault();
                            const nextItems = block.items.filter((_, i) => i !== itemIdx);
                            updateBlock(index, { items: nextItems });
                          }
                        }}
                        placeholder="List item…"
                        className="flex-1 bg-transparent text-[17px] text-[#C8BFAE] focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
              )}

              {block.type === 'code' && (
                <div className="my-4 rounded-md overflow-hidden border border-white/[0.08] bg-[#0C0C0C]">
                  <div className="px-4 py-1.5 bg-[#141414] border-b border-white/[0.06] flex items-center justify-between">
                    <input
                      type="text"
                      value={block.language || 'javascript'}
                      onChange={(e) => updateBlock(index, { language: e.target.value })}
                      placeholder="language (e.g. javascript, python)"
                      className="bg-transparent text-[10px] font-mono uppercase tracking-widest text-[#C8A15A] focus:outline-none"
                    />
                  </div>
                  <textarea
                    rows={4}
                    value={block.code || ''}
                    onChange={(e) => updateBlock(index, { code: e.target.value })}
                    placeholder="// write or paste code here..."
                    className="w-full p-4 bg-transparent font-mono text-xs leading-relaxed text-[#EEE9DC] focus:outline-none resize-y"
                  />
                </div>
              )}

              {block.type === 'callout' && (
                <div className="my-4 p-4 rounded-md border-l-2 border-[#C8A15A] bg-[#141414] border border-white/[0.06]">
                  <input
                    type="text"
                    value={block.title || ''}
                    onChange={(e) => updateBlock(index, { title: e.target.value })}
                    placeholder="Callout Title (optional)…"
                    className="w-full bg-transparent text-xs font-mono uppercase tracking-wider text-[#EEE9DC] font-semibold focus:outline-none mb-2"
                  />
                  <textarea
                    rows={2}
                    value={block.content || ''}
                    onChange={(e) => updateBlock(index, { content: e.target.value })}
                    placeholder="Callout text…"
                    className="w-full bg-transparent resize-none text-[15px] text-[#C8BFAE] focus:outline-none leading-relaxed"
                  />
                </div>
              )}

              {block.type === 'divider' && (
                <div className="my-8 py-2 flex items-center justify-center gap-2">
                  <span className="h-px flex-1 bg-white/[0.08]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C8A15A]/60" />
                  <span className="h-px flex-1 bg-white/[0.08]" />
                </div>
              )}

              {/* Slash Command Autocomplete Popover */}
              {slashMenu && slashMenu.blockIndex === index && (
                <div className="absolute left-0 top-full mt-1 z-50 w-72 rounded-md bg-[#101010] border border-white/[0.1] shadow-2xl overflow-hidden py-1 max-h-80 overflow-y-auto">
                  <div className="px-3 py-1.5 border-b border-white/[0.06] text-[10px] font-mono uppercase tracking-wider text-[#AAA394]/60">
                    Insert Block
                  </div>
                  {BLOCK_COMMANDS.map((cmd, cmdIdx) => (
                    <button
                      key={cmd.label}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        const currentB = blocks[index];
                        if (currentB && currentB.type === 'paragraph' && !currentB.content.trim()) {
                          setBlocks((prev) => {
                            const next = [...prev];
                            next[index] = createEmptyBlock(cmd.type, { level: cmd.level });
                            return next;
                          });
                        } else {
                          insertBlockAfter(index, cmd.type, { level: cmd.level });
                        }
                        setSlashMenu(null);
                        markDirty();
                      }}
                      className={`w-full text-left px-3 py-2 flex items-center gap-3 transition-colors ${
                        slashMenu.selectedIndex === cmdIdx
                          ? 'bg-[#181818] text-[#EEE9DC]'
                          : 'text-[#AAA394] hover:bg-[#141414] hover:text-[#EEE9DC]'
                      }`}
                    >
                      <span className="font-mono text-xs text-[#C8A15A] w-5 text-center flex-shrink-0">
                        {cmd.icon}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-mono font-medium">{cmd.label}</div>
                        <div className="text-[10px] text-[#AAA394]/60 truncate font-mono">
                          {cmd.desc}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}

          {/* Add Block Button at Bottom */}
          <div className="pt-6 border-t border-white/[0.06] flex items-center justify-center">
            <button
              type="button"
              onClick={() => insertBlockAfter(blocks.length - 1, 'paragraph')}
              className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#AAA394] hover:text-[#C8A15A] transition-colors py-2 px-4 rounded border border-white/[0.08] hover:border-[#C8A15A]/30 bg-[#101010]"
            >
              <span>+ Add Block</span>
            </button>
          </div>
        </div>
      </div>

      {/* Story Settings Drawer */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[500] bg-black/70 backdrop-blur-sm flex justify-end"
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="w-full max-w-md bg-[#101010] border-l border-white/[0.08] h-full overflow-y-auto p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-white/[0.08] mb-6">
                  <h3 className="text-xs font-mono font-semibold tracking-widest uppercase text-[#EEE9DC]">
                    Story Settings
                  </h3>
                  <button
                    onClick={() => setShowSettings(false)}
                    className="text-xs font-mono text-[#AAA394] hover:text-[#EEE9DC]"
                  >
                    ✕ CLOSE
                  </button>
                </div>

                <div className="space-y-6">
                  {/* Status Toggle */}
                  <div>
                    <label className="text-[10px] font-mono uppercase tracking-wider text-[#AAA394] block mb-2">
                      Publication Status
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {['draft', 'published', 'hidden'].map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => {
                            setStatus(st);
                            markDirty();
                          }}
                          className={`py-2 text-xs font-mono uppercase tracking-wider rounded border transition-colors ${
                            status === st
                              ? 'bg-[#C8A15A]/20 border-[#C8A15A] text-[#C8A15A]'
                              : 'bg-[#141414] border-white/[0.08] text-[#AAA394] hover:text-[#EEE9DC]'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Slug Input */}
                  <div>
                    <label className="text-[10px] font-mono uppercase tracking-wider text-[#AAA394] block mb-2">
                      Custom URL Slug
                    </label>
                    <input
                      type="text"
                      value={slug}
                      onChange={(e) => {
                        setSlug(slugify(e.target.value));
                        markDirty();
                      }}
                      placeholder={slugify(title || 'story-slug')}
                      className="w-full bg-[#141414] border border-white/[0.08] rounded px-3 py-2 text-xs text-[#EEE9DC] font-mono focus:outline-none focus:border-white/20"
                    />
                    <span className="text-[10px] font-mono text-[#AAA394]/50 mt-1 block truncate">
                      Public path: /journal/{slug || slugify(title || 'story')}
                    </span>
                  </div>

                  {/* Tags */}
                  <div>
                    <label className="text-[10px] font-mono uppercase tracking-wider text-[#AAA394] block mb-2">
                      Tags (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={tags}
                      onChange={(e) => {
                        setTags(e.target.value);
                        markDirty();
                      }}
                      placeholder="startup, innovation, funding"
                      className="w-full bg-[#141414] border border-white/[0.08] rounded px-3 py-2 text-xs text-[#EEE9DC] font-mono focus:outline-none focus:border-white/20"
                    />
                  </div>

                  {/* Reading Time */}
                  <div className="p-4 rounded border border-white/[0.06] bg-[#141414]">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[#AAA394] block mb-1">
                      Computed Read Time
                    </span>
                    <span className="text-sm font-mono text-[#EEE9DC]">{readingTime}</span>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-white/[0.08] flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowSettings(false)}
                  className="px-4 py-2 rounded bg-[#C8A15A] text-[#080808] text-xs font-mono uppercase font-semibold tracking-wider hover:bg-[#d8b068] transition-colors"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
