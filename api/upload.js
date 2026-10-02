import ImageKit from 'imagekit';
import { getCollection } from './_db.js';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, X-Studio-Pass',
  'Content-Type': 'application/json',
};

export const config = { api: { bodyParser: { sizeLimit: '10mb' } } };

function verifyStudio(req) {
  const pass = req.headers['x-studio-pass'];
  return pass && pass === process.env.STUDIO_PASSCODE;
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    return res.status(200).set(CORS_HEADERS).end();
  }
  Object.entries(CORS_HEADERS).forEach(([k, v]) => res.setHeader(k, v));

  if (!verifyStudio(req)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const imagekit = new ImageKit({
    publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
    urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT,
  });

  // DELETE Asset by fileId (or POST action=delete)
  if (req.method === 'DELETE' || (req.method === 'POST' && req.body?.action === 'delete')) {
    const fileId = req.query?.fileId || req.body?.fileId;
    if (!fileId) {
      return res.status(400).json({ error: 'Missing fileId' });
    }

    try {
      const col = await getCollection('posts');
      // Count other articles using this asset
      const count = await col.countDocuments({
        $or: [
          { 'coverImage.fileId': fileId },
          { 'blocks.fileId': fileId },
        ],
      });

      // If unreferenced (or reference removed), delete from ImageKit
      if (count === 0) {
        try {
          await imagekit.deleteFile(fileId);
          return res.status(200).json({ success: true, deleted: true });
        } catch (delErr) {
          console.warn('ImageKit delete warning:', delErr?.message);
          return res.status(200).json({ success: true, deleted: false, reason: delErr?.message });
        }
      }

      return res.status(200).json({
        success: true,
        deleted: false,
        reason: 'Asset is shared/referenced by another story',
      });
    } catch (err) {
      console.error('Delete asset error:', err);
      return res.status(500).json({ error: err.message || 'Failed to delete asset' });
    }
  }

  // Upload Asset
  if (req.method === 'POST') {
    try {
      const { file, fileName, folder = '/rise-journal' } = req.body;
      if (!file || !fileName) {
        return res.status(400).json({ error: 'Missing file or fileName' });
      }

      const result = await imagekit.upload({
        file,
        fileName,
        folder,
        useUniqueFileName: true,
      });

      return res.status(200).json({
        url: result.url,
        fileId: result.fileId,
        name: result.name,
        thumbnailUrl: result.thumbnailUrl,
      });
    } catch (err) {
      console.error('upload error:', err);
      return res.status(500).json({ error: err.message || 'Upload failed' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
