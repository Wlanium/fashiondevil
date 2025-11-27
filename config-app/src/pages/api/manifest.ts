import type { NextApiRequest, NextApiResponse } from 'next';

const APP_URL = process.env.APP_URL || 'http://localhost:3002';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const manifest = {
    id: 'fashiondevil.config',
    version: '1.0.0',
    name: 'FashionDevil Settings',
    about: 'Zentrale Konfiguration fuer PayPal, JTL-Connector und weitere Integrationen',
    permissions: ['MANAGE_APPS', 'MANAGE_SETTINGS'],
    appUrl: APP_URL,
    configurationUrl: `${APP_URL}/configuration`,
    tokenTargetUrl: `${APP_URL}/api/register`,
    dataPrivacyUrl: `${APP_URL}/privacy`,
    homepageUrl: 'https://fashiondevil.de',
    supportUrl: 'mailto:support@fashiondevil.de',
    brand: {
      logo: {
        default: `${APP_URL}/logo.png`,
      },
    },
    extensions: [
      {
        label: 'Shop Einstellungen',
        mount: 'NAVIGATION_CATALOG',
        target: 'APP_PAGE',
        permissions: ['MANAGE_APPS'],
        url: '/configuration',
      },
    ],
    webhooks: [],
  };

  res.status(200).json(manifest);
}
