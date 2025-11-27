import type { NextApiRequest, NextApiResponse } from 'next';
import { loadSettings } from '../settings';

// Internal API for JTL-Connector to fetch its configuration
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Simple internal auth via shared secret
  const authHeader = req.headers.authorization;
  const expectedToken = process.env.INTERNAL_API_TOKEN || 'fashiondevil-internal';

  if (authHeader !== `Bearer ${expectedToken}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const settings = loadSettings();

    // Return JTL config (unmasked for internal use)
    res.status(200).json({
      token: settings.jtl.token,
      enabled: settings.jtl.enabled,
    });
  } catch (error) {
    console.error('Failed to load JTL config:', error);
    res.status(500).json({ error: 'Failed to load configuration' });
  }
}
