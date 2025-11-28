import type { NextApiRequest, NextApiResponse } from 'next';
import { getPayment } from '@/lib/mollie';

export const config = {
  api: {
    bodyParser: true,
  },
};

/**
 * Mollie Webhook Handler
 *
 * This endpoint is called by Mollie when a payment status changes.
 * Mollie sends a POST with the payment ID, and we need to fetch
 * the actual payment details to get the status.
 *
 * In a production setup, this would:
 * 1. Verify the webhook signature
 * 2. Fetch payment details from Mollie
 * 3. Update the Saleor transaction status via API
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Mollie sends the payment ID in the body
    const { id: paymentId } = req.body;

    if (!paymentId) {
      console.log('Mollie webhook received without payment ID');
      return res.status(200).send('OK');
    }

    console.log('Mollie webhook received for payment:', paymentId);

    // Fetch payment details from Mollie
    const payment = await getPayment(paymentId);
    console.log('Mollie payment status:', payment.status, 'Method:', payment.method);

    // Here you would update Saleor with the payment status
    // This requires making a GraphQL mutation to Saleor API
    // For now, we just log and acknowledge

    // TODO: Implement Saleor transaction update
    // Example: Call transactionUpdate mutation with new status

    // Always return 200 to acknowledge receipt
    res.status(200).send('OK');
  } catch (error) {
    console.error('Mollie webhook error:', error);
    // Still return 200 to prevent Mollie from retrying
    res.status(200).send('OK');
  }
}
