import type { NextApiRequest, NextApiResponse } from 'next';
import { getPayment, mapMollieStatusToSaleor } from '@/lib/mollie';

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
    molliePaymentId?: string;
  };
  merchantReference: string;
  sourceObject: {
    __typename: string;
    id: string;
  };
}

// This webhook is called when transactionProcess mutation is called
// (after customer returns from Mollie payment page)
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const payload = req.body as TransactionProcessPayload;
    console.log('Mollie Transaction Process received:', JSON.stringify(payload, null, 2));

    const { action, data } = payload;
    const molliePaymentId = data.molliePaymentId;

    if (!molliePaymentId) {
      throw new Error('Mollie Payment ID missing');
    }

    // Get payment status from Mollie
    const molliePayment = await getPayment(molliePaymentId);
    console.log('Mollie payment status:', molliePayment.status);

    // Map Mollie status to Saleor result
    const result = mapMollieStatusToSaleor(molliePayment.status);

    let message: string;
    switch (molliePayment.status) {
      case 'paid':
        message = 'Zahlung erfolgreich';
        break;
      case 'pending':
        message = 'Zahlung wird verarbeitet';
        break;
      case 'open':
        message = 'Bitte schliessen Sie die Zahlung ab';
        break;
      case 'canceled':
        message = 'Zahlung abgebrochen';
        break;
      case 'expired':
        message = 'Zahlung abgelaufen';
        break;
      case 'failed':
        message = 'Zahlung fehlgeschlagen';
        break;
      default:
        message = `Status: ${molliePayment.status}`;
    }

    const response = {
      pspReference: molliePaymentId,
      result: result,
      amount: action.amount,
      message: message,
      data: {
        mollieStatus: molliePayment.status,
        method: molliePayment.method,
      },
    };

    console.log('Mollie Transaction Process response:', response);
    res.status(200).json(response);
  } catch (error) {
    console.error('Mollie transaction process error:', error);
    res.status(200).json({
      result: 'CHARGE_FAILURE',
      message: error instanceof Error ? error.message : 'Mollie Fehler',
      pspReference: `error-${Date.now()}`,
      amount: 0,
    });
  }
}
