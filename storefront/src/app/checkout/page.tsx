'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useMutation } from '@apollo/client/react/index.js';
import { useCart } from '@/context/CartContext';
import { editions } from '@/lib/editions';
import { normalizeMediaUrl, isValidEmail, isValidPostalCode } from '@/lib/utils';
import {
  CHECKOUT_SHIPPING_ADDRESS_UPDATE,
  CHECKOUT_BILLING_ADDRESS_UPDATE,
  CHECKOUT_EMAIL_UPDATE,
  CHECKOUT_DELIVERY_METHOD_UPDATE,
  CHECKOUT_COMPLETE,
  TRANSACTION_INITIALIZE,
} from '@/lib/queries';

/* eslint-disable @typescript-eslint/no-explicit-any */

const theme = editions.claude;

// Country code mapping
const countryNames: Record<string, string> = {
  DE: 'Deutschland',
  AT: 'Oesterreich',
  CH: 'Schweiz',
  NL: 'Niederlande',
  BE: 'Belgien',
  FR: 'Frankreich',
};

// Payment Gateway Icons/Descriptions
const paymentGatewayInfo: Record<string, { icon: string; description: string }> = {
  'fashiondevil.paypal': { icon: '💙', description: 'Sicher & schnell mit PayPal' },
  'fashiondevil.mollie': { icon: '🏦', description: 'iDEAL, Sofort, SEPA & mehr' },
  'mirumee.payments.dummy': { icon: '🧪', description: 'Test-Zahlung (Demo)' },
  'saleor.payments.stripe': { icon: '💳', description: 'Kreditkarte' },
};

interface OrderInfo {
  id: string;
  number: string;
  total: number;
}

