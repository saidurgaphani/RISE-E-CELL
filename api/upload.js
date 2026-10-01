import ImageKit from 'imagekit';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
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

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const imagekit = new ImageKit({
      publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
      privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
      urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT,
    });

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
