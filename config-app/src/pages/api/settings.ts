import type { NextApiRequest, NextApiResponse } from 'next';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';

const CONFIG_DIR = '/app/data';
const SETTINGS_FILE = `${CONFIG_DIR}/settings.json`;

interface Settings {
  paypal: {
    clientId: string;
    clientSecret: string;
    mode: 'sandbox' | 'live';
  };
  mollie: {
    apiKey: string;
    profileId: string;
    testMode: boolean;
  };
  jtl: {
    token: string;
    enabled: boolean;
  };
  general: {
    shopName: string;
    supportEmail: string;
  };
}

const DEFAULT_SETTINGS: Settings = {
  paypal: {
    clientId: '',
    clientSecret: '',
    mode: 'sandbox',
  },
  mollie: {
    apiKey: '',
    profileId: '',
    testMode: true,
  },
  jtl: {
    token: '',
    enabled: false,
  },
  general: {
    shopName: 'FashionDevil',
    supportEmail: 'support@fashiondevil.de',
  },
};

function loadSettings(): Settings {
  if (!existsSync(SETTINGS_FILE)) {
    return DEFAULT_SETTINGS;
  }
  try {
    const data = readFileSync(SETTINGS_FILE, 'utf-8');
    return { ...DEFAULT_SETTINGS, ...JSON.parse(data) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function saveSettings(settings: Settings): void {
  if (!existsSync(CONFIG_DIR)) {
    mkdirSync(CONFIG_DIR, { recursive: true });
  }
  writeFileSync(SETTINGS_FILE, JSON.stringify(settings, null, 2));
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // GET - Load settings
  if (req.method === 'GET') {
    const settings = loadSettings();
    // Mask secrets for display
    const masked = {
      ...settings,
      paypal: {
        ...settings.paypal,
        clientSecret: settings.paypal.clientSecret ? '********' : '',
      },
      mollie: {
        ...settings.mollie,
        apiKey: settings.mollie.apiKey ? '********' : '',
      },
      jtl: {
        ...settings.jtl,
        token: settings.jtl.token ? '********' : '',
      },
    };
    return res.status(200).json(masked);
  }

  // POST - Save settings
  if (req.method === 'POST') {
    try {
      const currentSettings = loadSettings();
      const newSettings = req.body as Partial<Settings>;

      // Merge settings, keeping existing secrets if masked
      const merged: Settings = {
        paypal: {
          clientId: newSettings.paypal?.clientId ?? currentSettings.paypal.clientId,
          clientSecret: newSettings.paypal?.clientSecret === '********'
            ? currentSettings.paypal.clientSecret
            : (newSettings.paypal?.clientSecret ?? currentSettings.paypal.clientSecret),
          mode: newSettings.paypal?.mode ?? currentSettings.paypal.mode,
        },
        mollie: {
          apiKey: newSettings.mollie?.apiKey === '********'
            ? currentSettings.mollie.apiKey
            : (newSettings.mollie?.apiKey ?? currentSettings.mollie.apiKey),
          profileId: newSettings.mollie?.profileId ?? currentSettings.mollie.profileId,
          testMode: newSettings.mollie?.testMode ?? currentSettings.mollie.testMode,
        },
        jtl: {
          token: newSettings.jtl?.token === '********'
            ? currentSettings.jtl.token
            : (newSettings.jtl?.token ?? currentSettings.jtl.token),
          enabled: newSettings.jtl?.enabled ?? currentSettings.jtl.enabled,
        },
        general: {
          shopName: newSettings.general?.shopName ?? currentSettings.general.shopName,
          supportEmail: newSettings.general?.supportEmail ?? currentSettings.general.supportEmail,
        },
      };

      saveSettings(merged);
      return res.status(200).json({ success: true });
    } catch (error) {
      console.error('Save settings error:', error);
      return res.status(500).json({ error: 'Failed to save settings' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}

// Export for other services to fetch settings
export { loadSettings, SETTINGS_FILE };
