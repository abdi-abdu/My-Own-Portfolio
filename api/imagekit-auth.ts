import ImageKit from 'imagekit';

// This runs server-side on Vercel — the private key never reaches the browser.
const imagekit = new ImageKit({
  publicKey: process.env.VITE_IMAGEKIT_PUBLIC_KEY ?? '',
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY ?? '',
  urlEndpoint: process.env.VITE_IMAGEKIT_URL_ENDPOINT ?? '',
});

export default function handler(req: any, res: any) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const authParams = imagekit.getAuthenticationParameters();
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json(authParams);
  } catch (error) {
    console.error('ImageKit auth error:', error);
    return res.status(500).json({ error: 'Failed to generate auth parameters' });
  }
}
