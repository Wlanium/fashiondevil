import { useState, useEffect, FormEvent } from 'react';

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

export default function Configuration() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [showSecrets, setShowSecrets] = useState(false);

  useEffect(() => {
    fetch('/api/settings')
      .then(res => res.json())
      .then(data => setSettings(data))
      .catch(err => console.error('Failed to load settings:', err));
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!settings) return;

    setSaving(true);
    setMessage(null);

    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });

      if (res.ok) {
        setMessage({ type: 'success', text: 'Einstellungen gespeichert!' });
      } else {
        throw new Error('Save failed');
      }
    } catch {
      setMessage({ type: 'error', text: 'Fehler beim Speichern!' });
    } finally {
      setSaving(false);
    }
  };

  if (!settings) {
    return (
      <div style={styles.container}>
        <div style={styles.loading}>Laden...</div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>FashionDevil Einstellungen</h1>
        <p style={styles.subtitle}>Konfiguration fuer PayPal, JTL-Connector und mehr</p>
      </div>

      {message && (
        <div style={{
          ...styles.message,
          backgroundColor: message.type === 'success' ? '#d4edda' : '#f8d7da',
          color: message.type === 'success' ? '#155724' : '#721c24',
        }}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* PayPal Section */}
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>PayPal</h2>

          <div style={styles.field}>
            <label style={styles.label}>Client ID</label>
            <input
              type="text"
              style={styles.input}
              value={settings.paypal.clientId}
              onChange={e => setSettings({
                ...settings,
                paypal: { ...settings.paypal, clientId: e.target.value }
              })}
              placeholder="PayPal Client ID"
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Client Secret</label>
            <input
              type={showSecrets ? 'text' : 'password'}
              style={styles.input}
              value={settings.paypal.clientSecret}
              onChange={e => setSettings({
                ...settings,
                paypal: { ...settings.paypal, clientSecret: e.target.value }
              })}
              placeholder="PayPal Client Secret"
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Modus</label>
            <select
              style={styles.select}
              value={settings.paypal.mode}
              onChange={e => setSettings({
                ...settings,
                paypal: { ...settings.paypal, mode: e.target.value as 'sandbox' | 'live' }
              })}
            >
              <option value="sandbox">Sandbox (Test)</option>
              <option value="live">Live (Produktion)</option>
            </select>
          </div>
        </div>

        {/* Mollie Section */}
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Mollie</h2>

          <div style={styles.field}>
            <label style={styles.label}>API Key</label>
            <input
              type={showSecrets ? 'text' : 'password'}
              style={styles.input}
              value={settings.mollie.apiKey}
              onChange={e => setSettings({
                ...settings,
                mollie: { ...settings.mollie, apiKey: e.target.value }
              })}
              placeholder="live_xxxx oder test_xxxx"
            />
            <small style={styles.hint}>
              Mollie API Key aus dem Dashboard unter Developers → API Keys
            </small>
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Profile ID (optional)</label>
            <input
              type="text"
              style={styles.input}
              value={settings.mollie.profileId}
              onChange={e => setSettings({
                ...settings,
                mollie: { ...settings.mollie, profileId: e.target.value }
              })}
              placeholder="pfl_xxxxx"
            />
          </div>

          <div style={styles.field}>
            <label style={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={settings.mollie.testMode}
                onChange={e => setSettings({
                  ...settings,
                  mollie: { ...settings.mollie, testMode: e.target.checked }
                })}
              />
              <span style={{ marginLeft: '8px' }}>Test-Modus (keine echten Zahlungen)</span>
            </label>
          </div>

          <div style={{
            marginTop: '16px',
            padding: '12px',
            background: '#e8f4fd',
            borderRadius: '6px',
            fontSize: '13px',
            color: '#1e40af'
          }}>
            <strong>Verfuegbare Methoden:</strong> iDEAL, Sofort, Giropay, EPS, SEPA, Bancontact, Klarna, Kreditkarte
          </div>
        </div>

        {/* JTL Section */}
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>JTL-Connector</h2>

          <div style={styles.field}>
            <label style={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={settings.jtl.enabled}
                onChange={e => setSettings({
                  ...settings,
                  jtl: { ...settings.jtl, enabled: e.target.checked }
                })}
              />
              <span style={{ marginLeft: '8px' }}>JTL-Sync aktiviert</span>
            </label>
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Connector Token</label>
            <input
              type={showSecrets ? 'text' : 'password'}
              style={styles.input}
              value={settings.jtl.token}
              onChange={e => setSettings({
                ...settings,
                jtl: { ...settings.jtl, token: e.target.value }
              })}
              placeholder="Sicheres Token fuer JTL-Wawi"
            />
            <small style={styles.hint}>
              Dieses Token muss in JTL-Wawi bei der Shop-Verbindung eingegeben werden.
              <br />
              Connector URL: <code>https://saleor.fashiondevil.de</code>
            </small>
          </div>
        </div>

        {/* General Section */}
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Allgemein</h2>

          <div style={styles.field}>
            <label style={styles.label}>Shop Name</label>
            <input
              type="text"
              style={styles.input}
              value={settings.general.shopName}
              onChange={e => setSettings({
                ...settings,
                general: { ...settings.general, shopName: e.target.value }
              })}
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Support E-Mail</label>
            <input
              type="email"
              style={styles.input}
              value={settings.general.supportEmail}
              onChange={e => setSettings({
                ...settings,
                general: { ...settings.general, supportEmail: e.target.value }
              })}
            />
          </div>
        </div>

        {/* Actions */}
        <div style={styles.actions}>
          <label style={styles.checkboxLabel}>
            <input
              type="checkbox"
              checked={showSecrets}
              onChange={e => setShowSecrets(e.target.checked)}
            />
            <span style={{ marginLeft: '8px' }}>Secrets anzeigen</span>
          </label>

          <button
            type="submit"
            style={styles.button}
            disabled={saving}
          >
            {saving ? 'Speichern...' : 'Einstellungen speichern'}
          </button>
        </div>
      </form>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    maxWidth: '800px',
    margin: '0 auto',
    padding: '24px',
    fontFamily: 'system-ui, -apple-system, sans-serif',
  },
  header: {
    marginBottom: '32px',
    borderBottom: '1px solid #e0e0e0',
    paddingBottom: '16px',
  },
  title: {
    fontSize: '28px',
    fontWeight: '600',
    margin: '0 0 8px 0',
    color: '#1a1a1a',
  },
  subtitle: {
    fontSize: '14px',
    color: '#666',
    margin: 0,
  },
  loading: {
    textAlign: 'center',
    padding: '48px',
    color: '#666',
  },
  message: {
    padding: '12px 16px',
    borderRadius: '6px',
    marginBottom: '24px',
    fontSize: '14px',
  },
  section: {
    backgroundColor: '#f9f9f9',
    borderRadius: '8px',
    padding: '24px',
    marginBottom: '24px',
  },
  sectionTitle: {
    fontSize: '18px',
    fontWeight: '600',
    margin: '0 0 20px 0',
    color: '#333',
  },
  field: {
    marginBottom: '16px',
  },
  label: {
    display: 'block',
    fontSize: '14px',
    fontWeight: '500',
    marginBottom: '6px',
    color: '#444',
  },
  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    fontSize: '14px',
    color: '#444',
    cursor: 'pointer',
  },
  input: {
    width: '100%',
    padding: '10px 12px',
    fontSize: '14px',
    border: '1px solid #ddd',
    borderRadius: '6px',
    boxSizing: 'border-box',
  },
  select: {
    width: '100%',
    padding: '10px 12px',
    fontSize: '14px',
    border: '1px solid #ddd',
    borderRadius: '6px',
    backgroundColor: 'white',
  },
  hint: {
    display: 'block',
    fontSize: '12px',
    color: '#888',
    marginTop: '6px',
  },
  actions: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: '16px',
    borderTop: '1px solid #e0e0e0',
  },
  button: {
    padding: '12px 24px',
    fontSize: '14px',
    fontWeight: '600',
    color: 'white',
    backgroundColor: '#5c6ac4',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
  },
};
