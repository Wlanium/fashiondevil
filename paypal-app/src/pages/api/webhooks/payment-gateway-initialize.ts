import type { NextApiRequest, NextApiResponse } from 'next';

export const config = {
  api: {
    bodyParser: true,
  },
};

// This webhook is called when the storefront queries available payment gateways
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    console.log('Payment Gateway Initialize received:', JSON.stringify(req.body, null, 2));

    // Return PayPal configuration data for the storefront
    const response = {
      data: {
        paypalClientId: process.env.PAYPAL_CLIENT_ID,
        paypalMode: process.env.PAYPAL_MODE || 'sandbox',
      },
    };

    res.status(200).json(response);
  } catch (error) {
    console.error('Payment gateway initialize error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
