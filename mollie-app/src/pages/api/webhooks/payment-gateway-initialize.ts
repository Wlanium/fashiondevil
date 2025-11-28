import type { NextApiRequest, NextApiResponse } from 'next';
import { getPaymentMethods, MOLLIE_METHOD_INFO } from '@/lib/mollie';

export const config = {
  api: {
    bodyParser: true,
  },
};

interface PaymentGatewayInitializePayload {
  data: Record<string, unknown>;
  amount: number;
  sourceObject: {
    __typename: string;
    id: string;
    channel?: { slug: string };
  };
}

// This webhook is called when paymentGatewayInitialize mutation is called
// Used to get available payment methods before starting a transaction
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const payload = req.body as PaymentGatewayInitializePayload;
    console.log('Mollie Payment Gateway Initialize received:', JSON.stringify(payload, null, 2));

    const { amount } = payload;

    // Get available payment methods from Mollie
    const methods = await getPaymentMethods(amount, 'EUR');

    const methodsData = methods.map(method => ({
      id: method.id,
      name: method.description,
      icon: MOLLIE_METHOD_INFO[method.id]?.icon || '💳',
      localizedDescription: MOLLIE_METHOD_INFO[method.id]?.description || method.description,
      image: method.image.svg,
      minimumAmount: method.minimumAmount,
      maximumAmount: method.maximumAmount,
    }));

    const response = {
      data: {
        availableMethods: methodsData,
        gatewayId: 'fashiondevil.mollie',
      },
    };

    console.log('Mollie Payment Gateway Initialize response - methods:', methodsData.length);
    res.status(200).json(response);
  } catch (error) {
    console.error('Mollie payment gateway initialize error:', error);
    res.status(200).json({
      data: {
        error: error instanceof Error ? error.message : 'Mollie nicht verfuegbar',
        availableMethods: [],
      },
    });
  }
}
