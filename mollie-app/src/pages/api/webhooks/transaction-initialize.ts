import type { NextApiRequest, NextApiResponse } from 'next';
import { createPayment, getPaymentMethods, MOLLIE_METHOD_INFO } from '@/lib/mollie';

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
  data: {
    mollieMethod?: string;
  };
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
    billingAddress?: {
      firstName: string;
      lastName: string;
      streetAddress1: string;
      city: string;
      postalCode: string;
      country: { code: string };
    };
  };
}

const APP_URL = process.env.APP_URL || 'http://localhost:3003';
const SHOP_URL = process.env.SHOP_URL || 'https://shop.fashiondevil.de';

// This webhook is called when transactionInitialize mutation is called
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const payload = req.body as TransactionInitializePayload;
    console.log('Mollie Transaction Initialize received:', JSON.stringify(payload, null, 2));

    const { action, merchantReference, data, sourceObject } = payload;
    const amount = action.amount;
    const currency = action.currency;
    const mollieMethod = data?.mollieMethod;

    // Build description
    const description = `FashionDevil Bestellung ${merchantReference}`;

    // Redirect URLs
    const redirectUrl = `${SHOP_URL}/checkout?payment=success&reference=${merchantReference}`;
    const webhookUrl = `${APP_URL}/api/webhooks/mollie-webhook`;

    // Create Mollie payment
    const molliePayment = await createPayment(
      amount,
      currency,
      description,
      redirectUrl,
      webhookUrl,
      mollieMethod, // Can be specific method or null for method selection page
      {
        checkoutId: sourceObject.id,
        merchantReference,
      }
    );

    console.log('Mollie payment created:', molliePayment.id, 'Status:', molliePayment.status);

    // Get the checkout URL where customer completes payment
    const checkoutUrl = molliePayment._links.checkout?.href;

    // Get available payment methods for the response
    const availableMethods = await getPaymentMethods(amount, currency);
    const methodsInfo = availableMethods.map(m => ({
      id: m.id,
      name: m.description,
      icon: MOLLIE_METHOD_INFO[m.id]?.icon || '💳',
      image: m.image.svg,
    }));

    // Return response to Saleor
    const response = {
      pspReference: molliePayment.id,
      result: 'CHARGE_ACTION_REQUIRED',
      amount: amount,
      data: {
        molliePaymentId: molliePayment.id,
        checkoutUrl: checkoutUrl,
        availableMethods: methodsInfo,
      },
      message: 'Bitte waehlen Sie eine Zahlungsmethode',
      actions: checkoutUrl ? [checkoutUrl] : [],
    };

    console.log('Mollie Transaction Initialize response:', response);
    res.status(200).json(response);
  } catch (error) {
    console.error('Mollie transaction initialize error:', error);
    res.status(200).json({
      result: 'CHARGE_FAILURE',
      message: error instanceof Error ? error.message : 'Mollie Fehler',
      pspReference: `error-${Date.now()}`,
      amount: 0,
    });
  }
}
