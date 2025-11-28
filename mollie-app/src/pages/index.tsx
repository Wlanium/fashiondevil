export default function Home() {
  return (
    <div style={{ padding: '40px', fontFamily: 'system-ui, sans-serif' }}>
      <h1 style={{ marginBottom: '20px' }}>FashionDevil Mollie App</h1>
      <p style={{ color: '#666' }}>
        Diese App stellt Mollie-Zahlungen fuer den FashionDevil Shop bereit.
      </p>
      <div style={{ marginTop: '30px', padding: '20px', background: '#f5f5f5', borderRadius: '8px' }}>
        <h3 style={{ margin: '0 0 15px 0' }}>Unterstuetzte Zahlungsmethoden:</h3>
        <ul style={{ margin: 0, paddingLeft: '20px', lineHeight: '1.8' }}>
          <li>🏦 iDEAL (Niederlande)</li>
          <li>⚡ Sofort / Klarna Sofortueberweisung</li>
          <li>🏛️ Giropay (Deutschland)</li>
          <li>🇦🇹 EPS (Oesterreich)</li>
          <li>🇧🇪 Bancontact (Belgien)</li>
          <li>💳 Kreditkarte (Visa, Mastercard, Amex)</li>
          <li>🍎 Apple Pay</li>
          <li>🛍️ Klarna Rechnung / Ratenkauf</li>
          <li>💶 SEPA Lastschrift</li>
          <li>🏦 Bankueberweisung</li>
        </ul>
      </div>
      <div style={{ marginTop: '20px', fontSize: '14px', color: '#888' }}>
        <p>API Endpoint: <code>/api/manifest</code></p>
        <p>Version: 1.0.0</p>
      </div>
    </div>
  );
}
