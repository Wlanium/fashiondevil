export default function Home() {
  return (
    <div style={{ padding: '2rem', fontFamily: 'system-ui' }}>
      <h1>FashionDevil PayPal App</h1>
      <p>Saleor Payment App fuer PayPal Integration</p>
      <hr />
      <h2>Installation</h2>
      <p>
        Diese App im Saleor Dashboard installieren unter:<br />
        <strong>Apps &rarr; Install external app</strong>
      </p>
      <p>
        Manifest URL: <code>{process.env.APP_URL || 'http://localhost:3001'}/api/manifest</code>
      </p>
      <hr />
      <h2>Endpoints</h2>
      <ul>
        <li><code>/api/manifest</code> - App Manifest</li>
        <li><code>/api/register</code> - App Registration</li>
        <li><code>/api/webhooks/payment-gateway-initialize</code> - Gateway Init</li>
        <li><code>/api/webhooks/transaction-initialize</code> - Transaction Init</li>
        <li><code>/api/webhooks/transaction-process</code> - Transaction Process</li>
      </ul>
    </div>
  );
}
