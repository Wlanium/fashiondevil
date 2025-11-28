import type { NextApiRequest, NextApiResponse } from 'next';

// This endpoint receives the auth token from Saleor during app installation
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { auth_token, saleor_api_url } = req.body;

    // In production, store these securely (database, env, etc.)
    console.log('Mollie App registered with Saleor:');
    console.log('  API URL:', saleor_api_url);
    console.log('  Auth Token:', auth_token?.substring(0, 20) + '...');

    // For now, we'll just acknowledge the registration
    // In a real app, you'd store the token for making authenticated API calls

    res.status(200).json({ success: true });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
}
