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
  createEmptyBlock,
  calculateReadingTime,
  blocksToHtml,
  JOURNAL_CATEGORIES,
} from '../../lib/blog/normalize';
import { processClipboardData } from '../../lib/blog/clipboardParser';

// Internal block types supported
const BLOCK_TYPES = [
  { type: 'paragraph', label: 'Text', desc: 'Editorial paragraph', icon: '¶', keywords: ['text', 'paragraph', 'p'] },
  { type: 'heading', level: 1, label: 'Heading 1', desc: 'Large section heading', icon: 'H1', keywords: ['heading1', 'h1', 'title'] },
  { type: 'heading', level: 2, label: 'Heading 2', desc: 'Medium section heading', icon: 'H2', keywords: ['heading2', 'h2', 'sub'] },
  { type: 'heading', level: 3, label: 'Heading 3', desc: 'Small subsection heading', icon: 'H3', keywords: ['heading3', 'h3'] },
  { type: 'quote', label: 'Quote', desc: 'Editorial pull quote', icon: '“', keywords: ['quote', 'pullquote'] },
  { type: 'image', label: 'Image', desc: 'Upload image via ImageKit', icon: '🖼', keywords: ['image', 'photo', 'picture'] },
  { type: 'bullet_list', label: 'Bullet List', desc: 'Unordered list', icon: '•', keywords: ['bullet', 'list', 'ul'] },
  { type: 'numbered_list', label: 'Numbered List', desc: 'Numbered sequence', icon: '1.', keywords: ['numbered', 'list', 'ol'] },
  { type: 'callout', label: 'Callout', desc: 'Editorial highlight box', icon: '✦', keywords: ['callout', 'box', 'note'] },
  { type: 'code', label: 'Code Block', desc: 'Syntax formatted code snippet', icon: '<>', keywords: ['code', 'pre'] },
  { type: 'video', label: 'Video Embed', desc: 'YouTube or Vimeo embed', icon: '▶', keywords: ['video', 'youtube'] },
  { type: 'divider', label: 'Divider', desc: 'Subtle section divider', icon: '—', keywords: ['divider', 'hr', 'line'] },
];

