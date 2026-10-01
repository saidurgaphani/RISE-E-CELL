import { getCollection } from './_db.js';
import { ObjectId } from 'mongodb';
import crypto from 'crypto';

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

export default async function handler(req, res) {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).set(CORS_HEADERS).end();
  }
  Object.entries(CORS_HEADERS).forEach(([k, v]) => res.setHeader(k, v));

  try {
    const col = await getCollection('posts');
    const { id } = req.query;

    // GET /api/posts — list published posts (public)
    // GET /api/posts?id=xxx — single post (public)
    if (req.method === 'GET') {
      if (id) {
        let query;
        if (ObjectId.isValid(id)) {
          query = { _id: new ObjectId(id) };
        } else {
          query = { slug: id };
        }
        const post = await col.findOne(query);
        if (!post) return res.status(404).json({ error: 'Not found' });
        // Only serve published to public unless studio
        if (!post.published && !verifyStudio(req)) {
          return res.status(404).json({ error: 'Not found' });
        }
        return res.status(200).json({ post: { ...post, _id: post._id.toString() } });
      }

      // List posts
      const isStudio = verifyStudio(req);
      const { tag, limit = 20, page = 1, search } = req.query;
      const filter = isStudio ? {} : { published: true };
      if (tag) filter.tags = tag;
      if (search) filter.$text = { $search: search };

      const skip = (parseInt(page) - 1) * parseInt(limit);
      const total = await col.countDocuments(filter);
      const posts = await col
        .find(filter, {
          projection: {
            title: 1, slug: 1, excerpt: 1, coverImage: 1,
            tags: 1, readTime: 1, published: 1, publishedAt: 1, createdAt: 1, views: 1,
          },
        })
        .sort({ publishedAt: -1, createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .toArray();

      return res.status(200).json({
        posts: posts.map(p => ({ ...p, _id: p._id.toString() })),
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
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
      if (!post || !post.published) {
        return res.status(404).json({ error: 'Post not found or unpublished' });
      }

      // Anonymous daily visitor fingerprint (IP + UserAgent + PostID + Date)
      const ip = (req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '127.0.0.1').split(',')[0].trim();
      const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
      const visitorHash = crypto
        .createHash('sha256')
        .update(`${ip}:${userAgent}:${post._id}:${today}`)
        .digest('hex');

      try {
        const viewsCol = await getCollection('post_views');

        // Ensure indexes (idempotent)
        viewsCol.createIndex({ postId: 1, visitorHash: 1 }, { unique: true }).catch(() => {});
        viewsCol.createIndex({ createdAt: 1 }, { expireAfterSeconds: 86400 }).catch(() => {});

        // Attempt to insert view record
        await viewsCol.insertOne({
          postId: post._id,
          visitorHash,
          createdAt: new Date(),
        });

        // Insert succeeded -> increment view count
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
        // Code 11000 = duplicate key -> already counted within 24 hours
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

    // POST /api/posts — create post
    if (req.method === 'POST') {
      const now = new Date();
      const body = req.body;
      const post = {
        title: body.title || 'Untitled',
        slug: body.slug || slugify(body.title || 'untitled'),
        excerpt: body.excerpt || '',
        content: body.content || '',
        coverImage: body.coverImage || null,
        tags: body.tags || [],
        readTime: body.readTime || estimateReadTime(body.content || ''),
        published: body.published || false,
        publishedAt: body.published ? now : null,
        createdAt: now,
        updatedAt: now,
        views: 0,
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
      // Set publishedAt when first publishing
      if (body.published) {
        const existing = await col.findOne({ _id: new ObjectId(id) });
        if (existing && !existing.publishedAt) {
          update.publishedAt = now;
        }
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
      } else if (ObjectId.isValid(id)) {
        // Cleanup fallback if post was already removed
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

function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-')
    .slice(0, 80);
}

function estimateReadTime(content) {
  const words = content.replace(/<[^>]+>/g, '').split(/\s+/).filter(Boolean).length;
  const minutes = Math.ceil(words / 200);
  return `${Math.max(1, minutes)} min read`;
}
