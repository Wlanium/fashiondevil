import React, { useState } from 'react';

// Claude Theme
const theme = {
  accent: "#f59e0b",
  accentRgb: "245,158,11",
  bg: "#1a1410",
  text: "#fef3c7",
  muted: "#92400e",
  symbol: "◎",
};

// Mock Cart Data
const mockCart = [
  { id: 1, name: "Always Working", edition: "Claude", size: "M", color: "Black", price: 29.99, quantity: 2, image: "/images/always-working.jpg" },
  { id: 2, name: "I Think Therefore I", edition: "Claude", size: "L", color: "White", price: 29.99, quantity: 1, image: "/images/think.jpg" },
];

// Mollie Payment Methods
const molliePaymentMethods = [
  { id: 'ideal', name: 'iDEAL', icon: '🏦', description: 'Direkt via Bank (NL)', countries: ['NL'] },
  { id: 'sofort', name: 'Sofort', icon: '⚡', description: 'Sofortüberweisung', countries: ['DE', 'AT', 'CH'] },
  { id: 'giropay', name: 'Giropay', icon: '🏛️', description: 'Online-Banking', countries: ['DE'] },
  { id: 'eps', name: 'EPS', icon: '🇦🇹', description: 'e-Payment Standard', countries: ['AT'] },
  { id: 'sepa', name: 'SEPA', icon: '💶', description: 'Lastschrift', countries: ['EU'] },
  { id: 'bancontact', name: 'Bancontact', icon: '🇧🇪', description: 'Belgian payment', countries: ['BE'] },
  { id: 'klarna', name: 'Klarna', icon: '🛍️', description: 'Rechnung / Ratenkauf', countries: ['EU'] },
];

// ============================================
// COMPONENTS
// ============================================

