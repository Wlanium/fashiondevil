'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useMutation } from '@apollo/client/react/index.js';
import { useCart } from '@/context/CartContext';
import { editions } from '@/lib/editions';
import {
  CHECKOUT_SHIPPING_ADDRESS_UPDATE,
  CHECKOUT_BILLING_ADDRESS_UPDATE,
  CHECKOUT_EMAIL_UPDATE,
  CHECKOUT_DELIVERY_METHOD_UPDATE,
  CHECKOUT_COMPLETE,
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

// Mollie Payment Methods
const molliePaymentMethods = [
  { id: 'ideal', name: 'iDEAL', icon: '🏦', description: 'Direkt via Bank (NL)', countries: ['NL'] },
  { id: 'sofort', name: 'Sofort', icon: '⚡', description: 'Sofortueberweisung', countries: ['DE', 'AT', 'CH'] },
  { id: 'giropay', name: 'Giropay', icon: '🏛️', description: 'Online-Banking', countries: ['DE'] },
  { id: 'eps', name: 'EPS', icon: '🇦🇹', description: 'e-Payment Standard', countries: ['AT'] },
  { id: 'sepa', name: 'SEPA', icon: '💶', description: 'Lastschrift', countries: ['EU'] },
  { id: 'bancontact', name: 'Bancontact', icon: '🇧🇪', description: 'Belgian payment', countries: ['BE'] },
  { id: 'klarna', name: 'Klarna', icon: '🛍️', description: 'Rechnung / Ratenkauf', countries: ['EU'] },
];

function fixMediaUrl(url: string | undefined | null): string {
  if (!url) return '/placeholder.jpg';
  if (url.includes('localhost:8000')) {
    return url.replace('http://localhost:8000', 'https://shop.fashiondevil.de');
  }
  return url;
}

interface OrderInfo {
  id: string;
  number: string;
  total: number;
}

export default function CheckoutPage() {
  const { checkout, clearCart } = useCart();
  const [step, setStep] = useState<'address' | 'payment' | 'processing' | 'success'>('address');
  const [paymentMethod, setPaymentMethod] = useState<string | null>(null);
  const [selectedMollieMethod, setSelectedMollieMethod] = useState<string | null>(null);
  const [country, setCountry] = useState('DE');
  const [error, setError] = useState<string | null>(null);
  const [orderInfo, setOrderInfo] = useState<OrderInfo | null>(null);
  const [shippingMethods, setShippingMethods] = useState<any[]>([]);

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

  const subtotal = checkout?.subtotalPrice?.gross?.amount || 0;
  const shipping = checkout?.shippingPrice?.gross?.amount || (subtotal >= 50 ? 0 : 4.99);
  const total = checkout?.totalPrice?.gross?.amount || (subtotal + shipping);
  const itemCount = checkout?.lines?.reduce((sum, line) => sum + line.quantity, 0) || 0;

  // Filter Mollie methods by country
  const availableMollieMethods = molliePaymentMethods.filter(method =>
    method.countries.includes(country) || method.countries.includes('EU')
  );

  // Validate form
  const isFormValid = () => {
    return (
      formData.firstName.trim() !== '' &&
      formData.lastName.trim() !== '' &&
      formData.email.trim() !== '' &&
      formData.email.includes('@') &&
      formData.street.trim() !== '' &&
      formData.postalCode.trim() !== '' &&
      formData.city.trim() !== ''
    );
  };

  // Process checkout: update addresses and get shipping methods
  const handleContinueToPayment = async () => {
    if (!checkout?.id || !isFormValid()) {
      setError('Bitte fuellen Sie alle Felder aus.');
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

      // Get available shipping methods
      const availableShippingMethods = shippingResult.data?.checkoutShippingAddressUpdate?.checkout?.shippingMethods || [];
      setShippingMethods(availableShippingMethods);
      console.log('Available shipping methods:', availableShippingMethods);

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

  const handlePayPalPayment = () => {
    // In production: redirect to PayPal, handle callback
    // For now: complete order directly (simulate successful payment)
    handleCompleteOrder();
  };

  const handleMolliePayment = () => {
    if (!selectedMollieMethod) return;
    // In production: redirect to Mollie, handle callback
    // For now: complete order directly (simulate successful payment)
    handleCompleteOrder();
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

                {/* PayPal */}
                <div
                  className={`border p-4 cursor-pointer transition-all duration-300`}
                  style={{ borderColor: paymentMethod === 'paypal' ? theme.accent : `rgba(${theme.accentRgb}, 0.3)` }}
                  onClick={() => setPaymentMethod('paypal')}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="text-2xl">💙</div>
                      <div>
                        <div className="font-medium" style={{ color: theme.text }}>PayPal</div>
                        <div className="text-xs" style={{ color: theme.muted }}>Sicher & schnell</div>
                      </div>
                    </div>
                    <div
                      className="w-5 h-5 rounded-full border-2 flex items-center justify-center"
                      style={{ borderColor: paymentMethod === 'paypal' ? theme.accent : `rgba(${theme.accentRgb}, 0.3)` }}
                    >
                      {paymentMethod === 'paypal' && (
                        <div className="w-3 h-3 rounded-full" style={{ background: theme.accent }} />
                      )}
                    </div>
                  </div>

                  {paymentMethod === 'paypal' && (
                    <div className="mt-4 pt-4 border-t" style={{ borderColor: `rgba(${theme.accentRgb}, 0.2)` }}>
                      <button
                        onClick={handlePayPalPayment}
                        className="w-full py-3 rounded font-medium text-sm"
                        style={{ background: '#0070ba', color: 'white' }}
                      >
                        Mit PayPal bezahlen - {total.toFixed(2)} EUR
                      </button>
                    </div>
                  )}
                </div>

                {/* Mollie */}
                <div
                  className={`border p-4 cursor-pointer transition-all duration-300`}
                  style={{ borderColor: paymentMethod === 'mollie' ? theme.accent : `rgba(${theme.accentRgb}, 0.3)` }}
                  onClick={() => setPaymentMethod('mollie')}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="text-2xl">🏦</div>
                      <div>
                        <div className="font-medium" style={{ color: theme.text }}>Mollie</div>
                        <div className="text-xs" style={{ color: theme.muted }}>SEPA, iDEAL, Sofort & mehr</div>
                      </div>
                    </div>
                    <div
                      className="w-5 h-5 rounded-full border-2 flex items-center justify-center"
                      style={{ borderColor: paymentMethod === 'mollie' ? theme.accent : `rgba(${theme.accentRgb}, 0.3)` }}
                    >
                      {paymentMethod === 'mollie' && (
                        <div className="w-3 h-3 rounded-full" style={{ background: theme.accent }} />
                      )}
                    </div>
                  </div>

                  {paymentMethod === 'mollie' && (
                    <div className="space-y-2 pt-4 border-t" style={{ borderColor: `rgba(${theme.accentRgb}, 0.2)` }}>
                      {availableMollieMethods.map((method) => (
                        <button
                          key={method.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedMollieMethod(method.id);
                          }}
                          className={`w-full p-3 border text-left transition-all duration-300`}
                          style={{
                            borderColor: selectedMollieMethod === method.id ? theme.accent : `rgba(${theme.accentRgb}, 0.3)`,
                            background: selectedMollieMethod === method.id ? `rgba(${theme.accentRgb}, 0.1)` : 'transparent',
                          }}
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-xl">{method.icon}</span>
                            <div>
                              <div className="text-sm font-medium" style={{ color: theme.text }}>
                                {method.name}
                              </div>
                              <div className="text-xs" style={{ color: theme.muted }}>
                                {method.description}
                              </div>
                            </div>
                          </div>
                        </button>
                      ))}

                      {selectedMollieMethod && (
                        <button
                          onClick={handleMolliePayment}
                          className="w-full py-3 mt-4 text-sm tracking-[0.2em] uppercase font-light transition-all duration-300 hover:opacity-90"
                          style={{ background: theme.accent, color: '#000' }}
                        >
                          Jetzt bezahlen - {total.toFixed(2)} EUR
                        </button>
                      )}
                    </div>
                  )}
                </div>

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
                          src={fixMediaUrl(line.variant.product.thumbnail.url)}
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
