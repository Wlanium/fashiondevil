import type { NextApiRequest, NextApiResponse } from 'next';
import { captureOrder, getOrder } from '@/lib/paypal';

export const config = {
  api: {
    bodyParser: true,
  },
};

interface TransactionProcessPayload {
  action: {
    amount: number;
    currency: string;
    actionType: string;
  };
  data: {
    paypalOrderId?: string;
  };
  merchantReference: string;
  sourceObject: {
    __typename: string;
    id: string;
  };
}

// This webhook is called when transactionProcess mutation is called
// (after customer completes payment on PayPal)
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const payload = req.body as TransactionProcessPayload;
    console.log('Transaction Process received:', JSON.stringify(payload, null, 2));

    const { action, data } = payload;
    const paypalOrderId = data.paypalOrderId;

    if (!paypalOrderId) {
      throw new Error('PayPal Order ID missing');
    }

    // First, check the order status
    const orderDetails = await getOrder(paypalOrderId);
    console.log('PayPal order status:', orderDetails.status);

    let response;

    if (orderDetails.status === 'APPROVED') {
      // Customer approved, now capture the payment
      const captureResult = await captureOrder(paypalOrderId);
      console.log('PayPal capture result:', captureResult.status);

      if (captureResult.status === 'COMPLETED') {
        response = {
          pspReference: paypalOrderId,
          result: 'CHARGE_SUCCESS',
          amount: action.amount,
          message: 'Zahlung erfolgreich',
        };
      } else {
        response = {
          pspReference: paypalOrderId,
          result: 'CHARGE_FAILURE',
          amount: action.amount,
          message: `PayPal Status: ${captureResult.status}`,
        };
      }
    } else if (orderDetails.status === 'COMPLETED') {
      // Already captured
      response = {
        pspReference: paypalOrderId,
        result: 'CHARGE_SUCCESS',
        amount: action.amount,
        message: 'Zahlung bereits abgeschlossen',
      };
    } else {
      // Not approved yet or failed
      response = {
        pspReference: paypalOrderId,
        result: 'CHARGE_ACTION_REQUIRED',
        amount: action.amount,
        message: `Bitte PayPal-Zahlung abschliessen (Status: ${orderDetails.status})`,
      };
    }

    console.log('Transaction Process response:', response);
    res.status(200).json(response);
  } catch (error) {
    console.error('Transaction process error:', error);
    res.status(200).json({
      result: 'CHARGE_FAILURE',
      message: error instanceof Error ? error.message : 'PayPal Fehler',
      pspReference: `error-${Date.now()}`,
      amount: 0,
    });
  }
}
