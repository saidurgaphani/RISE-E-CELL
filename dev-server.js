// Local dev API server — mirrors Vercel serverless function behaviour
// Run: node dev-server.js
// Reads .env automatically

import 'dotenv/config';
import express from 'express';
import cors from 'cors';

// Import API handlers
import postsHandler from './api/posts.js';
import uploadHandler from './api/upload.js';
import authHandler from './api/auth.js';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json({ limit: '12mb' }));

// Wrap Vercel-style handler into Express
function wrap(handler) {
  return async (req, res) => {
    // Merge route params into query (req.query is read-only in newer Express)
    const merged = { ...req.query, ...req.params };
    Object.defineProperty(req, 'query', { value: merged, writable: true, configurable: true });
    try {
      await handler(req, res);
    } catch (err) {
      console.error('Handler error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  };
}

app.all('/api/posts', wrap(postsHandler));
app.all('/api/upload', wrap(uploadHandler));
app.all('/api/auth', wrap(authHandler));

app.listen(PORT, () => {
  console.log(`\n  🔶 RISE API server → http://localhost:${PORT}`);
  console.log(`  Studio passcode  → ${process.env.STUDIO_PASSCODE || '(not set)'}`);
  console.log(`  MongoDB DB       → ${process.env.MONGODB_DB || 'rise'}\n`);
});
