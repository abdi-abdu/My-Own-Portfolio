// eslint-disable-next-line @typescript-eslint/no-require-imports
const ImageKit = require('imagekit');

// This runs server-side on Vercel — the private key never reaches the browser.
const imagekit = new ImageKit({
  publicKey: process.env.VITE_IMAGEKIT_PUBLIC_KEY ?? '',
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY ?? '',
  urlEndpoint: process.env.VITE_IMAGEKIT_URL_ENDPOINT ?? '',
});

export default function handler(req: any, res: any) {
  // Allow cross-origin requests from your own domain
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
  if (!privateKey) {
    console.error('IMAGEKIT_PRIVATE_KEY env var is not set');
    return res.status(500).json({ error: 'ImageKit private key not configured' });
  }

  try {
    const authParams = imagekit.getAuthenticationParameters();
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json(authParams);
  } catch (error) {
    console.error('ImageKit auth error:', error);
    return res.status(500).json({ error: 'Failed to generate auth parameters', details: String(error) });
  }
}
