/**
 * Mollie API Client
 * Supports: iDEAL, SEPA, Sofort, Giropay, EPS, Bancontact, Klarna, Credit Card
 */

const MOLLIE_API_BASE = 'https://api.mollie.com/v2';

interface MolliePayment {
  id: string;
  status: string;
  amount: {
    value: string;
    currency: string;
  };
  description: string;
  redirectUrl: string;
  webhookUrl: string;
  method: string | null;
  _links: {
    checkout?: { href: string };
    self: { href: string };
  };
}

interface MolliePaymentMethod {
  id: string;
  description: string;
  minimumAmount: { value: string; currency: string };
  maximumAmount: { value: string; currency: string } | null;
  image: {
    size1x: string;
    size2x: string;
    svg: string;
  };
}

function getApiKey(): string {
  const apiKey = process.env.MOLLIE_API_KEY;
  if (!apiKey) {
    throw new Error('MOLLIE_API_KEY not configured');
  }
  return apiKey;
}

/**
 * Create a new Mollie payment
 */
export async function createPayment(
  amount: number,
  currency: string,
  description: string,
  redirectUrl: string,
  webhookUrl: string,
  method?: string,
  metadata?: Record<string, string>
): Promise<MolliePayment> {
  const response = await fetch(`${MOLLIE_API_BASE}/payments`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${getApiKey()}`,
    },
    body: JSON.stringify({
      amount: {
        value: amount.toFixed(2),
        currency: currency,
      },
      description,
      redirectUrl,
      webhookUrl,
      method: method || null, // null = show all available methods
      metadata,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Mollie create payment failed: ${error.detail || error.title}`);
  }

  return response.json();
}

/**
 * Get payment details
 */
export async function getPayment(paymentId: string): Promise<MolliePayment> {
  const response = await fetch(`${MOLLIE_API_BASE}/payments/${paymentId}`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${getApiKey()}`,
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Mollie get payment failed: ${error.detail || error.title}`);
  }

  return response.json();
}

/**
 * Get available payment methods for an amount
 */
export async function getPaymentMethods(
  amount?: number,
  currency: string = 'EUR'
): Promise<MolliePaymentMethod[]> {
  let url = `${MOLLIE_API_BASE}/methods?includeWallets=applepay`;

  if (amount) {
    url += `&amount[value]=${amount.toFixed(2)}&amount[currency]=${currency}`;
  }

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${getApiKey()}`,
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Mollie get methods failed: ${error.detail || error.title}`);
  }

  const data = await response.json();
  return data._embedded?.methods || [];
}

/**
 * Map Mollie payment status to Saleor transaction result
 */
export function mapMollieStatusToSaleor(status: string): string {
  switch (status) {
    case 'paid':
      return 'CHARGE_SUCCESS';
    case 'pending':
    case 'open':
      return 'CHARGE_ACTION_REQUIRED';
    case 'canceled':
    case 'expired':
      return 'CHARGE_FAILURE';
    case 'failed':
      return 'CHARGE_FAILURE';
    default:
      return 'CHARGE_ACTION_REQUIRED';
  }
}

/**
 * Mollie payment methods with icons and descriptions
 */
export const MOLLIE_METHOD_INFO: Record<string, { icon: string; name: string; description: string }> = {
  ideal: { icon: '🏦', name: 'iDEAL', description: 'Direkt via Bank (NL)' },
  bancontact: { icon: '🇧🇪', name: 'Bancontact', description: 'Belgian payment' },
  sofort: { icon: '⚡', name: 'Sofort', description: 'Sofortueberweisung' },
  giropay: { icon: '🏛️', name: 'Giropay', description: 'Online-Banking (DE)' },
  eps: { icon: '🇦🇹', name: 'EPS', description: 'e-Payment Standard (AT)' },
  creditcard: { icon: '💳', name: 'Kreditkarte', description: 'Visa, Mastercard, Amex' },
  applepay: { icon: '🍎', name: 'Apple Pay', description: 'Apple Wallet' },
  paypal: { icon: '💙', name: 'PayPal', description: 'PayPal Konto' },
  klarnapaylater: { icon: '🛍️', name: 'Klarna', description: 'Rechnung' },
  klarnasliceit: { icon: '📅', name: 'Klarna Ratenkauf', description: 'In Raten zahlen' },
  sepadirectdebit: { icon: '💶', name: 'SEPA Lastschrift', description: 'Bankeinzug' },
  banktransfer: { icon: '🏦', name: 'Ueberweisung', description: 'Manuelle Ueberweisung' },
};