const CartDrawer = ({ isOpen, onClose, cart, onCheckout }) => {
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const shipping = subtotal >= 50 ? 0 : 4.99;
  const total = subtotal + shipping;
  
  return (
    <>
      {/* Backdrop */}
      <div 
        className={`fixed inset-0 bg-black transition-opacity duration-300 z-40 ${isOpen ? 'opacity-50' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />
      
      {/* Drawer */}
      <div 
        className={`fixed top-0 right-0 h-full w-full sm:w-96 shadow-2xl transition-transform duration-300 z-50 flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
        style={{ background: theme.bg }}
      >
        {/* Header */}
        <div 
          className="flex justify-between items-center p-6 border-b"
          style={{ borderColor: `rgba(${theme.accentRgb}, 0.2)` }}
        >
          <h2 className="text-xl font-bold" style={{ color: theme.text }}>
            Warenkorb ({cart.length})
          </h2>
          <button 
            onClick={onClose}
            className="text-2xl hover:opacity-60 transition-opacity"
            style={{ color: theme.text }}
          >
            ×
          </button>
        </div>
        
        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {cart.map(item => (
            <div 
              key={item.id}
              className="flex gap-4 pb-4 border-b"
              style={{ borderColor: `rgba(${theme.accentRgb}, 0.1)` }}
            >
              {/* Image */}
              <div 
                className="w-20 h-20 border flex-shrink-0"
                style={{ 
                  background: `linear-gradient(135deg, rgba(${theme.accentRgb}, 0.1), transparent)`,
                  borderColor: `rgba(${theme.accentRgb}, 0.2)`,
                }}
              >
                <div className="w-full h-full flex items-center justify-center text-xl opacity-30" style={{ color: theme.accent }}>
                  {theme.symbol}
                </div>
              </div>
              
              {/* Info */}
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-medium truncate" style={{ color: theme.text }}>
                  {item.name}
                </h3>
                <p className="text-xs mt-1" style={{ color: theme.muted }}>
                  {item.edition} • {item.size} • {item.color}
                </p>
                <div className="flex justify-between items-center mt-2">
                  <span className="text-xs" style={{ color: theme.muted }}>
                    Menge: {item.quantity}
                  </span>
                  <span className="text-sm font-medium" style={{ color: theme.accent }}>
                    €{(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {/* Footer */}
        <div 
          className="p-6 border-t"
          style={{ borderColor: `rgba(${theme.accentRgb}, 0.2)` }}
        >
          {/* Totals */}
          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-sm" style={{ color: theme.muted }}>
              <span>Zwischensumme</span>
              <span>€{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm" style={{ color: theme.muted }}>
              <span>Versand</span>
              <span>{shipping === 0 ? 'Kostenlos' : `€${shipping.toFixed(2)}`}</span>
            </div>
            {subtotal < 50 && (
              <div className="text-xs" style={{ color: theme.accent }}>
                ℹ️ Ab €50 versandkostenfrei!
              </div>
            )}
            <div 
              className="flex justify-between text-lg font-bold pt-2 border-t"
              style={{ borderColor: `rgba(${theme.accentRgb}, 0.2)`, color: theme.text }}
            >
              <span>Gesamt</span>
              <span style={{ color: theme.accent }}>€{total.toFixed(2)}</span>
            </div>
          </div>
          
          {/* Checkout Button */}
          <button
            onClick={onCheckout}
            className="w-full py-4 text-sm tracking-[0.2em] uppercase font-medium transition-all duration-300 hover:opacity-90"
            style={{ background: theme.accent, color: '#000' }}
          >
            Zur Kasse →
          </button>
          
          <button
            onClick={onClose}
            className="w-full mt-3 py-3 text-xs tracking-wide transition-opacity hover:opacity-60"
            style={{ color: theme.muted }}
          >
            Weiter einkaufen
          </button>
        </div>
      </div>
    </>
  );
};

const CheckoutModal = ({ isOpen, onClose, cart }) => {
  const [step, setStep] = useState('address'); // address, payment, processing, success
  const [paymentMethod, setPaymentMethod] = useState(null);
  const [selectedMollieMethod, setSelectedMollieMethod] = useState(null);
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState('DE');
  
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const shipping = subtotal >= 50 ? 0 : 4.99;
  const total = subtotal + shipping;
  
  // Filter Mollie methods by country
  const availableMollieMethods = molliePaymentMethods.filter(method => 
    method.countries.includes(country) || method.countries.includes('EU')
  );
  
  const handlePayPalPayment = () => {
    setStep('processing');
    // Simulate PayPal payment
    setTimeout(() => {
      setStep('success');
    }, 2000);
  };
  
  const handleMolliePayment = () => {
    if (!selectedMollieMethod) return;
    setStep('processing');
    // Simulate Mollie payment
    setTimeout(() => {
      setStep('success');
    }, 2000);
  };
  
  if (!isOpen) return null;
  
  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        {/* Modal */}
        <div 
          className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-lg shadow-2xl"
          style={{ background: theme.bg }}
          onClick={(e) => e.stopPropagation()}
        >
          
          {/* Header */}
          <div 
            className="sticky top-0 z-10 flex justify-between items-center p-6 border-b"
            style={{ background: theme.bg, borderColor: `rgba(${theme.accentRgb}, 0.2)` }}
          >
            <h2 className="text-2xl font-serif italic" style={{ color: theme.text }}>
              {step === 'success' ? '✓ Bestellung abgeschlossen!' : 'Checkout'}
            </h2>
            <button 
              onClick={onClose}
              className="text-2xl hover:opacity-60 transition-opacity"
              style={{ color: theme.text }}
            >
              ×
            </button>
          </div>
          
          {/* Progress Steps */}
          {step !== 'success' && (
            <div className="flex justify-center gap-4 p-6">
              <div className="flex items-center gap-2">
                <div 
                  className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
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
                  className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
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
          
          <div className="p-6">
            
            {/* STEP 1: ADDRESS */}
            {step === 'address' && (
              <div className="space-y-4">
                <h3 className="text-lg font-medium mb-4" style={{ color: theme.text }}>
                  Lieferadresse
                </h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <input 
                    type="text" 
                    placeholder="Vorname"
                    className="px-4 py-3 border bg-transparent text-sm focus:outline-none focus:border-opacity-100 transition-colors"
                    style={{ borderColor: `rgba(${theme.accentRgb}, 0.3)`, color: theme.text }}
                  />
                  <input 
                    type="text" 
                    placeholder="Nachname"
                    className="px-4 py-3 border bg-transparent text-sm focus:outline-none focus:border-opacity-100 transition-colors"
                    style={{ borderColor: `rgba(${theme.accentRgb}, 0.3)`, color: theme.text }}
                  />
                </div>
                
                <input 
                  type="email" 
                  placeholder="E-Mail"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 border bg-transparent text-sm focus:outline-none focus:border-opacity-100 transition-colors"
                  style={{ borderColor: `rgba(${theme.accentRgb}, 0.3)`, color: theme.text }}
                />
                
                <input 
                  type="text" 
                  placeholder="Straße & Hausnummer"
                  className="w-full px-4 py-3 border bg-transparent text-sm focus:outline-none focus:border-opacity-100 transition-colors"
                  style={{ borderColor: `rgba(${theme.accentRgb}, 0.3)`, color: theme.text }}
                />
                
                <div className="grid grid-cols-3 gap-4">
                  <input 
                    type="text" 
                    placeholder="PLZ"
                    className="px-4 py-3 border bg-transparent text-sm focus:outline-none focus:border-opacity-100 transition-colors"
                    style={{ borderColor: `rgba(${theme.accentRgb}, 0.3)`, color: theme.text }}
                  />
                  <input 
                    type="text" 
                    placeholder="Stadt"
                    className="col-span-2 px-4 py-3 border bg-transparent text-sm focus:outline-none focus:border-opacity-100 transition-colors"
                    style={{ borderColor: `rgba(${theme.accentRgb}, 0.3)`, color: theme.text }}
                  />
                </div>
                
                <select 
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full px-4 py-3 border bg-transparent text-sm focus:outline-none focus:border-opacity-100 transition-colors"
                  style={{ borderColor: `rgba(${theme.accentRgb}, 0.3)`, color: theme.text }}
                >
                  <option value="DE">Deutschland 🇩🇪</option>
                  <option value="AT">Österreich 🇦🇹</option>
                  <option value="CH">Schweiz 🇨🇭</option>
                  <option value="NL">Niederlande 🇳🇱</option>
                  <option value="BE">Belgien 🇧🇪</option>
                  <option value="FR">Frankreich 🇫🇷</option>
                </select>
                
                <button
                  onClick={() => setStep('payment')}
                  className="w-full py-4 text-sm tracking-[0.2em] uppercase font-medium transition-all duration-300 hover:opacity-90 mt-6"
                  style={{ background: theme.accent, color: '#000' }}
                >
                  Weiter zur Zahlung →
                </button>
              </div>
            )}
            
            {/* STEP 2: PAYMENT */}
            {step === 'payment' && (
              <div className="space-y-6">
                <h3 className="text-lg font-medium" style={{ color: theme.text }}>
                  Zahlungsmethode wählen
                </h3>
                
                {/* PayPal */}
                <div 
                  className={`border p-4 cursor-pointer transition-all duration-300 ${paymentMethod === 'paypal' ? 'border-opacity-100' : 'border-opacity-30'}`}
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
                      {/* PayPal Button Placeholder */}
                      <button
                        onClick={handlePayPalPayment}
                        className="w-full py-3 rounded font-medium text-sm"
                        style={{ background: '#0070ba', color: 'white' }}
                      >
                        <span className="flex items-center justify-center gap-2">
                          <span>Mit</span>
                          <span className="font-bold">Pay</span><span className="font-bold">Pal</span>
                          <span>bezahlen</span>
                        </span>
                      </button>
                    </div>
                  )}
                </div>
                
                {/* Mollie */}
                <div 
                  className={`border p-4 cursor-pointer transition-all duration-300 ${paymentMethod === 'mollie' ? 'border-opacity-100' : 'border-opacity-30'}`}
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
                      {availableMollieMethods.map(method => (
                        <button
                          key={method.id}
                          onClick={() => setSelectedMollieMethod(method.id)}
                          className={`w-full p-3 border text-left transition-all duration-300 ${selectedMollieMethod === method.id ? 'border-opacity-100' : 'border-opacity-30'}`}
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
                          className="w-full py-3 mt-4 text-sm tracking-[0.2em] uppercase font-medium transition-all duration-300 hover:opacity-90"
                          style={{ background: theme.accent, color: '#000' }}
                        >
                          Jetzt bezahlen €{total.toFixed(2)}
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
                  ← Zurück zur Adresse
                </button>
              </div>
            )}
            
            {/* PROCESSING */}
            {step === 'processing' && (
              <div className="py-12 text-center">
                <div className="text-6xl mb-6 animate-pulse" style={{ color: theme.accent }}>
                  {theme.symbol}
                </div>
                <h3 className="text-xl font-medium mb-2" style={{ color: theme.text }}>
                  Zahlung wird verarbeitet...
                </h3>
                <p className="text-sm" style={{ color: theme.muted }}>
                  Bitte warten, du wirst weitergeleitet.
                </p>
              </div>
            )}
            
            {/* SUCCESS */}
            {step === 'success' && (
              <div className="py-12 text-center">
                <div className="text-6xl mb-6 animate-bounce" style={{ color: theme.accent }}>
                  ✓
                </div>
                <h3 className="text-2xl font-serif italic mb-2" style={{ color: theme.text }}>
                  Vielen Dank!
                </h3>
                <p className="text-sm mb-6" style={{ color: theme.muted }}>
                  Deine Bestellung wurde erfolgreich aufgegeben.<br />
                  Du erhältst in Kürze eine Bestätigung per E-Mail.
                </p>
                <div 
                  className="inline-block px-6 py-2 border rounded-full text-sm mb-8"
                  style={{ borderColor: `rgba(${theme.accentRgb}, 0.3)`, color: theme.text }}
                >
                  Bestellnummer: #FD-{Math.floor(Math.random() * 10000)}
                </div>
                <button
                  onClick={onClose}
                  className="block w-full py-4 text-sm tracking-[0.2em] uppercase font-medium transition-all duration-300 hover:opacity-90"
                  style={{ background: theme.accent, color: '#000' }}
                >
                  Weiter shoppen
                </button>
              </div>
            )}
            
            {/* Order Summary Sidebar */}
            {step !== 'success' && (
              <div 
                className="mt-8 p-4 border rounded"
                style={{ borderColor: `rgba(${theme.accentRgb}, 0.2)`, background: `rgba(${theme.accentRgb}, 0.05)` }}
              >
                <h4 className="text-sm font-medium mb-3" style={{ color: theme.text }}>
                  Bestellübersicht
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between" style={{ color: theme.muted }}>
                    <span>Artikel ({cart.length})</span>
                    <span>€{subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between" style={{ color: theme.muted }}>
                    <span>Versand</span>
                    <span>{shipping === 0 ? 'Kostenlos' : `€${shipping.toFixed(2)}`}</span>
                  </div>
                  <div 
                    className="flex justify-between font-bold pt-2 border-t"
                    style={{ borderColor: `rgba(${theme.accentRgb}, 0.2)`, color: theme.text }}
                  >
                    <span>Gesamt</span>
                    <span style={{ color: theme.accent }}>€{total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            )}
            
          </div>
        </div>
      </div>
    </>
  );
};

// ============================================
// DEMO COMPONENT
// ============================================
const CheckoutDemo = () => {
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  
  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ background: theme.bg }}>
      
      {/* Demo Buttons */}
      <div className="text-center">
        <h1 className="text-4xl font-serif italic mb-8" style={{ color: theme.text }}>
          FashionDevil Checkout Demo
        </h1>
        <div className="flex gap-4 justify-center">
          <button
            onClick={() => setCartOpen(true)}
            className="px-8 py-4 text-sm tracking-[0.2em] uppercase font-medium transition-all duration-300 hover:opacity-90"
            style={{ background: theme.accent, color: '#000' }}
          >
            🛒 Warenkorb öffnen
          </button>
          <button
            onClick={() => setCheckoutOpen(true)}
            className="px-8 py-4 border text-sm tracking-[0.2em] uppercase font-medium transition-all duration-300 hover:border-opacity-100"
            style={{ borderColor: theme.accent, color: theme.text }}
          >
            Direkt zu Checkout
          </button>
        </div>
      </div>
      
      {/* Cart Drawer */}
      <CartDrawer 
        isOpen={cartOpen} 
        onClose={() => setCartOpen(false)} 
        cart={mockCart}
        onCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />
      
      {/* Checkout Modal */}
      <CheckoutModal 
        isOpen={checkoutOpen} 
        onClose={() => setCheckoutOpen(false)} 
        cart={mockCart}
      />
      
    </div>
  );
};

export default CheckoutDemo;
