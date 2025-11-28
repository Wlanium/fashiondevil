import { useState, useEffect } from 'react';

interface MollieConfig {
  apiKey: string;
  profileId: string;
  testMode: boolean;
}

export default function Configuration() {
  const [config, setConfig] = useState<MollieConfig>({
    apiKey: '',
    profileId: '',
    testMode: true,
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [showKey, setShowKey] = useState(false);

  // In production, load config from API/database
  useEffect(() => {
    // Placeholder: would load from backend
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);

    try {
      // In production, save to backend
      // await fetch('/api/config', { method: 'POST', body: JSON.stringify(config) });
      setMessage({ type: 'success', text: 'Einstellungen gespeichert!' });
    } catch {
      setMessage({ type: 'error', text: 'Fehler beim Speichern' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>Mollie Einstellungen</h1>
        <p style={styles.subtitle}>Konfiguration fuer Mollie Payment Gateway</p>
      </div>

      {message && (
        <div
          style={{
            ...styles.message,
            backgroundColor: message.type === 'success' ? '#d4edda' : '#f8d7da',
            color: message.type === 'success' ? '#155724' : '#721c24',
          }}
        >
          {message.text}
        </div>
      )}

      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>API Zugangsdaten</h2>

        <div style={styles.field}>
          <label style={styles.label}>API Key</label>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input
              type={showKey ? 'text' : 'password'}
              style={{ ...styles.input, flex: 1 }}
              value={config.apiKey}
              onChange={(e) => setConfig({ ...config, apiKey: e.target.value })}
              placeholder="live_xxxx oder test_xxxx"
            />
            <button
              type="button"
              onClick={() => setShowKey(!showKey)}
              style={styles.toggleButton}
            >
              {showKey ? '🙈' : '👁️'}
            </button>
          </div>
          <small style={styles.hint}>
            Finden Sie Ihren API Key im Mollie Dashboard unter Developers → API Keys
          </small>
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Profile ID (optional)</label>
          <input
            type="text"
            style={styles.input}
            value={config.profileId}
            onChange={(e) => setConfig({ ...config, profileId: e.target.value })}
            placeholder="pfl_xxxxx"
          />
          <small style={styles.hint}>
            Optional: Fuer Multi-Profile Setups
          </small>
        </div>

        <div style={styles.field}>
          <label style={styles.checkboxLabel}>
            <input
              type="checkbox"
              checked={config.testMode}
              onChange={(e) => setConfig({ ...config, testMode: e.target.checked })}
            />
            <span style={{ marginLeft: '8px' }}>Test-Modus aktiviert</span>
          </label>
          <small style={styles.hint}>
            Im Test-Modus werden keine echten Zahlungen durchgefuehrt
          </small>
        </div>
      </div>

      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>Verfuegbare Zahlungsmethoden</h2>
        <p style={styles.hint}>
          Die verfuegbaren Zahlungsmethoden werden automatisch von Mollie abgerufen,
          basierend auf Ihrem Konto und der Kundenadresse.
        </p>
        <div style={styles.methodsList}>
          <span style={styles.methodBadge}>🏦 iDEAL</span>
          <span style={styles.methodBadge}>⚡ Sofort</span>
          <span style={styles.methodBadge}>🏛️ Giropay</span>
          <span style={styles.methodBadge}>💳 Kreditkarte</span>
          <span style={styles.methodBadge}>🛍️ Klarna</span>
          <span style={styles.methodBadge}>💶 SEPA</span>
          <span style={styles.methodBadge}>🇧🇪 Bancontact</span>
          <span style={styles.methodBadge}>🇦🇹 EPS</span>
        </div>
      </div>

      <div style={styles.actions}>
        <button onClick={handleSave} disabled={saving} style={styles.button}>
          {saving ? 'Speichern...' : 'Einstellungen speichern'}
        </button>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    maxWidth: '700px',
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
    marginBottom: '20px',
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
    boxSizing: 'border-box' as const,
  },
  toggleButton: {
    padding: '10px 14px',
    border: '1px solid #ddd',
    borderRadius: '6px',
    background: 'white',
    cursor: 'pointer',
    fontSize: '16px',
  },
  hint: {
    display: 'block',
    fontSize: '12px',
    color: '#888',
    marginTop: '6px',
  },
  methodsList: {
    display: 'flex',
    flexWrap: 'wrap' as const,
    gap: '8px',
    marginTop: '12px',
  },
  methodBadge: {
    padding: '6px 12px',
    background: 'white',
    border: '1px solid #ddd',
    borderRadius: '20px',
    fontSize: '13px',
  },
  actions: {
    paddingTop: '16px',
    borderTop: '1px solid #e0e0e0',
  },
  button: {
    padding: '12px 24px',
    fontSize: '14px',
    fontWeight: '600',
    color: 'white',
    backgroundColor: '#0ea5e9',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
  },
};