export default function CheckoutPage() {
  const { checkout, clearCart } = useCart();
  const [step, setStep] = useState<'address' | 'payment' | 'processing' | 'success'>('address');
  const [selectedGateway, setSelectedGateway] = useState<string | null>(null);
  const [country, setCountry] = useState('DE');
  const [error, setError] = useState<string | null>(null);
  const [orderInfo, setOrderInfo] = useState<OrderInfo | null>(null);
  const [shippingMethods, setShippingMethods] = useState<any[]>([]);
  const [availableGateways, setAvailableGateways] = useState<any[]>([]);

  // Address form state
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    street: '',
    postalCode: '',
    city: '',
  });

  // GraphQL Mutations
  const [updateShippingAddress] = useMutation(CHECKOUT_SHIPPING_ADDRESS_UPDATE);
  const [updateBillingAddress] = useMutation(CHECKOUT_BILLING_ADDRESS_UPDATE);
  const [updateEmail] = useMutation(CHECKOUT_EMAIL_UPDATE);
  const [updateDeliveryMethod] = useMutation(CHECKOUT_DELIVERY_METHOD_UPDATE);
  const [completeCheckout] = useMutation(CHECKOUT_COMPLETE);
  const [initializeTransaction] = useMutation(TRANSACTION_INITIALIZE);

  const subtotal = checkout?.subtotalPrice?.gross?.amount || 0;
  const shipping = checkout?.shippingPrice?.gross?.amount || (subtotal >= 50 ? 0 : 4.99);
  const total = checkout?.totalPrice?.gross?.amount || (subtotal + shipping);
  const itemCount = checkout?.lines?.reduce((sum, line) => sum + line.quantity, 0) || 0;

  // Validate form with proper validation
  const isFormValid = () => {
    return (
      formData.firstName.trim().length >= 2 &&
      formData.lastName.trim().length >= 2 &&
      isValidEmail(formData.email) &&
      formData.street.trim().length >= 5 &&
      isValidPostalCode(formData.postalCode, country) &&
      formData.city.trim().length >= 2
    );
  };

  // Get validation errors for display
  const getValidationErrors = (): string[] => {
    const errors: string[] = [];
    if (formData.firstName.trim().length < 2) errors.push('Vorname zu kurz');
    if (formData.lastName.trim().length < 2) errors.push('Nachname zu kurz');
    if (!isValidEmail(formData.email)) errors.push('Ungueltige E-Mail-Adresse');
    if (formData.street.trim().length < 5) errors.push('Strasse zu kurz');
    if (!isValidPostalCode(formData.postalCode, country)) errors.push('Ungueltige Postleitzahl');
    if (formData.city.trim().length < 2) errors.push('Stadt zu kurz');
    return errors;
  };

  // Process checkout: update addresses and get shipping methods
  const handleContinueToPayment = async () => {
    if (!checkout?.id) {
      setError('Warenkorb nicht gefunden. Bitte neu laden.');
      return;
    }

    if (!isFormValid()) {
      const errors = getValidationErrors();
      setError(`Bitte korrigieren: ${errors.join(', ')}`);
      return;
    }

    setError(null);
    setStep('processing');

    try {
      const addressInput = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        streetAddress1: formData.street,
        city: formData.city,
        postalCode: formData.postalCode,
        country: country,
      };

      // 1. Update email
      const emailResult = await updateEmail({
        variables: {
          checkoutId: checkout.id,
          email: formData.email,
        },
      });

      if (emailResult.data?.checkoutEmailUpdate?.errors?.length > 0) {
        throw new Error(emailResult.data.checkoutEmailUpdate.errors[0].message);
      }

      // 2. Update shipping address
      const shippingResult = await updateShippingAddress({
        variables: {
          checkoutId: checkout.id,
          shippingAddress: addressInput,
        },
      });

      if (shippingResult.data?.checkoutShippingAddressUpdate?.errors?.length > 0) {
        throw new Error(shippingResult.data.checkoutShippingAddressUpdate.errors[0].message);
      }

      // Get available shipping methods and payment gateways
      const checkoutData = shippingResult.data?.checkoutShippingAddressUpdate?.checkout;
      const availableShippingMethods = checkoutData?.shippingMethods || [];
      const paymentGateways = checkoutData?.availablePaymentGateways || [];
      setShippingMethods(availableShippingMethods);
      setAvailableGateways(paymentGateways);
      console.log('Available shipping methods:', availableShippingMethods);
      console.log('Available payment gateways:', paymentGateways);

      // 3. Update billing address (same as shipping)
      const billingResult = await updateBillingAddress({
        variables: {
          checkoutId: checkout.id,
          billingAddress: addressInput,
        },
      });

      if (billingResult.data?.checkoutBillingAddressUpdate?.errors?.length > 0) {
        throw new Error(billingResult.data.checkoutBillingAddressUpdate.errors[0].message);
      }

      // 4. Set delivery method - use first available shipping method
      if (availableShippingMethods.length === 0) {
        throw new Error('Keine Versandmethode fuer diese Adresse verfuegbar. Bitte pruefen Sie Ihre Lieferadresse.');
      }

      const deliveryResult = await updateDeliveryMethod({
        variables: {
          checkoutId: checkout.id,
          deliveryMethodId: availableShippingMethods[0].id,
        },
      });

      if (deliveryResult.data?.checkoutDeliveryMethodUpdate?.errors?.length > 0) {
        throw new Error(deliveryResult.data.checkoutDeliveryMethodUpdate.errors[0].message);
      }

      setStep('payment');
    } catch (err: any) {
      console.error('Checkout error:', err);
      setError(err.message || 'Ein Fehler ist aufgetreten. Bitte versuche es erneut.');
      setStep('address');
    }
  };

  // Complete checkout and create order
  const handleCompleteOrder = async () => {
    if (!checkout?.id) return;

    setStep('processing');
    setError(null);

    try {
      const result = await completeCheckout({
        variables: {
          checkoutId: checkout.id,
        },
      });

      if (result.data?.checkoutComplete?.errors?.length > 0) {
        throw new Error(result.data.checkoutComplete.errors[0].message);
      }

      const order = result.data?.checkoutComplete?.order;
      if (order) {
        setOrderInfo({
          id: order.id,
          number: order.number,
          total: order.total?.gross?.amount || total,
        });
        clearCart();
        setStep('success');
      } else {
        throw new Error('Bestellung konnte nicht erstellt werden.');
      }
    } catch (err: any) {
      console.error('Order completion error:', err);
      setError(err.message || 'Bestellung konnte nicht abgeschlossen werden.');
      setStep('payment');
    }
  };

  // Initialize payment with selected gateway
  const handlePayment = async () => {
    if (!selectedGateway || !checkout?.id) return;

    setStep('processing');
    setError(null);

    try {
      // Special handling for dummy/test gateway - complete directly
      if (selectedGateway === 'mirumee.payments.dummy') {
        await handleCompleteOrder();
        return;
      }

      // Initialize transaction with the selected payment gateway
      const result = await initializeTransaction({
        variables: {
          checkoutId: checkout.id,
          paymentGateway: {
            id: selectedGateway,
            data: {
              // Pass any gateway-specific data here
              checkoutId: checkout.id,
              amount: total,
              currency: 'EUR',
            },
          },
        },
      });

      if (result.data?.transactionInitialize?.errors?.length > 0) {
        throw new Error(result.data.transactionInitialize.errors[0].message);
      }

      const transactionData = result.data?.transactionInitialize?.data;
      const transactionEvent = result.data?.transactionInitialize?.transactionEvent;

      console.log('Transaction initialized:', transactionData);
      console.log('Transaction event:', transactionEvent);

      // Check if we have a redirect URL from the payment gateway
      const redirectUrl = transactionData?.checkoutUrl ||
                          transactionData?.approvalUrl ||
                          transactionEvent?.externalUrl;

      if (redirectUrl) {
        // Redirect to payment provider (PayPal, Mollie, etc.)
        window.location.href = redirectUrl;
        return;
      }

      // If no redirect needed (e.g., already authorized), complete the order
      if (transactionEvent?.status === 'SUCCESS' || transactionEvent?.status === 'PENDING') {
        await handleCompleteOrder();
      } else {
        throw new Error('Zahlung konnte nicht initialisiert werden. Bitte versuchen Sie es erneut.');
      }
    } catch (err: any) {
      console.error('Payment error:', err);
      setError(err.message || 'Zahlung fehlgeschlagen. Bitte versuchen Sie es erneut.');
      setStep('payment');
    }
  };

  // Redirect to home if cart is empty (but not during success/processing)
  if (step !== 'success' && step !== 'processing' && (!checkout?.lines || checkout.lines.length === 0)) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: theme.bg }}>
        <div className="text-center">
          <p className="text-lg mb-4" style={{ color: theme.muted }}>
            Dein Warenkorb ist leer
          </p>
          <Link
            href="/"
            className="px-6 py-3 text-xs tracking-[0.2em] uppercase border transition-opacity hover:opacity-70"
            style={{ borderColor: theme.accent, color: theme.accent }}
          >
            Weiter shoppen
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: theme.bg }}>
      {/* Header */}
      <header
        className="border-b py-6 px-8"
        style={{ borderColor: `rgba(${theme.accentRgb}, 0.2)` }}
      >
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <Link href="/" className="text-2xl font-light" style={{ color: theme.text }}>
            Fashion<span style={{ color: theme.accent }}>Devil</span>
          </Link>
          <h1 className="text-sm tracking-[0.3em] uppercase font-light" style={{ color: theme.muted }}>
            {step === 'success' ? 'Bestellung abgeschlossen' : 'Checkout'}
          </h1>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-8 py-12">
        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 border border-red-500 bg-red-500/10 text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* Progress Steps */}
        {step !== 'success' && step !== 'processing' && (
          <div className="flex justify-center gap-8 mb-12">
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium"
                style={{
                  background: step === 'address' ? theme.accent : `rgba(${theme.accentRgb}, 0.2)`,
                  color: step === 'address' ? '#000' : theme.muted,
                }}
              >
                1
              </div>
              <span className="text-sm" style={{ color: step === 'address' ? theme.text : theme.muted }}>
                Adresse
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium"
                style={{
                  background: step === 'payment' ? theme.accent : `rgba(${theme.accentRgb}, 0.2)`,
                  color: step === 'payment' ? '#000' : theme.muted,
                }}
              >
                2
              </div>
              <span className="text-sm" style={{ color: step === 'payment' ? theme.text : theme.muted }}>
                Zahlung
              </span>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* STEP 1: ADDRESS */}
            {step === 'address' && (
              <div className="space-y-6">
                <h2 className="text-xl font-light mb-6" style={{ color: theme.text }}>
                  Lieferadresse
                </h2>

                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Vorname *"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    className="px-4 py-3 border bg-transparent text-sm focus:outline-none transition-colors"
                    style={{ borderColor: `rgba(${theme.accentRgb}, 0.3)`, color: theme.text }}
                    required
                  />
                  <input
                    type="text"
                    placeholder="Nachname *"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    className="px-4 py-3 border bg-transparent text-sm focus:outline-none transition-colors"
                    style={{ borderColor: `rgba(${theme.accentRgb}, 0.3)`, color: theme.text }}
                    required
                  />
                </div>

                <input
                  type="email"
                  placeholder="E-Mail *"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-3 border bg-transparent text-sm focus:outline-none transition-colors"
                  style={{ borderColor: `rgba(${theme.accentRgb}, 0.3)`, color: theme.text }}
                  required
                />

                <input
                  type="text"
                  placeholder="Strasse & Hausnummer *"
                  value={formData.street}
                  onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                  className="w-full px-4 py-3 border bg-transparent text-sm focus:outline-none transition-colors"
                  style={{ borderColor: `rgba(${theme.accentRgb}, 0.3)`, color: theme.text }}
                  required
                />

                <div className="grid grid-cols-3 gap-4">
                  <input
                    type="text"
                    placeholder="PLZ *"
                    value={formData.postalCode}
                    onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                    className="px-4 py-3 border bg-transparent text-sm focus:outline-none transition-colors"
                    style={{ borderColor: `rgba(${theme.accentRgb}, 0.3)`, color: theme.text }}
                    required
                  />
                  <input
                    type="text"
                    placeholder="Stadt *"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="col-span-2 px-4 py-3 border bg-transparent text-sm focus:outline-none transition-colors"
                    style={{ borderColor: `rgba(${theme.accentRgb}, 0.3)`, color: theme.text }}
                    required
                  />
                </div>

                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full px-4 py-3 border bg-transparent text-sm focus:outline-none transition-colors"
                  style={{ borderColor: `rgba(${theme.accentRgb}, 0.3)`, color: theme.text, backgroundColor: theme.bg }}
                >
                  <option value="DE">Deutschland</option>
                  <option value="AT">Oesterreich</option>
                  <option value="CH">Schweiz</option>
                  <option value="NL">Niederlande</option>
                  <option value="BE">Belgien</option>
                  <option value="FR">Frankreich</option>
                </select>

                <button
                  onClick={handleContinueToPayment}
                  disabled={!isFormValid()}
                  className="w-full py-4 text-sm tracking-[0.2em] uppercase font-light transition-all duration-300 hover:opacity-90 mt-6 disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ background: theme.accent, color: '#000' }}
                >
                  Weiter zur Zahlung
                </button>
              </div>
            )}

            {/* STEP 2: PAYMENT */}
            {step === 'payment' && (
              <div className="space-y-6">
                <h2 className="text-xl font-light mb-6" style={{ color: theme.text }}>
                  Zahlungsmethode waehlen
                </h2>

                {/* Address Summary */}
                <div
                  className="p-4 border mb-6"
                  style={{ borderColor: `rgba(${theme.accentRgb}, 0.2)`, background: `rgba(${theme.accentRgb}, 0.05)` }}
                >
                  <div className="text-xs uppercase tracking-wider mb-2" style={{ color: theme.muted }}>
                    Lieferadresse
                  </div>
                  <div className="text-sm" style={{ color: theme.text }}>
                    {formData.firstName} {formData.lastName}<br />
                    {formData.street}<br />
                    {formData.postalCode} {formData.city}<br />
                    {countryNames[country] || country}
                  </div>
                  <div className="text-xs mt-2" style={{ color: theme.muted }}>
                    {formData.email}
                  </div>
                </div>

                {/* No Payment Gateways Available */}
                {availableGateways.length === 0 && (
                  <div
                    className="p-6 border text-center"
                    style={{ borderColor: `rgba(${theme.accentRgb}, 0.3)`, background: `rgba(${theme.accentRgb}, 0.05)` }}
                  >
                    <div className="text-4xl mb-4">⚠️</div>
                    <div className="text-sm font-medium mb-2" style={{ color: theme.text }}>
                      Keine Zahlungsmethode verfuegbar
                    </div>
                    <div className="text-xs" style={{ color: theme.muted }}>
                      Aktuell sind keine Zahlungsmethoden fuer diese Bestellung aktiviert.
                      Bitte kontaktiere uns unter support@fashiondevil.de
                    </div>
                  </div>
                )}

                {/* Dynamic Payment Gateways */}
                {availableGateways.map((gateway) => {
                  const info = paymentGatewayInfo[gateway.id] || { icon: '💳', description: 'Bezahlen' };
                  return (
                    <div
                      key={gateway.id}
                      className={`border p-4 cursor-pointer transition-all duration-300`}
                      style={{ borderColor: selectedGateway === gateway.id ? theme.accent : `rgba(${theme.accentRgb}, 0.3)` }}
                      onClick={() => setSelectedGateway(gateway.id)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="text-2xl">{info.icon}</div>
                          <div>
                            <div className="font-medium" style={{ color: theme.text }}>{gateway.name}</div>
                            <div className="text-xs" style={{ color: theme.muted }}>{info.description}</div>
                          </div>
                        </div>
                        <div
                          className="w-5 h-5 rounded-full border-2 flex items-center justify-center"
                          style={{ borderColor: selectedGateway === gateway.id ? theme.accent : `rgba(${theme.accentRgb}, 0.3)` }}
                        >
                          {selectedGateway === gateway.id && (
                            <div className="w-3 h-3 rounded-full" style={{ background: theme.accent }} />
                          )}
                        </div>
                      </div>

                      {selectedGateway === gateway.id && (
                        <div className="mt-4 pt-4 border-t" style={{ borderColor: `rgba(${theme.accentRgb}, 0.2)` }}>
                          <button
                            onClick={handlePayment}
                            className="w-full py-3 text-sm tracking-[0.2em] uppercase font-light transition-all duration-300 hover:opacity-90"
                            style={{ background: theme.accent, color: '#000' }}
                          >
                            Jetzt bezahlen - {total.toFixed(2)} EUR
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}

                <button
                  onClick={() => setStep('address')}
                  className="w-full py-3 text-xs tracking-wide transition-opacity hover:opacity-60"
                  style={{ color: theme.muted }}
                >
                  Zurueck zur Adresse
                </button>
              </div>
            )}

            {/* PROCESSING */}
            {step === 'processing' && (
              <div className="py-12 text-center">
                <div className="text-6xl mb-6 animate-pulse" style={{ color: theme.accent }}>
                  {theme.symbol}
                </div>
                <h3 className="text-xl font-light mb-2" style={{ color: theme.text }}>
                  Bestellung wird verarbeitet...
                </h3>
                <p className="text-sm" style={{ color: theme.muted }}>
                  Bitte warten, deine Bestellung wird erstellt.
                </p>
              </div>
            )}

            {/* SUCCESS */}
            {step === 'success' && (
              <div className="py-12 text-center">
                <div className="text-6xl mb-6" style={{ color: theme.accent }}>
                  ✓
                </div>
                <h3 className="text-2xl font-light mb-2" style={{ color: theme.text }}>
                  Vielen Dank!
                </h3>
                <p className="text-sm mb-6" style={{ color: theme.muted }}>
                  Deine Bestellung wurde erfolgreich aufgegeben.<br />
                  Du erhaeltst in Kuerze eine Bestaetigung per E-Mail.
                </p>
                <div
                  className="inline-block px-6 py-2 border rounded-full text-sm mb-8"
                  style={{ borderColor: `rgba(${theme.accentRgb}, 0.3)`, color: theme.text }}
                >
                  Bestellnummer: #{orderInfo?.number || 'FD-' + Math.floor(Math.random() * 10000)}
                </div>
                {orderInfo && (
                  <p className="text-sm mb-6" style={{ color: theme.accent }}>
                    Gesamtbetrag: {orderInfo.total.toFixed(2)} EUR
                  </p>
                )}
                <Link
                  href="/"
                  className="block w-full py-4 text-sm tracking-[0.2em] uppercase font-light transition-all duration-300 hover:opacity-90"
                  style={{ background: theme.accent, color: '#000' }}
                >
                  Weiter shoppen
                </Link>
              </div>
            )}
          </div>

          {/* Order Summary Sidebar */}
          {step !== 'success' && step !== 'processing' && checkout && (
            <div
              className="p-6 border h-fit"
              style={{ borderColor: `rgba(${theme.accentRgb}, 0.2)`, background: `rgba(${theme.accentRgb}, 0.05)` }}
            >
              <h3 className="text-sm font-medium mb-4 tracking-[0.1em] uppercase" style={{ color: theme.text }}>
                Bestelluebersicht
              </h3>

              {/* Cart Items */}
              <div className="space-y-3 mb-4 pb-4 border-b" style={{ borderColor: `rgba(${theme.accentRgb}, 0.2)` }}>
                {checkout.lines.map((line) => (
                  <div key={line.id} className="flex gap-3">
                    <div
                      className="w-16 h-16 border flex-shrink-0 overflow-hidden"
                      style={{ borderColor: `rgba(${theme.accentRgb}, 0.2)` }}
                    >
                      {line.variant.product.thumbnail?.url ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={normalizeMediaUrl(line.variant.product.thumbnail.url)}
                          alt={line.variant.product.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center" style={{ color: theme.muted }}>
                          {theme.symbol}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm truncate" style={{ color: theme.text }}>
                        {line.variant.product.name}
                      </p>
                      <p className="text-xs" style={{ color: theme.muted }}>
                        {line.variant.name} x {line.quantity}
                      </p>
                      <p className="text-sm mt-1" style={{ color: theme.accent }}>
                        {line.totalPrice?.gross?.amount.toFixed(2)} EUR
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="space-y-2 text-sm">
                <div className="flex justify-between" style={{ color: theme.muted }}>
                  <span>Artikel ({itemCount})</span>
                  <span>{subtotal.toFixed(2)} EUR</span>
                </div>
                <div className="flex justify-between" style={{ color: theme.muted }}>
                  <span>Versand</span>
                  <span>{shipping === 0 ? 'Kostenlos' : `${shipping.toFixed(2)} EUR`}</span>
                </div>
                <div
                  className="flex justify-between font-medium pt-2 border-t"
                  style={{ borderColor: `rgba(${theme.accentRgb}, 0.2)`, color: theme.text }}
                >
                  <span>Gesamt</span>
                  <span style={{ color: theme.accent }}>{total.toFixed(2)} EUR</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
