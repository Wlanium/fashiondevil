import type { NextApiRequest, NextApiResponse } from 'next';

const APP_URL = process.env.APP_URL || 'http://localhost:3003';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const manifest = {
    id: 'fashiondevil.mollie',
    version: '1.0.0',
    name: 'FashionDevil Mollie',
    about: 'Mollie Payment Gateway - iDEAL, SEPA, Sofort, Giropay, Klarna & mehr',
    permissions: ['HANDLE_PAYMENTS', 'HANDLE_CHECKOUTS'],
    appUrl: APP_URL,
    configurationUrl: `${APP_URL}/configuration`,
    tokenTargetUrl: `${APP_URL}/api/register`,
    dataPrivacyUrl: `${APP_URL}/privacy`,
    homepageUrl: 'https://fashiondevil.de',
    supportUrl: 'mailto:support@fashiondevil.de',
    brand: {
      logo: {
        default: `${APP_URL}/mollie-logo.png`,
      },
    },
    webhooks: [
      {
        name: 'Transaction Initialize Session',
        asyncEvents: [],
        syncEvents: ['TRANSACTION_INITIALIZE_SESSION'],
        query: `
          subscription {
            event {
              ... on TransactionInitializeSession {
                action {
                  amount
                  currency
                  actionType
                }
                data
                merchantReference
                sourceObject {
                  __typename
                  ... on Checkout {
                    id
                    totalPrice {
                      gross {
                        amount
                        currency
                      }
                    }
                    billingAddress {
                      firstName
                      lastName
                      streetAddress1
                      city
                      postalCode
                      country {
                        code
                      }
                    }
                    email
                  }
                  ... on Order {
                    id
                    total {
                      gross {
                        amount
                        currency
                      }
                    }
                  }
                }
              }
            }
          }
        `,
        targetUrl: `${APP_URL}/api/webhooks/transaction-initialize`,
        isActive: true,
      },
      {
        name: 'Transaction Process Session',
        asyncEvents: [],
        syncEvents: ['TRANSACTION_PROCESS_SESSION'],
        query: `
          subscription {
            event {
              ... on TransactionProcessSession {
                action {
                  amount
                  currency
                  actionType
                }
                data
                merchantReference
                sourceObject {
                  __typename
                  ... on Checkout {
                    id
                  }
                  ... on Order {
                    id
                  }
                }
              }
            }
          }
        `,
        targetUrl: `${APP_URL}/api/webhooks/transaction-process`,
        isActive: true,
      },
      {
        name: 'Payment Gateway Initialize Session',
        asyncEvents: [],
        syncEvents: ['PAYMENT_GATEWAY_INITIALIZE_SESSION'],
        query: `
          subscription {
            event {
              ... on PaymentGatewayInitializeSession {
                data
                amount
                sourceObject {
                  __typename
                  ... on Checkout {
                    id
                    channel {
                      slug
                    }
                  }
                  ... on Order {
                    id
                  }
                }
              }
            }
          }
        `,
        targetUrl: `${APP_URL}/api/webhooks/payment-gateway-initialize`,
        isActive: true,
      },
    ],
  };

  res.status(200).json(manifest);
}
