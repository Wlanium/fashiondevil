export default function Configuration() {
  return (
    <div style={{ padding: '2rem', fontFamily: 'system-ui' }}>
      <h1>PayPal Konfiguration</h1>
      <p>Die PayPal-Zugangsdaten werden ueber Umgebungsvariablen konfiguriert:</p>
      <ul>
        <li><code>PAYPAL_CLIENT_ID</code> - PayPal Client ID</li>
        <li><code>PAYPAL_CLIENT_SECRET</code> - PayPal Client Secret</li>
        <li><code>PAYPAL_MODE</code> - sandbox oder live</li>
      </ul>
      <p>
        Status: {process.env.PAYPAL_CLIENT_ID ? '✅ Konfiguriert' : '❌ Nicht konfiguriert'}
      </p>
      <p>
        Modus: <strong>{process.env.PAYPAL_MODE || 'sandbox'}</strong>
      </p>
    </div>
  );
}
