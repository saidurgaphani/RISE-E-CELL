import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  createPost,
  updatePost,
  getPost,
  uploadImage,
  deleteImage,
  slugify,
} from '../../lib/blog/api';
import {
  normalizeArticle,
  calculateReadingTime,
  blocksToHtml,
  JOURNAL_CATEGORIES,
} from '../../lib/blog/normalize';
import {
  parseHtmlToBlocks,
  processClipboardData,
  sanitizeInlineHtml,
} from '../../lib/blog/clipboardParser';

export default function StudioEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  // Article Metadata State
  const [currentId, setCurrentId] = useState(id || null);
  const currentIdRef = useRef(id || null);
  useEffect(() => {
    currentIdRef.current = currentId;
  }, [currentId]);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [category, setCategory] = useState('INNOVATION');
  const [coverImage, setCoverImage] = useState(null); // { url, fileId, alt }
  const [slug, setSlug] = useState('');
  const [tags, setTags] = useState('');
  const [status, setStatus] = useState('draft'); // 'draft' | 'published' | 'hidden'
  const [publishedAt, setPublishedAt] = useState(new Date().toISOString()); // Post date — defaults to now

  // UI & Lifecycle State
  const [loading, setLoading] = useState(isEditing);
  const [initialBodyHtml, setInitialBodyHtml] = useState(null);
  const [savingState, setSavingState] = useState('saved'); // 'saved' | 'saving' | 'unsaved' | 'failed'
  const [lastSaved, setLastSaved] = useState(null);
  const [toastMessage, setToastMessage] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [showCategoryMenu, setShowCategoryMenu] = useState(false);
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingBodyImage, setUploadingBodyImage] = useState(false);

  // Active Toolbar Format State
  const [activeFormats, setActiveFormats] = useState({
    bold: false,
    italic: false,
    underline: false,
    strikeThrough: false,
    h1: false,
    h2: false,
    h3: false,
    p: true,
    quote: false,
    bulletList: false,
    numberedList: false,
  });

  // Floating Selection Toolbar
  const [selectionToolbar, setSelectionToolbar] = useState(null); // { top, left }

  // Refs
  const isDirty = useRef(false);
  const saveSeq = useRef(0);
  const autoSaveTimer = useRef(null);
  const titleRef = useRef(null);
  const subtitleRef = useRef(null);
  const bodyRef = useRef(null);
  const coverInputRef = useRef(null);
  const bodyImageInputRef = useRef(null);
  const categoryMenuRef = useRef(null);
  const lastHtmlRef = useRef('');

  const toast = useCallback((msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  }, []);

  // Compute live reading time
  const readingTime = calculateReadingTime(
    parseHtmlToBlocks(lastHtmlRef.current || ''),
    title,
    subtitle
  );

  // Auto-resize title & subtitle textareas
  const autoResize = (el) => {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  };

  // Browser guard against leaving with unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (isDirty.current) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  // Category menu click outside listener
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (categoryMenuRef.current && !categoryMenuRef.current.contains(e.target)) {
        setShowCategoryMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Load existing article on mount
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
        if (!post) throw new Error('Article not found');

        setCurrentId(post._id);
        const loadedTitle = post.title || '';
        setTitle(loadedTitle);
        setSubtitle(post.subtitle || post.excerpt || '');
        setCategory(post.category || 'INNOVATION');
        setCoverImage(post.coverImage || null);
        const computedSlug = slugify(loadedTitle);
        const resolvedSlug = (post.slug && post.slug !== 'untitled' && post.slug !== 'untitled-story')
          ? post.slug
          : (computedSlug || post.slug || '');
        setSlug(resolvedSlug);
        setTags((post.tags || []).join(', '));
        setStatus(post.status || 'draft');
        setPublishedAt(post.publishedAt || post.createdAt || new Date().toISOString());

        // Populate body HTML
        const initialHtml = post.content || (post.blocks ? blocksToHtml(post.blocks) : '');
        lastHtmlRef.current = initialHtml;
        setInitialBodyHtml(initialHtml);
        if (bodyRef.current) {
          bodyRef.current.innerHTML = initialHtml || '<p><br></p>';
        }

        setSavingState('saved');
        setLastSaved(new Date());
      })
      .catch((err) => {
        console.error('Failed to load article:', err);
        toast('Unable to load story.');
      })
      .finally(() => setLoading(false));
  }, [id, isEditing, navigate, toast]);

  // Hydrate body contentEditable canvas once mounted after loading
  useEffect(() => {
    if (!loading && bodyRef.current && initialBodyHtml !== null) {
      bodyRef.current.innerHTML = initialBodyHtml || '<p><br></p>';
    }
  }, [loading, initialBodyHtml]);

  // Adjust title & subtitle textarea heights
  useEffect(() => {
    if (titleRef.current) autoResize(titleRef.current);
    if (subtitleRef.current) autoResize(subtitleRef.current);
  }, [title, subtitle]);

  // Construct complete article payload for save
  const buildPayload = useCallback((overrideStatus = null) => {
    const currentHtml = bodyRef.current ? bodyRef.current.innerHTML : (lastHtmlRef.current || '');
    const canonicalBlocks = parseHtmlToBlocks(currentHtml);
    const canonicalStatus = overrideStatus || status;
    const currentTitle = (titleRef.current ? titleRef.current.value : title).trim();
    const effectiveTitle = currentTitle || 'Untitled Story';
    const titleSlug = slugify(currentTitle);
    let finalSlug = 'untitled-story';
    if (titleSlug && titleSlug !== 'untitled' && titleSlug !== 'untitled-story') {
      finalSlug = titleSlug;
    } else if (slug && slug.trim()) {
      finalSlug = slugify(slug.trim()) || 'untitled-story';
    } else if (titleSlug) {
      finalSlug = titleSlug;
    }
    const parsedTags = typeof tags === 'string'
      ? tags.split(',').map((t) => t.trim()).filter(Boolean)
      : (Array.isArray(tags) ? tags : []);

    return {
      title: effectiveTitle,
      subtitle: subtitle.trim(),
      excerpt: subtitle.trim(),
      category: (category || 'INNOVATION').toUpperCase(),
      slug: finalSlug,
      coverImage,
      tags: parsedTags,
      status: canonicalStatus,
      published: canonicalStatus === 'published',
      publishedAt: publishedAt || new Date().toISOString(),
      blocks: canonicalBlocks,
      content: currentHtml,
      readTime: calculateReadingTime(canonicalBlocks, effectiveTitle, subtitle),
    };
  }, [status, slug, title, subtitle, category, coverImage, tags, publishedAt]);

  // Master Save Function
  const performSave = useCallback(
    async ({ overrideStatus = null, silent = false } = {}) => {
      const thisSeq = ++saveSeq.current;
      setSavingState('saving');

      const payload = buildPayload(overrideStatus);

      try {
        let result;
        const targetId = currentIdRef.current;
        if (targetId) {
          result = await updatePost(targetId, payload);
        } else {
          result = await createPost(payload);
          if (result?.post?._id) {
            currentIdRef.current = result.post._id;
            setCurrentId(result.post._id);
            window.history.replaceState(null, '', `/studio/edit/${result.post._id}`);
          }
        }

        if (thisSeq === saveSeq.current) {
          isDirty.current = false;
          setSavingState('saved');
          setLastSaved(new Date());
          if (overrideStatus) setStatus(overrideStatus);
          if (result?.post?.slug) setSlug(result.post.slug);
          if (!silent) {
            toast(
              payload.status === 'published'
                ? 'Story published to RISE Journal.'
                : 'Draft saved.'
            );
          }
        }
        return true;
      } catch (err) {
        console.error('Save failed:', err);
        if (thisSeq === saveSeq.current) {
          setSavingState('failed');
          if (!silent) toast('Save failed. Check database connection.');
        }
        return false;
      }
    },
    [buildPayload, currentId, toast]
  );

  // Debounced Autosave (1000ms)
  const markDirty = useCallback(() => {
    isDirty.current = true;
    setSavingState('unsaved');

    if (bodyRef.current) {
      lastHtmlRef.current = bodyRef.current.innerHTML;
    }

    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    autoSaveTimer.current = setTimeout(() => {
      if (isDirty.current) {
        performSave({ silent: true });
      }
    }, 1000);
  }, [performSave]);

  useEffect(() => {
    return () => {
      if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    };
  }, []);

  // Update Toolbar Active Formatting Indicators on Cursor/Selection Change
  const updateToolbarStates = useCallback(() => {
    try {
      const isBold = document.queryCommandState('bold');
      const isItalic = document.queryCommandState('italic');
      const isUnderline = document.queryCommandState('underline');
      const isStrike = document.queryCommandState('strikeThrough');
      const isBullet = document.queryCommandState('insertUnorderedList');
      const isNumbered = document.queryCommandState('insertOrderedList');

      // Check current block tag
      let currentBlockTag = 'p';
      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0) {
        let node = selection.anchorNode;
        while (node && node !== bodyRef.current && node !== document.body) {
          if (node.nodeType === Node.ELEMENT_NODE) {
            const tag = node.tagName.toLowerCase();
            if (['h1', 'h2', 'h3', 'blockquote', 'p'].includes(tag)) {
              currentBlockTag = tag;
              break;
            }
          }
          node = node.parentNode;
        }
      }

      setActiveFormats({
        bold: isBold,
        italic: isItalic,
        underline: isUnderline,
        strikeThrough: isStrike,
        h1: currentBlockTag === 'h1',
        h2: currentBlockTag === 'h2',
        h3: currentBlockTag === 'h3',
        p: currentBlockTag === 'p',
        quote: currentBlockTag === 'blockquote',
        bulletList: isBullet,
        numberedList: isNumbered,
      });

      // Update floating selection toolbar position
      if (selection && !selection.isCollapsed && selection.toString().trim()) {
        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        // Only show if selection is within the body
        if (bodyRef.current && bodyRef.current.contains(range.commonAncestorContainer)) {
          setSelectionToolbar({
            top: rect.top - 46,
            left: rect.left + rect.width / 2,
          });
          return;
        }
      }
      setSelectionToolbar(null);
    } catch {
      setSelectionToolbar(null);
    }
  }, []);

  useEffect(() => {
    document.addEventListener('selectionchange', updateToolbarStates);
    return () => document.removeEventListener('selectionchange', updateToolbarStates);
  }, [updateToolbarStates]);

  // Execute Formatting Commands
  const executeCommand = (command, value = null) => {
    if (!bodyRef.current) return;
    bodyRef.current.focus();

    if (command === 'formatBlock') {
      document.execCommand('formatBlock', false, value);
    } else if (command === 'createLink') {
      const url = prompt('Enter link URL (e.g. https://...):');
      if (url) {
        document.execCommand('createLink', false, url);
      }
    } else {
      document.execCommand(command, false, value);
    }

    markDirty();
    updateToolbarStates();
  };

  // Publish Story
  const handlePublish = async () => {
    if (!title.trim()) {
      toast('Story must have a title before publishing.');
      titleRef.current?.focus();
      return;
    }

    const currentHtml = bodyRef.current ? bodyRef.current.innerHTML : '';
    const textContent = currentHtml.replace(/<[^>]+>/g, '').trim();
    if (!textContent) {
      toast('Please write some content before publishing.');
      return;
    }

    const ok = await performSave({ overrideStatus: 'published', silent: false });
    if (ok) {
      toast('Published! Opening story preview…');
      const targetId = currentIdRef.current || currentId;
      setTimeout(() => {
        navigate(`/studio/preview/${targetId}`);
      }, 600);
    }
  };

  // Cover Image Upload via ImageKit
  const handleCoverUpload = async (file) => {
    if (!file) return;
    setUploadingCover(true);
    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const res = await uploadImage(e.target.result, file.name);
          if (res?.url) {
            setCoverImage({
              url: res.url,
              fileId: res.fileId || '',
              alt: '',
            });
            markDirty();
            toast('Cover image updated.');
          }
        } catch (err) {
          toast(err.message || 'Cover upload failed.');
        } finally {
          setUploadingCover(false);
        }
      };
      reader.readAsDataURL(file);
    } catch {
      setUploadingCover(false);
      toast('Error reading file.');
    }
  };

  const handleRemoveCover = async () => {
    if (coverImage?.fileId) {
      deleteImage(coverImage.fileId).catch(() => {});
    }
    setCoverImage(null);
    markDirty();
    toast('Cover image removed.');
  };

  // Body Image Upload via ImageKit (from Toolbar)
  const handleBodyImageUpload = async (file) => {
    if (!file) return;
    setUploadingBodyImage(true);
    toast('Uploading image to ImageKit…');
    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const res = await uploadImage(e.target.result, file.name);
          if (res?.url) {
            bodyRef.current?.focus();
            const figureHtml = `
              <figure data-file-id="${res.fileId || ''}" class="my-8 rounded-sm overflow-hidden border border-white/[0.08] bg-[#101010]">
                <img src="${res.url}" alt="" class="w-full h-auto object-cover max-h-[640px]" />
                <figcaption class="p-2 text-center text-xs font-mono text-[#AAA394] italic border-t border-white/[0.04]">
                  Image caption (click to edit)
                </figcaption>
              </figure>
              <p><br></p>
            `;
            document.execCommand('insertHTML', false, figureHtml);
            markDirty();
            toast('Image inserted.');
          }
        } catch (err) {
          toast(err.message || 'Image upload failed.');
        } finally {
          setUploadingBodyImage(false);
        }
      };
      reader.readAsDataURL(file);
    } catch {
      setUploadingBodyImage(false);
      toast('Error reading image file.');
    }
  };

  // Master Rich Clipboard Handling for Title & Canvas
  const handleBodyPaste = (e) => {
    const clipboardData = e.clipboardData;
    if (!clipboardData) return;

    // Check if this is an empty story receiving a complete article paste
    const isDocEmpty =
      !title.trim() &&
      (!bodyRef.current ||
        !bodyRef.current.textContent.trim() ||
        bodyRef.current.innerHTML === '<p><br></p>');

    if (isDocEmpty) {
      const parsedBlocks = processClipboardData(clipboardData);
      if (parsedBlocks && parsedBlocks.length > 1) {
        e.preventDefault();

        // 1st heading becomes Title
        const first = parsedBlocks[0];
        const newTitle = (first.content || '').replace(/<[^>]+>/g, '').trim();

        // 2nd item becomes Subtitle if short (< 150 chars)
        let newSubtitle = '';
        let bodyStartIndex = 1;

        if (
          parsedBlocks.length > 1 &&
          parsedBlocks[1].type === 'paragraph' &&
          parsedBlocks[1].content.replace(/<[^>]+>/g, '').length < 150
        ) {
          newSubtitle = parsedBlocks[1].content.replace(/<[^>]+>/g, '').trim();
          bodyStartIndex = 2;
        }

        const remaining = parsedBlocks.slice(bodyStartIndex);
        const bodyHtml = blocksToHtml(remaining);

        setTitle(newTitle);
        setSlug(slugify(newTitle));
        setSubtitle(newSubtitle);
        if (bodyRef.current) {
          bodyRef.current.innerHTML = bodyHtml;
        }
        markDirty();
        toast('Story imported with structure preserved.');
        return;
      }
    }

    // Standard Rich Paste: Preserve formatting from Google Docs, Word, Notion, Canva, Web
    const rawHtml = clipboardData.getData('text/html');
    if (rawHtml && rawHtml.trim()) {
      e.preventDefault();
      const sanitized = sanitizeInlineHtml(rawHtml);
      // If sanitized contains semantic HTML, insert it
      if (sanitized) {
        document.execCommand('insertHTML', false, sanitized);
      } else {
        const text = clipboardData.getData('text/plain');
        document.execCommand('insertText', false, text);
      }
      markDirty();
      return;
    }
  };

  // Paste into Title field
  const handleTitlePaste = (e) => {
    const clipboardData = e.clipboardData;
    if (!clipboardData) return;

    const parsedBlocks = processClipboardData(clipboardData);
    if (!parsedBlocks || parsedBlocks.length <= 1) return;

    // Full article pasted into Title: distribute cleanly
    e.preventDefault();
    const first = parsedBlocks[0];
    const newTitle = (first.content || '').replace(/<[^>]+>/g, '').trim();

    let newSubtitle = '';
    let bodyStartIndex = 1;

    if (
      parsedBlocks.length > 1 &&
      parsedBlocks[1].type === 'paragraph' &&
      parsedBlocks[1].content.replace(/<[^>]+>/g, '').length < 150
    ) {
      newSubtitle = parsedBlocks[1].content.replace(/<[^>]+>/g, '').trim();
      bodyStartIndex = 2;
    }

    const remaining = parsedBlocks.slice(bodyStartIndex);
    const bodyHtml = blocksToHtml(remaining);

    setTitle(newTitle);
    setSlug(slugify(newTitle));
    if (newSubtitle) setSubtitle(newSubtitle);
    if (bodyRef.current) {
      bodyRef.current.innerHTML = bodyHtml;
    }
    markDirty();
    toast('Story structured automatically.');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080808] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 rounded-full border-2 border-[#C8A15A]/30 border-t-[#C8A15A] animate-spin" />
          <p className="text-xs font-mono tracking-widest text-[#AAA394] uppercase">
            Opening editorial newsroom…
          </p>
        </div>
      </div>
    );
  }

  const coverUrl = coverImage?.url || (typeof coverImage === 'string' ? coverImage : null);

  return (
    <div className="min-h-screen bg-[#080808] text-[#EEE9DC] selection:bg-[#C8A15A]/25 selection:text-[#EEE9DC]">
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-24 left-1/2 -translate-x-1/2 z-[600] px-4 py-2 bg-[#141414] border border-white/[0.1] text-xs font-mono tracking-wider text-[#EEE9DC] rounded shadow-2xl flex items-center gap-2"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#C8A15A]" />
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Unsaved Changes Warning Modal */}
      <AnimatePresence>
        {showLeaveModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[700] bg-black/80 backdrop-blur-sm flex items-center justify-center px-6"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#101010] border border-white/[0.08] rounded-md p-6 max-w-sm w-full shadow-2xl"
            >
              <h3 className="text-sm font-semibold tracking-wide text-[#EEE9DC] mb-2 font-mono uppercase">
                Unsaved Changes
              </h3>
              <p className="text-xs text-[#AAA394] leading-relaxed mb-6 font-mono">
                You have unsaved edits. Leaving now will discard unsaved state.
              </p>
              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setShowLeaveModal(false)}
                  className="px-4 py-2 rounded border border-white/[0.08] text-xs font-mono uppercase text-[#AAA394] hover:text-[#EEE9DC] transition-colors"
                >
                  Stay
                </button>
                <button
                  onClick={() => {
                    setShowLeaveModal(false);
                    navigate('/studio');
                  }}
                  className="px-4 py-2 rounded bg-red-950/60 border border-red-800/40 text-xs font-mono uppercase text-red-300 hover:bg-red-900 transition-colors"
                >
                  Leave Without Saving
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Selection Formatting Popover */}
      <AnimatePresence>
        {selectionToolbar && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 6 }}
            style={{
              position: 'fixed',
              top: `${selectionToolbar.top}px`,
              left: `${selectionToolbar.left}px`,
              transform: 'translateX(-50%)',
            }}
            className="z-[550] bg-[#141414] border border-white/[0.12] rounded-md px-1 py-1 flex items-center gap-1 shadow-2xl"
          >
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                executeCommand('bold');
              }}
              className={`px-2 py-1 rounded text-xs font-bold font-mono transition-colors ${
                activeFormats.bold ? 'bg-[#C8A15A]/20 text-[#C8A15A]' : 'text-[#AAA394] hover:text-[#EEE9DC]'
              }`}
            >
              B
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                executeCommand('italic');
              }}
              className={`px-2 py-1 rounded text-xs italic font-mono transition-colors ${
                activeFormats.italic ? 'bg-[#C8A15A]/20 text-[#C8A15A]' : 'text-[#AAA394] hover:text-[#EEE9DC]'
              }`}
            >
              I
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                executeCommand('underline');
              }}
              className={`px-2 py-1 rounded text-xs underline font-mono transition-colors ${
                activeFormats.underline ? 'bg-[#C8A15A]/20 text-[#C8A15A]' : 'text-[#AAA394] hover:text-[#EEE9DC]'
              }`}
            >
              U
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                executeCommand('createLink');
              }}
              className="px-2 py-1 rounded text-xs text-[#AAA394] hover:text-[#EEE9DC] font-mono transition-colors"
            >
              Link
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Minimal Sticky Top Bar */}
      <header className="sticky top-0 z-[200] h-14 bg-[#080808]/95 backdrop-blur-md border-b border-white/[0.08] px-4 sm:px-8 flex items-center justify-between">
        {/* Left: Back Link */}
        <button
          type="button"
          onClick={() => {
            if (isDirty.current) {
              setShowLeaveModal(true);
            } else {
              navigate('/studio');
            }
          }}
          className="text-xs font-mono uppercase tracking-[0.2em] text-[#AAA394] hover:text-[#EEE9DC] flex items-center gap-1.5 transition-colors flex-shrink-0"
        >
          <span>←</span>
          <span>JOURNAL</span>
        </button>

        {/* Center: Live Autosave Status */}
        <div className="flex items-center gap-2 text-xs font-mono tracking-wider">
          {savingState === 'saving' && (
            <span className="text-[#C8A15A] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C8A15A] animate-pulse" />
              SAVING...
            </span>
          )}
          {savingState === 'saved' && (
            <span className="text-[#AAA394]/70 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500/70" />
              SAVED {lastSaved ? `· ${lastSaved.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : ''}
            </span>
          )}
          {savingState === 'unsaved' && (
            <span className="text-amber-400/80 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400/80" />
              UNSAVED
            </span>
          )}
          {savingState === 'failed' && (
            <button
              onClick={() => performSave({ silent: false })}
              className="text-red-400 hover:underline flex items-center gap-1.5"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
              SAVE FAILED — RETRY
            </button>
          )}
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2.5 sm:gap-3 flex-shrink-0">
          <button
            onClick={() => setShowSettings(!showSettings)}
            title="Article Settings"
            className={`px-2.5 py-1.5 rounded text-xs font-mono tracking-wider transition-colors border ${
              showSettings
                ? 'bg-white/[0.1] text-[#EEE9DC] border-white/20'
                : 'text-[#AAA394] hover:text-[#EEE9DC] border-transparent hover:border-white/[0.08]'
            }`}
          >
            SETTINGS
          </button>

          {currentId && (
            <Link
              to={`/studio/preview/${currentId}`}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1.5 rounded border border-white/[0.08] hover:border-white/20 text-xs font-mono tracking-wider text-[#AAA394] hover:text-[#EEE9DC] transition-colors hidden sm:inline-flex items-center gap-1 uppercase"
            >
              PREVIEW ↗
            </Link>
          )}

          <button
            onClick={() => performSave({ overrideStatus: 'draft', silent: false })}
            className="px-3.5 py-1.5 rounded border border-white/[0.1] hover:border-white/20 text-xs font-mono tracking-wider text-[#EEE9DC] bg-[#141414] hover:bg-[#181818] transition-colors uppercase"
          >
            SAVE
          </button>

          <button
            onClick={handlePublish}
            className="px-4 py-1.5 rounded bg-[#C8A15A] hover:bg-[#D4AF37] text-[#080808] text-xs font-mono tracking-wider uppercase font-semibold transition-colors"
          >
            {status === 'published' ? 'UPDATE' : 'PUBLISH'}
          </button>
        </div>
      </header>

      {/* Sticky Rich-Text Document Toolbar */}
      <div className="sticky top-14 z-[190] bg-[#0c0c0c]/95 backdrop-blur border-b border-white/[0.06] px-4 sm:px-8 py-1.5 overflow-x-auto">
        <div className="max-w-[760px] mx-auto flex items-center justify-between gap-1 text-xs font-mono">
          {/* Format Group */}
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                executeCommand('bold');
              }}
              title="Bold (Cmd+B)"
              className={`w-7 h-7 rounded flex items-center justify-center font-bold text-xs transition-colors ${
                activeFormats.bold ? 'bg-[#C8A15A]/20 text-[#C8A15A]' : 'text-[#AAA394] hover:text-[#EEE9DC] hover:bg-white/[0.06]'
              }`}
            >
              B
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                executeCommand('italic');
              }}
              title="Italic (Cmd+I)"
              className={`w-7 h-7 rounded flex items-center justify-center italic text-xs transition-colors ${
                activeFormats.italic ? 'bg-[#C8A15A]/20 text-[#C8A15A]' : 'text-[#AAA394] hover:text-[#EEE9DC] hover:bg-white/[0.06]'
              }`}
            >
              I
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                executeCommand('underline');
              }}
              title="Underline (Cmd+U)"
              className={`w-7 h-7 rounded flex items-center justify-center underline text-xs transition-colors ${
                activeFormats.underline ? 'bg-[#C8A15A]/20 text-[#C8A15A]' : 'text-[#AAA394] hover:text-[#EEE9DC] hover:bg-white/[0.06]'
              }`}
            >
              U
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                executeCommand('strikeThrough');
              }}
              title="Strikethrough"
              className={`w-7 h-7 rounded flex items-center justify-center line-through text-xs transition-colors ${
                activeFormats.strikeThrough ? 'bg-[#C8A15A]/20 text-[#C8A15A]' : 'text-[#AAA394] hover:text-[#EEE9DC] hover:bg-white/[0.06]'
              }`}
            >
              S
            </button>
          </div>

          <div className="w-px h-4 bg-white/[0.08] mx-1" />

          {/* Heading Structure Group */}
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                executeCommand('formatBlock', '<p>');
              }}
              title="Paragraph"
              className={`px-2 h-7 rounded flex items-center justify-center text-xs transition-colors ${
                activeFormats.p ? 'bg-[#C8A15A]/20 text-[#C8A15A]' : 'text-[#AAA394] hover:text-[#EEE9DC] hover:bg-white/[0.06]'
              }`}
            >
              ¶
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                executeCommand('formatBlock', '<h1>');
              }}
              title="Heading 1"
              className={`px-2 h-7 rounded flex items-center justify-center text-xs font-bold transition-colors ${
                activeFormats.h1 ? 'bg-[#C8A15A]/20 text-[#C8A15A]' : 'text-[#AAA394] hover:text-[#EEE9DC] hover:bg-white/[0.06]'
              }`}
            >
              H1
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                executeCommand('formatBlock', '<h2>');
              }}
              title="Heading 2"
              className={`px-2 h-7 rounded flex items-center justify-center text-xs font-semibold transition-colors ${
                activeFormats.h2 ? 'bg-[#C8A15A]/20 text-[#C8A15A]' : 'text-[#AAA394] hover:text-[#EEE9DC] hover:bg-white/[0.06]'
              }`}
            >
              H2
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                executeCommand('formatBlock', '<h3>');
              }}
              title="Heading 3"
              className={`px-2 h-7 rounded flex items-center justify-center text-xs font-medium transition-colors ${
                activeFormats.h3 ? 'bg-[#C8A15A]/20 text-[#C8A15A]' : 'text-[#AAA394] hover:text-[#EEE9DC] hover:bg-white/[0.06]'
              }`}
            >
              H3
            </button>
          </div>

          <div className="w-px h-4 bg-white/[0.08] mx-1" />

          {/* Lists Group */}
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                executeCommand('insertUnorderedList');
              }}
              title="Bullet list"
              className={`w-7 h-7 rounded flex items-center justify-center text-xs transition-colors ${
                activeFormats.bulletList ? 'bg-[#C8A15A]/20 text-[#C8A15A]' : 'text-[#AAA394] hover:text-[#EEE9DC] hover:bg-white/[0.06]'
              }`}
            >
              •
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                executeCommand('insertOrderedList');
              }}
              title="Numbered list"
              className={`px-1.5 h-7 rounded flex items-center justify-center text-xs transition-colors ${
                activeFormats.numberedList ? 'bg-[#C8A15A]/20 text-[#C8A15A]' : 'text-[#AAA394] hover:text-[#EEE9DC] hover:bg-white/[0.06]'
              }`}
            >
              1.
            </button>
          </div>

          <div className="w-px h-4 bg-white/[0.08] mx-1" />

          {/* Content Group */}
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                executeCommand('formatBlock', '<blockquote>');
              }}
              title="Quote"
              className={`w-7 h-7 rounded flex items-center justify-center text-xs italic font-serif transition-colors ${
                activeFormats.quote ? 'bg-[#C8A15A]/20 text-[#C8A15A]' : 'text-[#AAA394] hover:text-[#EEE9DC] hover:bg-white/[0.06]'
              }`}
            >
              “
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                executeCommand('createLink');
              }}
              title="Insert Link"
              className="px-2 h-7 rounded flex items-center justify-center text-xs text-[#AAA394] hover:text-[#EEE9DC] hover:bg-white/[0.06] transition-colors"
            >
              Link
            </button>
            <button
              type="button"
              onClick={() => bodyImageInputRef.current?.click()}
              disabled={uploadingBodyImage}
              title="Upload Image via ImageKit"
              className="px-2 h-7 rounded flex items-center justify-center gap-1 text-xs text-[#C8A15A] hover:bg-white/[0.06] transition-colors"
            >
              <span>🖼</span>
              <span className="hidden sm:inline">Image</span>
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                executeCommand('insertHorizontalRule');
              }}
              title="Divider line"
              className="w-7 h-7 rounded flex items-center justify-center text-xs text-[#AAA394] hover:text-[#EEE9DC] hover:bg-white/[0.06] transition-colors"
            >
              —
            </button>
          </div>

          <div className="w-px h-4 bg-white/[0.08] mx-1" />

          {/* History Group */}
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                executeCommand('undo');
              }}
              title="Undo (Cmd+Z)"
              className="w-7 h-7 rounded flex items-center justify-center text-xs text-[#AAA394] hover:text-[#EEE9DC] hover:bg-white/[0.06] transition-colors"
            >
              ↶
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                executeCommand('redo');
              }}
              title="Redo (Cmd+Shift+Z)"
              className="w-7 h-7 rounded flex items-center justify-center text-xs text-[#AAA394] hover:text-[#EEE9DC] hover:bg-white/[0.06] transition-colors"
            >
              ↷
            </button>
          </div>
        </div>
      </div>

      {/* Hidden File Input for Body Image Upload via ImageKit */}
      <input
        ref={bodyImageInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleBodyImageUpload(file);
        }}
      />

      {/* Centered Document Canvas (~740px) */}
      <main className="max-w-[740px] mx-auto px-6 pt-10 pb-36">
        {/* Cover Image Section */}
        <div className="mb-10">
          {coverUrl ? (
            <div className="relative group rounded-sm overflow-hidden border border-white/[0.08] bg-[#101010]">
              <img
                src={coverUrl}
                alt={coverImage?.alt || 'Story Cover'}
                className="w-full h-auto object-cover max-h-[460px]"
              />
              <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2 bg-[#080808]/85 backdrop-blur-sm px-2.5 py-1 rounded border border-white/[0.1]">
                <button
                  type="button"
                  onClick={() => coverInputRef.current?.click()}
                  className="text-[11px] font-mono uppercase tracking-wider text-[#EEE9DC] hover:text-[#C8A15A] transition-colors"
                >
                  Replace
                </button>
                <span className="text-white/20">·</span>
                <button
                  type="button"
                  onClick={handleRemoveCover}
                  className="text-[11px] font-mono uppercase tracking-wider text-red-400 hover:text-red-300 transition-colors"
                >
                  Remove
                </button>
              </div>
            </div>
          ) : (
            <div className="py-1">
              <input
                ref={coverInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleCoverUpload(file);
                }}
              />
              <button
                type="button"
                onClick={() => coverInputRef.current?.click()}
                disabled={uploadingCover}
                className="text-xs font-mono uppercase tracking-widest text-[#AAA394]/60 hover:text-[#C8A15A] transition-colors flex items-center gap-2 py-1"
              >
                <span>+</span>
                <span>{uploadingCover ? 'UPLOADING TO IMAGEKIT…' : 'ADD COVER IMAGE'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Editorial Article Header */}
        <header className="mb-8">
          {/* Borderless Title */}
          <textarea
            ref={titleRef}
            rows={1}
            value={title}
            onChange={(e) => {
              const val = e.target.value;
              setTitle(val);
              setSlug(slugify(val));
              autoResize(e.target);
              markDirty();
            }}
            onPaste={handleTitlePaste}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                subtitleRef.current?.focus();
              }
            }}
            placeholder="Story title..."
            className="w-full bg-transparent resize-none overflow-hidden text-4xl sm:text-5xl md:text-[56px] font-bold tracking-tight text-[#EEE9DC] placeholder-[#AAA394]/30 focus:outline-none leading-[1.1] border-none p-0 selection:bg-[#C8A15A]/25"
          />

          {/* Borderless Subtitle */}
          <div className="mt-4">
            <textarea
              ref={subtitleRef}
              rows={1}
              value={subtitle}
              onChange={(e) => {
                setSubtitle(e.target.value);
                autoResize(e.target);
                markDirty();
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  bodyRef.current?.focus();
                } else if (e.key === 'Backspace' && !subtitle) {
                  e.preventDefault();
                  titleRef.current?.focus();
                }
              }}
              placeholder="Add an editorial subtitle or summary..."
              className="w-full bg-transparent resize-none overflow-hidden text-xl sm:text-2xl text-[#AAA394] placeholder-[#AAA394]/30 focus:outline-none leading-relaxed border-none p-0 font-light selection:bg-[#C8A15A]/25"
            />
          </div>

          {/* Category Selector + Live Read Time */}
          <div className="flex items-center flex-wrap gap-3 text-xs font-mono text-[#AAA394] uppercase tracking-[0.16em] mt-6 relative">
            <div className="relative" ref={categoryMenuRef}>
              <button
                type="button"
                onClick={() => setShowCategoryMenu(!showCategoryMenu)}
                className="text-[#C8A15A] hover:text-[#D4AF37] font-semibold flex items-center gap-1.5 transition-colors"
              >
                <span>{category}</span>
                <span className="text-[10px]">▾</span>
              </button>

              <AnimatePresence>
                {showCategoryMenu && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 4 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 4 }}
                    className="absolute left-0 top-full mt-2 z-50 w-48 bg-[#101010] border border-white/[0.08] rounded-md py-1 shadow-2xl"
                  >
                    <div className="px-3 py-1 text-[9px] font-mono uppercase tracking-widest text-[#AAA394]/50 border-b border-white/[0.06]">
                      Select Category
                    </div>
                    {JOURNAL_CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          setCategory(cat);
                          setShowCategoryMenu(false);
                          markDirty();
                        }}
                        className={`w-full text-left px-3 py-1.5 text-xs font-mono uppercase tracking-wider transition-colors ${
                          category === cat
                            ? 'text-[#C8A15A] bg-[#181818]'
                            : 'text-[#AAA394] hover:text-[#EEE9DC] hover:bg-[#141414]'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <span className="text-[#AAA394]/30">·</span>
            <span>{readingTime}</span>
          </div>

          <div className="mt-6 border-b border-white/[0.08]" />
        </header>

        {/* Continuous Article Body (Single Document Feel) */}
        <div
          ref={bodyRef}
          contentEditable
          suppressContentEditableWarning
          onInput={markDirty}
          onPaste={handleBodyPaste}
          data-placeholder="Tell your story... Write or paste from Google Docs, Word, or Notion."
          className="editorial-canvas-body focus:outline-none min-h-[450px]"
        />

        {/* Document CSS Styles for Continuous Canvas */}
        <style>{`
          .editorial-canvas-body {
            font-size: 19px;
            line-height: 1.8;
            color: #EEE9DC;
          }
          .editorial-canvas-body:empty:before {
            content: attr(data-placeholder);
            color: rgba(170, 163, 148, 0.3);
            pointer-events: none;
          }
          .editorial-canvas-body p {
            margin-bottom: 1.5rem;
            line-height: 1.8;
          }
          .editorial-canvas-body h1 {
            font-size: 2.5rem;
            font-weight: 700;
            color: #EEE9DC;
            line-height: 1.2;
            margin-top: 2.5rem;
            margin-bottom: 1rem;
            letter-spacing: -0.02em;
          }
          .editorial-canvas-body h2 {
            font-size: 1.85rem;
            font-weight: 600;
            color: #EEE9DC;
            line-height: 1.3;
            margin-top: 2rem;
            margin-bottom: 0.85rem;
            letter-spacing: -0.01em;
          }
          .editorial-canvas-body h3 {
            font-size: 1.4rem;
            font-weight: 600;
            color: #EEE9DC;
            line-height: 1.4;
            margin-top: 1.75rem;
            margin-bottom: 0.75rem;
          }
          .editorial-canvas-body blockquote {
            border-left: 2px solid #C8A15A;
            padding-left: 1.5rem;
            margin: 2rem 0;
            font-style: italic;
            font-family: serif;
            font-size: 1.35rem;
            color: #EEE9DC;
          }
          .editorial-canvas-body ul {
            list-style-type: disc;
            margin: 1.25rem 0;
            padding-left: 1.75rem;
          }
          .editorial-canvas-body ol {
            list-style-type: decimal;
            margin: 1.25rem 0;
            padding-left: 1.75rem;
          }
          .editorial-canvas-body li {
            margin-bottom: 0.5rem;
            line-height: 1.7;
            color: #C8BFAE;
          }
          .editorial-canvas-body hr {
            border: none;
            height: 1px;
            background: rgba(255, 255, 255, 0.08);
            margin: 3rem 0;
          }
          .editorial-canvas-body a {
            color: #C8A15A;
            text-decoration: underline;
            text-underline-offset: 3px;
          }
          .editorial-canvas-body img {
            border-radius: 4px;
            max-width: 100%;
            height: auto;
            margin: 1.5rem 0;
            border: 1px solid rgba(255, 255, 255, 0.08);
          }
          .editorial-canvas-body strong {
            color: #EEE9DC;
            font-weight: 700;
          }
          .editorial-canvas-body em {
            font-style: italic;
          }
          .editorial-canvas-body u {
            text-decoration: underline;
          }
          .editorial-canvas-body s {
            text-decoration: line-through;
          }
        `}</style>
      </main>

      {/* Story Settings Slide-Over Drawer */}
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
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="w-full max-w-md bg-[#101010] border-l border-white/[0.08] h-full overflow-y-auto p-6 flex flex-col justify-between shadow-2xl"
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
                  {/* Publication Status */}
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

                  {/* Category Selector */}
                  <div>
                    <label className="text-[10px] font-mono uppercase tracking-wider text-[#AAA394] block mb-2">
                      Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => {
                        setCategory(e.target.value);
                        markDirty();
                      }}
                      className="w-full bg-[#141414] border border-white/[0.08] rounded px-3 py-2 text-xs text-[#EEE9DC] font-mono focus:outline-none"
                    >
                      {JOURNAL_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat} className="bg-[#101010]">
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* URL Slug */}
                  <div>
                    <label className="text-[10px] font-mono uppercase tracking-wider text-[#AAA394] block mb-2">
                      URL Slug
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
                      placeholder="startup, innovation, student"
                      className="w-full bg-[#141414] border border-white/[0.08] rounded px-3 py-2 text-xs text-[#EEE9DC] font-mono focus:outline-none focus:border-white/20"
                    />
                  </div>

                  {/* Post Date */}
                  <div>
                    <label className="text-[10px] font-mono uppercase tracking-wider text-[#AAA394] block mb-2">
                      Post Date
                    </label>
                    <input
                      type="datetime-local"
                      value={(() => {
                        if (!publishedAt) return '';
                        const d = new Date(publishedAt);
                        const offset = d.getTimezoneOffset();
                        const local = new Date(d.getTime() - offset * 60000);
                        return local.toISOString().slice(0, 16);
                      })()}
                      onChange={(e) => {
                        if (e.target.value) {
                          // datetime-local value is in local time; new Date() parses it as local
                          setPublishedAt(new Date(e.target.value).toISOString());
                          markDirty();
                        }
                      }}
                      className="w-full bg-[#141414] border border-white/[0.08] rounded px-3 py-2 text-xs text-[#EEE9DC] font-mono focus:outline-none focus:border-white/20 [color-scheme:dark]"
                    />
                    <div className="flex items-center justify-between mt-1.5">
                      <span className="text-[10px] font-mono text-[#AAA394]/50">
                        {publishedAt
                          ? new Date(publishedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })
                          : 'Not set'}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setPublishedAt(new Date().toISOString());
                          markDirty();
                        }}
                        className="text-[10px] font-mono text-[#C8A15A]/60 hover:text-[#C8A15A] transition-colors"
                      >
                        RESET TO NOW
                      </button>
                    </div>
                  </div>

                  {/* Computed Read Time */}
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
