import { getCollection } from './_db.js';
import { ObjectId } from 'mongodb';
import crypto from 'crypto';
import ImageKit from 'imagekit';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, X-Studio-Pass',
  'Content-Type': 'application/json',
};

function verifyStudio(req) {
  const pass = req.headers['x-studio-pass'];
  return pass && pass === process.env.STUDIO_PASSCODE;
}

function slugify(text) {
  if (!text) return '';
  return String(text)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/['’‘"`]/g, '')
    .replace(/[^\p{L}\p{N}\p{M}-]+/gu, ' ')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function getUniqueSlug(col, baseText, excludeId = null) {
  const base = slugify(baseText) || 'untitled-story';
  let candidate = base;
  let counter = 1;
  while (true) {
    const query = { slug: candidate };
    if (excludeId && ObjectId.isValid(excludeId)) {
      query._id = { $ne: new ObjectId(excludeId) };
    }
    const exists = await col.findOne(query);
    if (!exists) return candidate;
    counter++;
    candidate = `${base}-${counter}`;
  }
}

function estimateReadTime(content = '', blocks = null) {
  let text = '';
  if (Array.isArray(blocks)) {
    for (const b of blocks) {
      if (b.content) text += ' ' + b.content;
      if (Array.isArray(b.items)) text += ' ' + b.items.join(' ');
      if (b.code) text += ' ' + b.code;
    }
  } else {
    text = content;
  }
  const words = text.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  const minutes = Math.ceil(words / 200);
  return `${Math.max(1, minutes)} MIN READ`;
}

export default async function handler(req, res) {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).set(CORS_HEADERS).end();
  }
  Object.entries(CORS_HEADERS).forEach(([k, v]) => res.setHeader(k, v));

  try {
    const col = await getCollection('posts');
    const { id } = req.query;

    // GET /api/posts — list published posts (public) or all posts (studio)
    // GET /api/posts?id=xxx — single post (public or studio)
    if (req.method === 'GET') {
      if (id) {
        let post = null;
        if (ObjectId.isValid(id)) {
          post = await col.findOne({ _id: new ObjectId(id) });
        }
        if (!post) {
          post = await col.findOne({ slug: id });
        }
        if (!post) return res.status(404).json({ error: 'Not found' });

        // Only serve published articles to public unless authenticated studio
        const isPubliclyVisible = post.published && post.status !== 'hidden';
        if (!isPubliclyVisible && !verifyStudio(req)) {
          return res.status(404).json({ error: 'Not found' });
        }
        return res.status(200).json({
          post: {
            ...post,
            _id: post._id.toString(),
            category: post.category || 'INNOVATION',
            status: post.status || (post.published ? 'published' : 'draft'),
            blocks: Array.isArray(post.blocks) ? post.blocks : [],
          },
        });
      }

      // List posts
      const isStudio = verifyStudio(req);
      const { tag, category, limit = 50, page = 1, search, filter: tabFilter } = req.query;

      let mongoFilter = {};
      if (!isStudio) {
        mongoFilter = { published: true, status: { $ne: 'hidden' } };
      } else {
        if (tabFilter === 'PUBLISHED') {
          mongoFilter = { published: true, status: { $ne: 'hidden' } };
        } else if (tabFilter === 'HIDDEN') {
          mongoFilter = { status: 'hidden' };
        } else if (tabFilter === 'DRAFTS') {
          mongoFilter = { $or: [{ status: 'draft' }, { published: false, status: { $ne: 'hidden' } }] };
        }
      }

      if (tag) mongoFilter.tags = tag;
      if (category && category !== 'ALL') mongoFilter.category = category.toUpperCase();
      if (search) {
        const regex = new RegExp(search.trim(), 'i');
        mongoFilter.$or = [
          { title: regex },
          { excerpt: regex },
          { tags: regex },
          { category: regex },
        ];
      }

      const skip = (parseInt(page) - 1) * parseInt(limit);
      const total = await col.countDocuments(mongoFilter);

      const posts = await col
        .find(mongoFilter, {
          projection: {
            title: 1,
            slug: 1,
            excerpt: 1,
            category: 1,
            coverImage: 1,
            tags: 1,
            readTime: 1,
            status: 1,
            published: 1,
            publishedAt: 1,
            createdAt: 1,
            updatedAt: 1,
            views: 1,
          },
        })
        .sort({ publishedAt: -1, createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .toArray();

      // If Studio requested, also compute total counts for all tabs dynamically
      let counts = null;
      if (isStudio) {
        const [allCount, pubCount, hidCount, dftCount] = await Promise.all([
          col.countDocuments({}),
          col.countDocuments({ published: true, status: { $ne: 'hidden' } }),
          col.countDocuments({ status: 'hidden' }),
          col.countDocuments({ $or: [{ status: 'draft' }, { published: false, status: { $ne: 'hidden' } }] }),
        ]);
        counts = {
          all: allCount,
          published: pubCount,
          hidden: hidCount,
          drafts: dftCount,
        };
      }

      return res.status(200).json({
        posts: posts.map((p) => ({
          ...p,
          _id: p._id.toString(),
          category: p.category || 'INNOVATION',
          status: p.status || (p.published ? 'published' : 'draft'),
        })),
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        counts,
      });
    }

    // Public view count increment (Deduplicated 24-hour window per visitor)
    if (req.method === 'POST' && (req.query.action === 'view' || req.body?.action === 'view')) {
      const targetId = req.query.id || req.body?.id;
      if (!targetId) return res.status(400).json({ error: 'Missing post id' });

      // If requested by authenticated Studio editor/preview, do not count views
      if (verifyStudio(req)) {
        const query = ObjectId.isValid(targetId) ? { _id: new ObjectId(targetId) } : { slug: targetId };
        const p = await col.findOne(query);
        return res.status(200).json({ counted: false, studio: true, views: p?.views || 0 });
      }

      // Filter out automated bots, scrapers, and preview crawlers
      const userAgent = (req.headers['user-agent'] || '').toLowerCase();
      const isBot = /bot|spider|crawl|slurp|facebookexternalhit|whatsapp|telegram|preview|lighthouse/i.test(userAgent);
      if (isBot) {
        return res.status(200).json({ counted: false, bot: true });
      }

      const query = ObjectId.isValid(targetId) ? { _id: new ObjectId(targetId) } : { slug: targetId };
      const post = await col.findOne(query);
      if (!post || !post.published || post.status === 'hidden') {
        return res.status(404).json({ error: 'Post not found or unpublished' });
      }

      // Anonymous daily visitor fingerprint (IP + UserAgent + PostID + Date)
      const ip = (req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '127.0.0.1').split(',')[0].trim();
      const today = new Date().toISOString().slice(0, 10);
      const visitorHash = crypto
        .createHash('sha256')
        .update(`${ip}:${userAgent}:${post._id}:${today}`)
        .digest('hex');

      try {
        const viewsCol = await getCollection('post_views');
        viewsCol.createIndex({ postId: 1, visitorHash: 1 }, { unique: true }).catch(() => {});
        viewsCol.createIndex({ createdAt: 1 }, { expireAfterSeconds: 86400 }).catch(() => {});

        await viewsCol.insertOne({
          postId: post._id,
          visitorHash,
          createdAt: new Date(),
        });

        const updated = await col.findOneAndUpdate(
          { _id: post._id },
          { $inc: { views: 1 } },
          { returnDocument: 'after' }
        );

        return res.status(200).json({
          counted: true,
          views: updated?.views ?? (post.views + 1),
        });
      } catch (err) {
        if (err.code === 11000) {
          return res.status(200).json({
            counted: false,
            message: 'Already recorded within 24-hour window',
            views: post.views || 0,
          });
        }
        console.error('Error tracking view:', err);
        return res.status(200).json({ counted: false, views: post.views || 0 });
      }
    }

    // All studio write operations require studio pass
    if (!verifyStudio(req)) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Duplicate Story Action
    if (req.method === 'POST' && (req.query.action === 'duplicate' || req.body?.action === 'duplicate')) {
      const targetId = req.query.id || req.body?.id;
      if (!targetId) return res.status(400).json({ error: 'Missing post id to duplicate' });

      const query = ObjectId.isValid(targetId) ? { _id: new ObjectId(targetId) } : { slug: targetId };
      const original = await col.findOne(query);
      if (!original) return res.status(404).json({ error: 'Original story not found' });

      const now = new Date();
      const newTitle = `${original.title || 'Untitled'} (Copy)`;
      const newSlug = await getUniqueSlug(col, newTitle);

      const duplicatedPost = {
        title: newTitle,
        slug: newSlug,
        subtitle: original.subtitle || original.excerpt || '',
        excerpt: original.excerpt || original.subtitle || '',
        category: original.category || 'INNOVATION',
        coverImage: original.coverImage || null,
        tags: Array.isArray(original.tags) ? [...original.tags] : [],
        blocks: Array.isArray(original.blocks)
          ? original.blocks.map((b) => ({ ...b, id: 'b_' + Math.random().toString(36).substring(2, 9) }))
          : [],
        content: original.content || '',
        readTime: original.readTime || estimateReadTime(original.content || '', original.blocks),
        status: 'draft',
        published: false,
        publishedAt: null,
        createdAt: now,
        updatedAt: now,
        views: 0,
      };

      const result = await col.insertOne(duplicatedPost);
      return res.status(201).json({
        post: { ...duplicatedPost, _id: result.insertedId.toString() },
      });
    }

    // POST /api/posts — create post
    if (req.method === 'POST') {
      const now = new Date();
      const body = req.body;
      const status = body.status || (body.published ? 'published' : 'draft');
      const isPublished = status === 'published';

      const blocks = Array.isArray(body.blocks) ? body.blocks : [];
      const content = body.content || '';
      const rawTitle = (body.title || '').trim();
      const title = rawTitle || 'Untitled Story';
      const titleSlug = slugify(rawTitle);
      let baseSlug = 'untitled-story';
      if (titleSlug && titleSlug !== 'untitled' && titleSlug !== 'untitled-story') {
        baseSlug = titleSlug;
      } else if (body.slug) {
        baseSlug = slugify(body.slug) || 'untitled-story';
      } else if (titleSlug) {
        baseSlug = titleSlug;
      }
      const slug = await getUniqueSlug(col, baseSlug);
      const category = (body.category || 'INNOVATION').toUpperCase();

      const post = {
        title,
        slug,
        subtitle: body.subtitle || body.excerpt || '',
        excerpt: body.excerpt || body.subtitle || '',
        category,
        blocks,
        content,
        coverImage: body.coverImage || null,
        tags: Array.isArray(body.tags) ? body.tags : [],
        readTime: body.readTime || estimateReadTime(content, blocks),
        status,
        published: isPublished,
        publishedAt: body.publishedAt ? new Date(body.publishedAt) : (isPublished ? now : null),
        createdAt: now,
        updatedAt: now,
        views: 0,
        seo: body.seo || { title, description: body.excerpt || '' },
      };

      const result = await col.insertOne(post);
      return res.status(201).json({ post: { ...post, _id: result.insertedId.toString() } });
    }

    // PATCH /api/posts?id=xxx — update post
    if (req.method === 'PATCH') {
      if (!id) return res.status(400).json({ error: 'Missing id' });
      const body = req.body;
      const now = new Date();
      const update = { ...body, updatedAt: now };

      // Category
      if (body.category) {
        update.category = body.category.toUpperCase();
      }

      // Ensure status and published stay synchronized
      if (body.status !== undefined) {
        update.status = body.status;
        update.published = body.status === 'published';
      } else if (body.published !== undefined) {
        update.published = !!body.published;
        update.status = body.published ? 'published' : 'draft';
      }

      // Accept explicit publishedAt from the client (Post Date picker)
      if (body.publishedAt) {
        update.publishedAt = new Date(body.publishedAt);
      } else if (update.published) {
        // If becoming published and no publishedAt set yet, default to now
        const existing = await col.findOne({ _id: new ObjectId(id) });
        if (existing && !existing.publishedAt) {
          update.publishedAt = now;
        }
      }

      // Handle unique slug from latest title or explicit slug
      if (body.title !== undefined) {
        const rawTitle = String(body.title || '').trim();
        const titleSlug = slugify(rawTitle);
        if (titleSlug && titleSlug !== 'untitled' && titleSlug !== 'untitled-story') {
          // A real title exists: always generate slug from the title
          update.slug = await getUniqueSlug(col, titleSlug, id);
        } else if (body.slug) {
          update.slug = await getUniqueSlug(col, slugify(body.slug) || 'untitled-story', id);
        } else if (titleSlug) {
          update.slug = await getUniqueSlug(col, titleSlug, id);
        }
      } else if (body.slug) {
        update.slug = await getUniqueSlug(col, slugify(body.slug) || 'untitled-story', id);
      }

      // Maintain blocks and content
      if (Array.isArray(body.blocks)) {
        update.blocks = body.blocks;
      }
      if (body.content !== undefined) {
        update.content = body.content;
      }

      // Recalculate reading time if content changed
      if (body.blocks || body.content) {
        update.readTime = body.readTime || estimateReadTime(body.content || '', body.blocks);
      }

      delete update._id;
      const result = await col.findOneAndUpdate(
        { _id: new ObjectId(id) },
        { $set: update },
        { returnDocument: 'after' }
      );
      if (!result) return res.status(404).json({ error: 'Not found' });
      return res.status(200).json({ post: { ...result, _id: result._id.toString() } });
    }

    // DELETE /api/posts?id=xxx
    if (req.method === 'DELETE') {
      if (!id) return res.status(400).json({ error: 'Missing id' });
      const targetQuery = ObjectId.isValid(id) ? { _id: new ObjectId(id) } : { slug: id };
      const post = await col.findOne(targetQuery);

      if (post) {
        const postObjId = post._id;

        // Collect all ImageKit fileIds from this post (cover image + body image blocks)
        const fileIdsToDelete = [];
        if (post.coverImage && typeof post.coverImage === 'object' && post.coverImage.fileId) {
          fileIdsToDelete.push(post.coverImage.fileId);
        }
        if (Array.isArray(post.blocks)) {
          for (const b of post.blocks) {
            if (b.type === 'image' && b.fileId) {
              fileIdsToDelete.push(b.fileId);
            }
          }
        }

        // 1. Delete post from posts collection
        await col.deleteOne({ _id: postObjId });

        // 2. Cascade delete all view records for this post from post_views
        try {
          const viewsCol = await getCollection('post_views');
          await viewsCol.deleteMany({
            $or: [
              { postId: postObjId },
              { postId: postObjId.toString() },
            ],
          });
        } catch (viewsErr) {
          console.warn('Failed to cleanup post_views for deleted post:', viewsErr);
        }

        // 3. Clean up ImageKit assets if unreferenced in other posts
        if (fileIdsToDelete.length > 0 && process.env.IMAGEKIT_PRIVATE_KEY) {
          try {
            const imagekit = new ImageKit({
              publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
              privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
              urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT,
            });

            for (const fId of fileIdsToDelete) {
              const otherCount = await col.countDocuments({
                _id: { $ne: postObjId },
                $or: [
                  { 'coverImage.fileId': fId },
                  { 'blocks.fileId': fId },
                ],
              });
              if (otherCount === 0) {
                await imagekit.deleteFile(fId).catch(() => {});
              }
            }
          } catch (ikErr) {
            console.warn('ImageKit cleanup warning on delete:', ikErr?.message);
          }
        }
      } else if (ObjectId.isValid(id)) {
        await col.deleteOne({ _id: new ObjectId(id) });
        try {
          const viewsCol = await getCollection('post_views');
          await viewsCol.deleteMany({
            $or: [
              { postId: new ObjectId(id) },
              { postId: id },
            ],
          });
        } catch {}
      }

      return res.status(200).json({ success: true });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('posts handler error:', err);
    return res.status(500).json({
      error: 'Internal server error',
      details: err?.message || String(err),
    });
  }
}
