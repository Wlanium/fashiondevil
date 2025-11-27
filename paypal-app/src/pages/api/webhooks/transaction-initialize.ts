import type { NextApiRequest, NextApiResponse } from 'next';
import { createOrder } from '@/lib/paypal';

export const config = {
  api: {
    bodyParser: true,
  },
};

interface TransactionInitializePayload {
  action: {
    amount: number;
    currency: string;
    actionType: string;
  };
  data: Record<string, unknown>;
  merchantReference: string;
  sourceObject: {
    __typename: string;
    id: string;
    totalPrice?: {
      gross: {
        amount: number;
        currency: string;
      };
    };
    email?: string;
  };
}

// This webhook is called when transactionInitialize mutation is called
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const payload = req.body as TransactionInitializePayload;
    console.log('Transaction Initialize received:', JSON.stringify(payload, null, 2));

    const { action, merchantReference } = payload;
    const amount = action.amount;
    const currency = action.currency;

    // Create PayPal order
    const paypalOrder = await createOrder(amount, currency, merchantReference);
    console.log('PayPal order created:', paypalOrder.id);

    // Find the approval URL for the customer
    const approvalLink = paypalOrder.links.find(link => link.rel === 'approve');

    // Return response to Saleor
    // CHARGE_ACTION_REQUIRED means customer needs to complete payment on PayPal
    const response = {
      pspReference: paypalOrder.id,
      result: 'CHARGE_ACTION_REQUIRED',
      amount: amount,
      data: {
        paypalOrderId: paypalOrder.id,
        approvalUrl: approvalLink?.href,
        paypalClientId: process.env.PAYPAL_CLIENT_ID,
      },
      message: 'Bitte zahlen Sie mit PayPal',
      actions: approvalLink ? [approvalLink.href] : [],
    };

    console.log('Transaction Initialize response:', response);
    res.status(200).json(response);
  } catch (error) {
    console.error('Transaction initialize error:', error);
    res.status(200).json({
      result: 'CHARGE_FAILURE',
      message: error instanceof Error ? error.message : 'PayPal Fehler',
      pspReference: `error-${Date.now()}`,
      amount: 0,
    });
  }
}
