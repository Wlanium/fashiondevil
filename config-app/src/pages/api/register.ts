import type { NextApiRequest, NextApiResponse } from 'next';
import { writeFileSync, existsSync, mkdirSync } from 'fs';

const CONFIG_DIR = '/app/data';
const AUTH_FILE = `${CONFIG_DIR}/auth.json`;

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { auth_token, saleor_api_url } = req.body;

    // Store auth data for later API calls
    if (!existsSync(CONFIG_DIR)) {
      mkdirSync(CONFIG_DIR, { recursive: true });
    }

    writeFileSync(AUTH_FILE, JSON.stringify({
      authToken: auth_token,
      saleorApiUrl: saleor_api_url,
      registeredAt: new Date().toISOString(),
    }, null, 2));

    console.log('Config App registered with Saleor');
    res.status(200).json({ success: true });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
}