export default function StudioEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  // Article State
  const [currentId, setCurrentId] = useState(id || null);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [category, setCategory] = useState('INNOVATION');
  const [coverImage, setCoverImage] = useState(null); // { url, fileId, alt }
  const [slug, setSlug] = useState('');
  const [tags, setTags] = useState('');
  const [status, setStatus] = useState('draft'); // 'draft' | 'published' | 'hidden'
  const [blocks, setBlocks] = useState([createEmptyBlock('paragraph')]);

  // UI State
  const [loading, setLoading] = useState(isEditing);
  const [savingState, setSavingState] = useState('saved'); // 'saved' | 'saving' | 'unsaved' | 'failed'
  const [lastSaved, setLastSaved] = useState(null);
  const [toastMessage, setToastMessage] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [showCategoryMenu, setShowCategoryMenu] = useState(false);
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);

  // Floating Slash Command Menu
  const [slashMenu, setSlashMenu] = useState(null); // { blockIndex, filter, selectedIndex }

  // Hover & Selection Controls
  const [hoveredBlockIndex, setHoveredBlockIndex] = useState(null);
  const [activeMenuBlockIndex, setActiveMenuBlockIndex] = useState(null);
  const [inlineToolbar, setInlineToolbar] = useState(null); // { top, left, blockIndex }

  // Refs
  const isDirty = useRef(false);
  const saveSeq = useRef(0);
  const autoSaveTimer = useRef(null);
  const blockRefs = useRef({});
  const titleRef = useRef(null);
  const subtitleRef = useRef(null);
  const coverInputRef = useRef(null);
  const categoryMenuRef = useRef(null);
  const canvasRef = useRef(null);

  const toast = useCallback((msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  }, []);

  const readingTime = calculateReadingTime(blocks, title, subtitle);

  // Auto-resize textareas dynamically
  const autoResize = (el) => {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  };

  // Browser guard for unsaved changes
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
      if (activeMenuBlockIndex !== null && !e.target.closest('.block-menu-container')) {
        setActiveMenuBlockIndex(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [activeMenuBlockIndex]);

  // Load existing article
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
        setTitle(post.title || '');
        setSubtitle(post.subtitle || post.excerpt || '');
        setCategory(post.category || 'INNOVATION');
        setCoverImage(post.coverImage || null);
        setSlug(post.slug || '');
        setTags((post.tags || []).join(', '));
        setStatus(post.status || 'draft');
        setBlocks(post.blocks && post.blocks.length > 0 ? post.blocks : [createEmptyBlock('paragraph')]);
        setSavingState('saved');
        setLastSaved(new Date());
      })
      .catch((err) => {
        console.error('Failed to load article:', err);
        toast('Unable to load story.');
      })
      .finally(() => setLoading(false));
  }, [id, isEditing, navigate, toast]);

  // Sync title & subtitle heights
  useEffect(() => {
    if (titleRef.current) autoResize(titleRef.current);
    if (subtitleRef.current) autoResize(subtitleRef.current);
  }, [title, subtitle]);

  // Construct complete article payload for save
  const buildPayload = useCallback((overrideStatus = null) => {
    const canonicalStatus = overrideStatus || status;
    const finalSlug = slug.trim() || slugify(title.trim() || 'untitled-story');
    const parsedTags = typeof tags === 'string'
      ? tags.split(',').map((t) => t.trim()).filter(Boolean)
      : (Array.isArray(tags) ? tags : []);

    return {
      title: title.trim() || 'Untitled Story',
      subtitle: subtitle.trim(),
      excerpt: subtitle.trim(),
      category: (category || 'INNOVATION').toUpperCase(),
      slug: finalSlug,
      coverImage,
      tags: parsedTags,
      status: canonicalStatus,
      published: canonicalStatus === 'published',
      blocks,
      content: blocksToHtml(blocks),
      readTime: readingTime,
    };
  }, [status, slug, title, subtitle, category, coverImage, tags, blocks, readingTime]);

  // Master Save Function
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

  // Publish Story
  const handlePublish = async () => {
    if (!title.trim()) {
      toast('Story must have a title before publishing.');
      titleRef.current?.focus();
      return;
    }

    const hasRealContent = blocks.some((b) => {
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

    if (!hasRealContent) {
      toast('Please write at least one paragraph before publishing.');
      return;
    }

    const ok = await performSave({ overrideStatus: 'published', silent: false });
    if (ok) {
      toast('Published! Opening story preview…');
      setTimeout(() => {
        navigate(`/studio/preview/${currentId}`);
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

  // Block Manipulation
  const updateBlock = (index, updates) => {
    setBlocks((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], ...updates };
      return next;
    });
    markDirty();
  };

  const removeBlock = (index) => {
    const blockToRemove = blocks[index];
    if (blockToRemove?.type === 'image' && blockToRemove.fileId) {
      deleteImage(blockToRemove.fileId).catch(() => {});
    }

    setBlocks((prev) => {
      if (prev.length <= 1) {
        return [createEmptyBlock('paragraph')];
      }
      return prev.filter((_, i) => i !== index);
    });
    markDirty();

    const prevIndex = Math.max(0, index - 1);
    setTimeout(() => {
      blockRefs.current[prevIndex]?.focus();
    }, 40);
  };

  const moveBlock = (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= blocks.length) return;
    setBlocks((prev) => {
      const next = [...prev];
      const temp = next[index];
      next[index] = next[targetIndex];
      next[targetIndex] = temp;
      return next;
    });
    setActiveMenuBlockIndex(null);
    markDirty();
  };

  const duplicateBlock = (index) => {
    const clone = {
      ...blocks[index],
      id: 'b_' + Math.random().toString(36).substring(2, 9) + Date.now().toString(36),
    };
    setBlocks((prev) => {
      const next = [...prev];
      next.splice(index + 1, 0, clone);
      return next;
    });
    setActiveMenuBlockIndex(null);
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

    setTimeout(() => {
      blockRefs.current[index + 1]?.focus();
    }, 40);
  }, [markDirty]);

  const transformBlock = useCallback((index, type, props = {}) => {
    setBlocks((prev) => {
      const existing = prev[index] || {};
      const newBlock = createEmptyBlock(type, {
        content: existing.content || '',
        ...props,
      });
      const next = [...prev];
      next[index] = newBlock;
      return next;
    });
    setSlashMenu(null);
    setActiveMenuBlockIndex(null);
    markDirty();

    setTimeout(() => {
      blockRefs.current[index]?.focus();
    }, 40);
  }, [markDirty]);

  // Master Rich Clipboard Handling (Google Docs, Word, Notion, Canva, Web)
  const handlePaste = useCallback((e, blockIndex = null) => {
    const clipboardData = e.clipboardData;
    if (!clipboardData) return;

    const parsedBlocks = processClipboardData(clipboardData);
    if (!parsedBlocks || parsedBlocks.length === 0) return;

    const isMultiBlock =
      parsedBlocks.length > 1 ||
      parsedBlocks[0].type !== 'paragraph' ||
      (parsedBlocks[0].content && parsedBlocks[0].content.includes('<br'));

    // SCENARIO 1: Brand new empty story (Paste a complete article)
    const isDocumentEmpty =
      !title.trim() &&
      (blocks.length <= 1 && (!blocks[0]?.content || !blocks[0].content.trim()));

    if (isDocumentEmpty && isMultiBlock) {
      e.preventDefault();

      // 1st item becomes Title
      const firstItem = parsedBlocks[0];
      const extractedTitle = (firstItem.content || '').replace(/<[^>]+>/g, '').trim();

      // 2nd item becomes Subtitle if short (< 150 chars) and not a heading
      let extractedSubtitle = '';
      let bodyStartIndex = 1;

      if (
        parsedBlocks.length > 1 &&
        parsedBlocks[1].type === 'paragraph' &&
        parsedBlocks[1].content.replace(/<[^>]+>/g, '').length < 150
      ) {
        extractedSubtitle = parsedBlocks[1].content.replace(/<[^>]+>/g, '').trim();
        bodyStartIndex = 2;
      }

      const remainingBlocks = parsedBlocks.slice(bodyStartIndex);
      const finalBlocks =
        remainingBlocks.length > 0 ? remainingBlocks : [createEmptyBlock('paragraph')];

      setTitle(extractedTitle);
      setSubtitle(extractedSubtitle);
      setBlocks(finalBlocks);
      markDirty();
      toast(`Imported story with ${finalBlocks.length} sections preserved.`);
      return;
    }

    // SCENARIO 2: Multi-block pasted into an existing block
    if (isMultiBlock && blockIndex !== null) {
      e.preventDefault();

      setBlocks((prev) => {
        const next = [...prev];
        const currentBlock = next[blockIndex];

        // If current block is empty, replace it; otherwise insert after
        if (
          currentBlock &&
          currentBlock.type === 'paragraph' &&
          (!currentBlock.content || !currentBlock.content.trim())
        ) {
          next.splice(blockIndex, 1, ...parsedBlocks);
        } else {
          next.splice(blockIndex + 1, 0, ...parsedBlocks);
        }
        return next;
      });

      markDirty();
      toast(`Inserted ${parsedBlocks.length} blocks.`);

      const targetFocus = Math.min(
        blocks.length + parsedBlocks.length - 1,
        blockIndex + parsedBlocks.length
      );
      setTimeout(() => {
        blockRefs.current[targetFocus]?.focus();
      }, 50);
      return;
    }

    // SCENARIO 3: Single paragraph or inline snippet -> let native contenteditable handle with formatting
  }, [title, blocks, markDirty, toast]);

  // Paste handler specifically for Title field
  const handleTitlePaste = (e) => {
    const clipboardData = e.clipboardData;
    if (!clipboardData) return;

    const parsedBlocks = processClipboardData(clipboardData);
    if (!parsedBlocks || parsedBlocks.length <= 1) return; // Allow normal title paste

    // Multi-block article pasted into Title field: distribute cleanly
    e.preventDefault();
    const firstItem = parsedBlocks[0];
    const newTitle = (firstItem.content || '').replace(/<[^>]+>/g, '').trim();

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

    const remainingBlocks = parsedBlocks.slice(bodyStartIndex);
    const finalBlocks =
      remainingBlocks.length > 0 ? remainingBlocks : [createEmptyBlock('paragraph')];

    setTitle(newTitle);
    if (newSubtitle) setSubtitle(newSubtitle);
    setBlocks(finalBlocks);
    markDirty();
    toast(`Story structured automatically.`);
  };

  // Keyboard navigation & markdown shortcuts within blocks
  const handleBlockKeyDown = (e, index) => {
    const block = blocks[index];
    const text = block.content || '';

    // Markdown Shortcut Triggers on Space
    if (e.key === ' ' && block.type === 'paragraph') {
      if (text === '#') {
        e.preventDefault();
        transformBlock(index, 'heading', { level: 1, content: '' });
        return;
      }
      if (text === '##') {
        e.preventDefault();
        transformBlock(index, 'heading', { level: 2, content: '' });
        return;
      }
      if (text === '###') {
        e.preventDefault();
        transformBlock(index, 'heading', { level: 3, content: '' });
        return;
      }
      if (text === '>') {
        e.preventDefault();
        transformBlock(index, 'quote', { content: '' });
        return;
      }
      if (text === '-' || text === '*') {
        e.preventDefault();
        transformBlock(index, 'bullet_list', { items: [''] });
        return;
      }
      if (text === '1.') {
        e.preventDefault();
        transformBlock(index, 'numbered_list', { items: [''] });
        return;
      }
    }

    // Divider Shortcut on Enter: "---"
    if (e.key === 'Enter' && text.trim() === '---') {
      e.preventDefault();
      transformBlock(index, 'divider');
      insertBlockAfter(index, 'paragraph');
      return;
    }

    // Slash command trigger
    if (e.key === '/' && (!text.trim() || text.endsWith(' '))) {
      setSlashMenu({
        blockIndex: index,
        filter: '',
        selectedIndex: 0,
      });
      return;
    }

    // Enter in Paragraph / Heading / Quote: creates new paragraph below
    if (e.key === 'Enter' && !e.shiftKey && !slashMenu) {
      if (block.type === 'paragraph' || block.type === 'heading' || block.type === 'quote') {
        e.preventDefault();
        insertBlockAfter(index, 'paragraph');
        return;
      }
    }

    // Backspace on empty block: remove and focus previous
    if (e.key === 'Backspace' && (!text || !text.trim() || text === '<br>') && blocks.length > 1) {
      e.preventDefault();
      removeBlock(index);
      return;
    }

    // Arrow Up at start of block: focus previous block
    if (e.key === 'ArrowUp') {
      const isStart = e.target.selectionStart === 0 || window.getSelection()?.anchorOffset === 0;
      if (isStart) {
        if (index > 0) {
          e.preventDefault();
          blockRefs.current[index - 1]?.focus();
        } else {
          subtitleRef.current?.focus();
        }
        return;
      }
    }

    // Arrow Down at end of block: focus next block
    if (e.key === 'ArrowDown') {
      const isEnd =
        e.target.selectionEnd === text.length ||
        window.getSelection()?.anchorOffset >= (e.target.innerText?.length || 0);
      if (isEnd && index < blocks.length - 1) {
        e.preventDefault();
        blockRefs.current[index + 1]?.focus();
        return;
      }
    }
  };

  // Slash Command Menu Keyboard Navigation
  useEffect(() => {
    if (!slashMenu) return;

    const filtered = BLOCK_TYPES.filter((b) => {
      if (!slashMenu.filter) return true;
      const q = slashMenu.filter.toLowerCase();
      return b.label.toLowerCase().includes(q) || b.keywords.some((k) => k.includes(q));
    });

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSlashMenu(null);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSlashMenu((prev) => ({
          ...prev,
          selectedIndex: (prev.selectedIndex + 1) % Math.max(1, filtered.length),
        }));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSlashMenu((prev) => ({
          ...prev,
          selectedIndex: (prev.selectedIndex - 1 + filtered.length) % Math.max(1, filtered.length),
        }));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const selected = filtered[slashMenu.selectedIndex] || filtered[0];
        if (selected) {
          const idx = slashMenu.blockIndex;
          const currentB = blocks[idx];
          if (
            currentB &&
            currentB.type === 'paragraph' &&
            (!currentB.content.trim() || currentB.content === '/')
          ) {
            transformBlock(idx, selected.type, { level: selected.level });
          } else {
            insertBlockAfter(idx, selected.type, { level: selected.level });
          }
          setSlashMenu(null);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [slashMenu, blocks, insertBlockAfter, transformBlock]);

  // Floating Selection Formatting Toolbar
  const handleSelectionCheck = useCallback((blockIndex) => {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || !selection.toString().trim()) {
      setInlineToolbar(null);
      return;
    }
    try {
      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      setInlineToolbar({
        top: rect.top - 46,
        left: rect.left + rect.width / 2,
        blockIndex,
      });
    } catch {
      setInlineToolbar(null);
    }
  }, []);

  useEffect(() => {
    const handleDocumentSelection = () => {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed || !selection.toString().trim()) {
        setInlineToolbar(null);
      }
    };
    document.addEventListener('selectionchange', handleDocumentSelection);
    return () => document.removeEventListener('selectionchange', handleDocumentSelection);
  }, []);

  const applyInlineFormat = (type) => {
    if (type === 'bold') document.execCommand('bold');
    if (type === 'italic') document.execCommand('italic');
    if (type === 'underline') document.execCommand('underline');
    if (type === 'code') {
      const selection = window.getSelection();
      if (selection && !selection.isCollapsed) {
        document.execCommand('insertHTML', false, `<code>${selection.toString()}</code>`);
      }
    }
    if (type === 'link') {
      const url = prompt('Enter link URL:');
      if (url) document.execCommand('createLink', false, url);
    }
    setInlineToolbar(null);
    markDirty();
  };

  // Image replacement helper for body image block
  const handleReplaceBlockImage = (index) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async (ev) => {
        try {
          const oldFileId = blocks[index]?.fileId;
          const res = await uploadImage(ev.target.result, file.name);
          if (res?.url) {
            updateBlock(index, { url: res.url, fileId: res.fileId });
            if (oldFileId) deleteImage(oldFileId).catch(() => {});
            toast('Image replaced.');
          }
        } catch (err) {
          toast(err.message || 'Image replacement failed.');
        }
      };
      reader.readAsDataURL(file);
    };
    input.click();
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
            className="fixed top-18 left-1/2 -translate-x-1/2 z-[600] px-4 py-2 bg-[#141414] border border-white/[0.1] text-xs font-mono tracking-wider text-[#EEE9DC] rounded shadow-2xl flex items-center gap-2"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#C8A15A]" />
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Unsaved Changes Confirmation Modal */}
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

      {/* Floating Inline Formatting Toolbar */}
      <AnimatePresence>
        {inlineToolbar && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 8 }}
            style={{
              position: 'fixed',
              top: `${inlineToolbar.top}px`,
              left: `${inlineToolbar.left}px`,
              transform: 'translateX(-50%)',
            }}
            className="z-[550] bg-[#141414] border border-white/[0.12] rounded-md px-1.5 py-1 flex items-center gap-1 shadow-2xl"
          >
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                applyInlineFormat('bold');
              }}
              className="px-2 py-1 rounded text-xs font-bold text-[#AAA394] hover:text-[#EEE9DC] hover:bg-white/[0.08] transition-colors font-mono"
            >
              B
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                applyInlineFormat('italic');
              }}
              className="px-2 py-1 rounded text-xs italic text-[#AAA394] hover:text-[#EEE9DC] hover:bg-white/[0.08] transition-colors font-mono"
            >
              I
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                applyInlineFormat('underline');
              }}
              className="px-2 py-1 rounded text-xs underline text-[#AAA394] hover:text-[#EEE9DC] hover:bg-white/[0.08] transition-colors font-mono"
            >
              U
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                applyInlineFormat('link');
              }}
              className="px-2 py-1 rounded text-xs text-[#AAA394] hover:text-[#EEE9DC] hover:bg-white/[0.08] transition-colors font-mono"
            >
              Link
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                applyInlineFormat('code');
              }}
              className="px-2 py-1 rounded text-xs text-[#C8A15A] hover:bg-white/[0.08] transition-colors font-mono"
            >
              {'</>'}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Minimal Sticky Top Bar */}
      <header className="sticky top-0 z-[200] h-14 sm:h-16 bg-[#080808]/95 backdrop-blur-md border-b border-white/[0.08] px-4 sm:px-8 flex items-center justify-between">
        {/* Left: Back to Journal */}
        <div className="flex items-center gap-4 min-w-0">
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
        </div>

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

        {/* Right: Actions (Preview, Save, Publish, Settings) */}
        <div className="flex items-center gap-2.5 sm:gap-3 flex-shrink-0">
          {/* Settings Trigger */}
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

          {/* Preview */}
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

          {/* Save Draft */}
          <button
            onClick={() => performSave({ overrideStatus: 'draft', silent: false })}
            className="px-3.5 py-1.5 rounded border border-white/[0.1] hover:border-white/20 text-xs font-mono tracking-wider text-[#EEE9DC] bg-[#141414] hover:bg-[#181818] transition-colors uppercase"
          >
            SAVE
          </button>

          {/* Publish */}
          <button
            onClick={handlePublish}
            className="px-4 py-1.5 rounded bg-[#C8A15A] hover:bg-[#D4AF37] text-[#080808] text-xs font-mono tracking-wider uppercase font-semibold transition-colors"
          >
            {status === 'published' ? 'UPDATE' : 'PUBLISH'}
          </button>
        </div>
      </header>

      {/* Writing Canvas (Centered ~700–740px Continuous Column) */}
      <main ref={canvasRef} className="max-w-[740px] mx-auto px-6 pt-10 pb-36">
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

        {/* Editorial Article Header (Title, Subtitle, Category, Reading Time) */}
        <header className="mb-8">
          {/* Large Title: zero-border, continuous feeling */}
          <textarea
            ref={titleRef}
            rows={1}
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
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

          {/* Subtitle / Excerpt: muted ivory, continuous */}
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
                  blockRefs.current[0]?.focus();
                } else if (e.key === 'Backspace' && !subtitle) {
                  e.preventDefault();
                  titleRef.current?.focus();
                }
              }}
              placeholder="Add an editorial subtitle or summary..."
              className="w-full bg-transparent resize-none overflow-hidden text-xl sm:text-2xl text-[#AAA394] placeholder-[#AAA394]/30 focus:outline-none leading-relaxed border-none p-0 font-light selection:bg-[#C8A15A]/25"
            />
          </div>

          {/* Category Selector + Computed Reading Time */}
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

          {/* Subtle Hairline Divider */}
          <div className="mt-6 border-b border-white/[0.08]" />
        </header>

        {/* Continuous Writing Canvas (Zero visible block boxes) */}
        <div className="space-y-6 relative">
          {blocks.map((block, index) => (
            <div
              key={block.id}
              onMouseEnter={() => setHoveredBlockIndex(index)}
              onMouseLeave={() => setHoveredBlockIndex(null)}
              className="relative group/block"
            >
              {/* Subtle Gutter Controls (Hidden by default, appears faintly on block hover) */}
              <div
                className={`absolute -left-10 top-1.5 transition-opacity flex items-center gap-1 z-30 block-menu-container ${
                  hoveredBlockIndex === index || activeMenuBlockIndex === index
                    ? 'opacity-80'
                    : 'opacity-0'
                }`}
              >
                <button
                  type="button"
                  title="Add paragraph below"
                  onClick={() => insertBlockAfter(index, 'paragraph')}
                  className="w-5 h-5 rounded flex items-center justify-center text-[#AAA394]/60 hover:text-[#EEE9DC] text-xs font-mono transition-colors"
                >
                  +
                </button>
                <div className="relative">
                  <button
                    type="button"
                    title="Block options"
                    onClick={() =>
                      setActiveMenuBlockIndex(activeMenuBlockIndex === index ? null : index)
                    }
                    className="w-5 h-5 rounded flex items-center justify-center text-[#AAA394]/60 hover:text-[#EEE9DC] text-xs font-mono transition-colors"
                  >
                    ⋮⋮
                  </button>

                  <AnimatePresence>
                    {activeMenuBlockIndex === index && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 4 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 4 }}
                        className="absolute left-0 top-full mt-1 w-44 bg-[#101010] border border-white/[0.1] rounded-md py-1 shadow-2xl z-50 text-xs font-mono"
                      >
                        <button
                          type="button"
                          disabled={index === 0}
                          onClick={() => moveBlock(index, -1)}
                          className="w-full text-left px-3 py-1.5 text-[#AAA394] hover:text-[#EEE9DC] hover:bg-[#181818] transition-colors disabled:opacity-30"
                        >
                          ↑ Move Up
                        </button>
                        <button
                          type="button"
                          disabled={index === blocks.length - 1}
                          onClick={() => moveBlock(index, 1)}
                          className="w-full text-left px-3 py-1.5 text-[#AAA394] hover:text-[#EEE9DC] hover:bg-[#181818] transition-colors disabled:opacity-30"
                        >
                          ↓ Move Down
                        </button>
                        <button
                          type="button"
                          onClick={() => duplicateBlock(index)}
                          className="w-full text-left px-3 py-1.5 text-[#AAA394] hover:text-[#EEE9DC] hover:bg-[#181818] transition-colors"
                        >
                          ⧉ Duplicate
                        </button>
                        <div className="border-t border-white/[0.06] my-1" />
                        <button
                          type="button"
                          onClick={() => removeBlock(index)}
                          className="w-full text-left px-3 py-1.5 text-red-400 hover:bg-red-950/40 transition-colors"
                        >
                          ✕ Delete Block
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* 1. Paragraph Block (Continuous editorial text) */}
              {block.type === 'paragraph' && (
                <div>
                  <textarea
                    ref={(el) => (blockRefs.current[index] = el)}
                    rows={1}
                    value={block.content || ''}
                    onSelect={() => handleSelectionCheck(index)}
                    onPaste={(e) => handlePaste(e, index)}
                    onChange={(e) => {
                      updateBlock(index, { content: e.target.value });
                      autoResize(e.target);
                    }}
                    onKeyDown={(e) => handleBlockKeyDown(e, index)}
                    placeholder={index === 0 ? "Tell your story... Type '/' for block commands" : '...'}
                    className="w-full bg-transparent resize-none overflow-hidden text-[18px] sm:text-[19px] md:text-[20px] text-[#EEE9DC] placeholder-[#AAA394]/30 focus:outline-none leading-[1.8] font-normal border-none p-0 selection:bg-[#C8A15A]/25"
                  />
                </div>
              )}

              {/* 2. Heading Block (H1, H2, H3) */}
              {block.type === 'heading' && (
                <div className="mt-8 mb-3">
                  <input
                    ref={(el) => (blockRefs.current[index] = el)}
                    type="text"
                    value={block.content || ''}
                    onSelect={() => handleSelectionCheck(index)}
                    onPaste={(e) => handlePaste(e, index)}
                    onChange={(e) => updateBlock(index, { content: e.target.value })}
                    onKeyDown={(e) => handleBlockKeyDown(e, index)}
                    placeholder={`Heading ${block.level || 2}...`}
                    className={`w-full bg-transparent text-[#EEE9DC] placeholder-[#AAA394]/30 focus:outline-none font-bold tracking-tight border-none p-0 selection:bg-[#C8A15A]/25 ${
                      block.level === 1
                        ? 'text-3xl sm:text-4xl md:text-[50px] leading-[1.15]'
                        : block.level === 3
                        ? 'text-xl sm:text-2xl md:text-[26px] leading-snug'
                        : 'text-2xl sm:text-3xl md:text-[36px] leading-snug'
                    }`}
                  />
                </div>
              )}

              {/* 3. Quote Block */}
              {block.type === 'quote' && (
                <div className="my-8 pl-6 sm:pl-8 border-l-2 border-[#C8A15A]">
                  <textarea
                    ref={(el) => (blockRefs.current[index] = el)}
                    rows={2}
                    value={block.content || ''}
                    onSelect={() => handleSelectionCheck(index)}
                    onPaste={(e) => handlePaste(e, index)}
                    onChange={(e) => {
                      updateBlock(index, { content: e.target.value });
                      autoResize(e.target);
                    }}
                    onKeyDown={(e) => handleBlockKeyDown(e, index)}
                    placeholder="Enter pull quote..."
                    className="w-full bg-transparent resize-none overflow-hidden text-xl sm:text-2xl font-serif italic text-[#EEE9DC] placeholder-[#AAA394]/30 focus:outline-none leading-relaxed border-none p-0 selection:bg-[#C8A15A]/25"
                  />
                  <input
                    type="text"
                    value={block.citation || ''}
                    onChange={(e) => updateBlock(index, { citation: e.target.value })}
                    placeholder="— Citation / Source"
                    className="w-full bg-transparent text-xs font-mono uppercase tracking-widest text-[#AAA394] placeholder-[#AAA394]/30 focus:outline-none mt-2 border-none p-0"
                  />
                </div>
              )}

              {/* 4. Image Block */}
              {block.type === 'image' && (
                <div className="my-8">
                  {block.url ? (
                    <figure className="relative group/img rounded-sm overflow-hidden border border-white/[0.08] bg-[#101010]">
                      <img
                        src={block.url}
                        alt={block.alt || 'Story visual'}
                        className="w-full h-auto object-cover max-h-[640px]"
                      />
                      <div className="absolute top-3 right-3 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center gap-2 bg-[#080808]/85 backdrop-blur-sm px-2 py-1 rounded border border-white/[0.1]">
                        <button
                          type="button"
                          onClick={() => handleReplaceBlockImage(index)}
                          className="px-2 py-0.5 text-[10px] font-mono uppercase text-[#EEE9DC] hover:text-[#C8A15A]"
                        >
                          Replace
                        </button>
                        <span className="text-white/20">·</span>
                        <button
                          type="button"
                          onClick={() => removeBlock(index)}
                          className="px-2 py-0.5 text-[10px] font-mono uppercase text-red-400 hover:text-red-300"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="p-3 bg-[#0c0c0c] border-t border-white/[0.06] flex items-center gap-3">
                        <input
                          type="text"
                          value={block.caption || ''}
                          onChange={(e) => updateBlock(index, { caption: e.target.value })}
                          placeholder="Add caption (optional)..."
                          className="flex-1 bg-transparent text-xs font-mono text-[#AAA394] placeholder-[#AAA394]/30 focus:outline-none italic"
                        />
                        <input
                          type="text"
                          value={block.alt || ''}
                          onChange={(e) => updateBlock(index, { alt: e.target.value })}
                          placeholder="Alt text"
                          className="w-36 bg-transparent text-xs font-mono text-[#AAA394] placeholder-[#AAA394]/30 focus:outline-none"
                        />
                      </div>
                    </figure>
                  ) : (
                    <div className="border border-dashed border-white/[0.1] hover:border-[#C8A15A]/40 rounded-sm p-6 text-center transition-colors">
                      <input
                        type="file"
                        accept="image/*"
                        id={`upload-block-${block.id}`}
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
                              toast(err.message || 'Upload failed.');
                            }
                          };
                          reader.readAsDataURL(file);
                        }}
                      />
                      <label
                        htmlFor={`upload-block-${block.id}`}
                        className="cursor-pointer text-xs font-mono uppercase tracking-widest text-[#C8A15A] hover:underline"
                      >
                        + Upload Image via ImageKit
                      </label>
                      <p className="text-[10px] font-mono text-[#AAA394]/40 mt-1">
                        Or enter external image URL below
                      </p>
                      <input
                        type="url"
                        placeholder="https://..."
                        onBlur={(e) => {
                          if (e.target.value) {
                            updateBlock(index, { url: e.target.value });
                          }
                        }}
                        className="mt-2 w-full max-w-sm mx-auto bg-[#141414] border border-white/[0.08] rounded px-3 py-1 text-xs text-[#EEE9DC] font-mono focus:outline-none"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* 5. Bullet List */}
              {block.type === 'bullet_list' && (
                <div className="my-6 pl-2 space-y-2">
                  {(block.items || ['']).map((item, itemIdx) => (
                    <div key={itemIdx} className="flex items-start gap-3">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#C8A15A] mt-3 flex-shrink-0" />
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
                        placeholder="List item..."
                        className="flex-1 bg-transparent text-[18px] text-[#EEE9DC] focus:outline-none border-none p-0"
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* 6. Numbered List */}
              {block.type === 'numbered_list' && (
                <div className="my-6 pl-2 space-y-2">
                  {(block.items || ['']).map((item, itemIdx) => (
                    <div key={itemIdx} className="flex items-start gap-3">
                      <span className="font-mono text-xs text-[#C8A15A] mt-1.5 w-5 flex-shrink-0">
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
                        placeholder="List item..."
                        className="flex-1 bg-transparent text-[18px] text-[#EEE9DC] focus:outline-none border-none p-0"
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* 7. Code Block */}
              {block.type === 'code' && (
                <div className="my-8 rounded-sm overflow-hidden border border-white/[0.08] bg-[#0C0C0C]">
                  <div className="px-4 py-1.5 bg-[#141414] border-b border-white/[0.06] flex items-center justify-between text-xs font-mono">
                    <input
                      type="text"
                      value={block.language || 'javascript'}
                      onChange={(e) => updateBlock(index, { language: e.target.value })}
                      placeholder="language (e.g. typescript, python)"
                      className="bg-transparent text-[10px] uppercase tracking-widest text-[#C8A15A] focus:outline-none"
                    />
                  </div>
                  <textarea
                    rows={4}
                    value={block.code || ''}
                    onChange={(e) => {
                      updateBlock(index, { code: e.target.value });
                      autoResize(e.target);
                    }}
                    placeholder="// paste code here..."
                    className="w-full p-4 bg-transparent font-mono text-xs leading-relaxed text-[#EEE9DC] focus:outline-none resize-none"
                  />
                </div>
              )}

              {/* 8. Callout Block */}
              {block.type === 'callout' && (
                <div className="my-8 p-6 rounded-sm border-l-2 border-[#C8A15A] bg-[#121212] border border-white/[0.04]">
                  <input
                    type="text"
                    value={block.title || ''}
                    onChange={(e) => updateBlock(index, { title: e.target.value })}
                    placeholder="Callout title (optional)..."
                    className="w-full bg-transparent text-xs font-mono uppercase tracking-wider text-[#EEE9DC] font-semibold focus:outline-none mb-2 border-none p-0"
                  />
                  <textarea
                    rows={2}
                    value={block.content || ''}
                    onChange={(e) => {
                      updateBlock(index, { content: e.target.value });
                      autoResize(e.target);
                    }}
                    placeholder="Callout content..."
                    className="w-full bg-transparent resize-none text-[16px] text-[#C8BFAE] focus:outline-none leading-relaxed border-none p-0"
                  />
                </div>
              )}

              {/* 9. Video Block */}
              {block.type === 'video' && (
                <div className="my-8 p-4 rounded-sm border border-white/[0.08] bg-[#101010]">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-[#C8A15A] block mb-2">
                    Video Embed (YouTube or Vimeo)
                  </label>
                  <input
                    type="url"
                    value={block.url || ''}
                    onChange={(e) => updateBlock(index, { url: e.target.value })}
                    placeholder="https://www.youtube.com/watch?v=... or https://vimeo.com/..."
                    className="w-full bg-[#141414] border border-white/[0.08] rounded px-3 py-2 text-xs text-[#EEE9DC] font-mono focus:outline-none"
                  />
                </div>
              )}

              {/* 10. Divider Block */}
              {block.type === 'divider' && (
                <div className="my-12 py-2 flex items-center justify-center gap-2">
                  <span className="h-px flex-1 bg-white/[0.08]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C8A15A]/60" />
                  <span className="h-px flex-1 bg-white/[0.08]" />
                </div>
              )}

              {/* Floating Slash Command Menu */}
              {slashMenu && slashMenu.blockIndex === index && (
                <div className="absolute left-0 top-full mt-2 z-50 w-72 rounded-md bg-[#101010] border border-white/[0.1] shadow-2xl overflow-hidden py-1 max-h-80 overflow-y-auto">
                  <div className="px-3 py-1.5 border-b border-white/[0.06] text-[10px] font-mono uppercase tracking-wider text-[#AAA394]/60">
                    INSERT BLOCK
                  </div>
                  {BLOCK_TYPES.filter((b) => {
                    if (!slashMenu.filter) return true;
                    const q = slashMenu.filter.toLowerCase();
                    return b.label.toLowerCase().includes(q) || b.keywords.some((k) => k.includes(q));
                  }).map((cmd, cmdIdx) => (
                    <button
                      key={cmd.label}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        const currentB = blocks[index];
                        if (
                          currentB &&
                          currentB.type === 'paragraph' &&
                          (!currentB.content.trim() || currentB.content === '/')
                        ) {
                          transformBlock(index, cmd.type, { level: cmd.level });
                        } else {
                          insertBlockAfter(index, cmd.type, { level: cmd.level });
                        }
                        setSlashMenu(null);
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
        </div>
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
