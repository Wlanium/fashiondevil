'use client';

import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { type Edition } from '@/lib/editions';

interface CartDrawerProps {
  theme: Edition;
}

function fixMediaUrl(url: string | undefined | null): string {
  if (!url) return '/placeholder.jpg';
  if (url.includes('localhost:8000')) {
    return url.replace('http://localhost:8000', 'https://shop.fashiondevil.de');
  }
  return url;
}

export function CartDrawer({ theme }: CartDrawerProps) {
  const {
    checkout,
    isCartOpen,
    isLoading,
    closeCart,
    updateQuantity,
    removeFromCart
  } = useCart();

  const subtotal = checkout?.subtotalPrice?.gross?.amount || 0;
  const shipping = checkout?.shippingPrice?.gross?.amount || (subtotal >= 50 ? 0 : 4.99);
  const total = checkout?.totalPrice?.gross?.amount || (subtotal + shipping);

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black transition-opacity duration-300 z-40 ${isCartOpen ? 'opacity-50' : 'opacity-0 pointer-events-none'}`}
        onClick={closeCart}
      />

      {/* Drawer */}
      <div
        className={`fixed top-0 right-0 h-full w-full sm:w-96 shadow-2xl transition-transform duration-300 z-50 flex flex-col ${isCartOpen ? 'translate-x-0' : 'translate-x-full'}`}
        style={{ background: theme.bg }}
      >
        {/* Header */}
        <div
          className="flex justify-between items-center p-6 border-b"
          style={{ borderColor: `rgba(${theme.accentRgb}, 0.2)` }}
        >
          <h2 className="text-xl font-light tracking-wide" style={{ color: theme.text }}>
            Warenkorb ({checkout?.lines?.length || 0})
          </h2>
          <button
            onClick={closeCart}
            className="text-2xl hover:opacity-60 transition-opacity"
            style={{ color: theme.text }}
          >
            x
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {(!checkout?.lines || checkout.lines.length === 0) ? (
            <div className="text-center py-12">
              <p className="text-sm" style={{ color: theme.muted }}>
                Dein Warenkorb ist leer
              </p>
              <button
                onClick={closeCart}
                className="mt-4 px-6 py-2 text-xs tracking-[0.2em] uppercase border transition-opacity hover:opacity-70"
                style={{ borderColor: theme.accent, color: theme.accent }}
              >
                Weiter shoppen
              </button>
            </div>
          ) : (
            checkout.lines.map((line) => (
              <div
                key={line.id}
                className="flex gap-4 pb-4 border-b"
                style={{ borderColor: `rgba(${theme.accentRgb}, 0.1)` }}
              >
                {/* Image */}
                <div
                  className="w-20 h-20 border flex-shrink-0 overflow-hidden"
                  style={{
                    background: `linear-gradient(135deg, rgba(${theme.accentRgb}, 0.1), transparent)`,
                    borderColor: `rgba(${theme.accentRgb}, 0.2)`,
                  }}
                >
                  {line.variant.product.thumbnail?.url ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={fixMediaUrl(line.variant.product.thumbnail.url)}
                      alt={line.variant.product.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div
                      className="w-full h-full flex items-center justify-center text-xl opacity-30"
                      style={{ color: theme.accent }}
                    >
                      {theme.symbol}
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/produkt/${line.variant.product.slug}`}
                    className="text-sm font-medium truncate block hover:opacity-70 transition-opacity"
                    style={{ color: theme.text }}
                    onClick={closeCart}
                  >
                    {line.variant.product.name}
                  </Link>
                  <p className="text-xs mt-1" style={{ color: theme.muted }}>
                    {line.variant.name}
                  </p>

                  <div className="flex justify-between items-center mt-2">
                    {/* Quantity Controls */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(line.id, line.quantity - 1)}
                        disabled={isLoading}
                        className="w-6 h-6 border text-xs flex items-center justify-center transition-opacity hover:opacity-70 disabled:opacity-30"
                        style={{ borderColor: `rgba(${theme.accentRgb}, 0.3)`, color: theme.text }}
                      >
                        -
                      </button>
                      <span className="text-sm w-6 text-center" style={{ color: theme.text }}>
                        {line.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(line.id, line.quantity + 1)}
                        disabled={isLoading}
                        className="w-6 h-6 border text-xs flex items-center justify-center transition-opacity hover:opacity-70 disabled:opacity-30"
                        style={{ borderColor: `rgba(${theme.accentRgb}, 0.3)`, color: theme.text }}
                      >
                        +
                      </button>
                    </div>

                    {/* Price */}
                    <span className="text-sm font-medium" style={{ color: theme.accent }}>
                      {line.totalPrice?.gross?.amount.toFixed(2)} EUR
                    </span>
                  </div>

                  {/* Remove Button */}
                  <button
                    onClick={() => removeFromCart(line.id)}
                    disabled={isLoading}
                    className="text-xs mt-2 transition-opacity hover:opacity-70 disabled:opacity-30"
                    style={{ color: theme.muted }}
                  >
                    Entfernen
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {checkout?.lines && checkout.lines.length > 0 && (
          <div
            className="p-6 border-t"
            style={{ borderColor: `rgba(${theme.accentRgb}, 0.2)` }}
          >
            {/* Totals */}
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-sm" style={{ color: theme.muted }}>
                <span>Zwischensumme</span>
                <span>{subtotal.toFixed(2)} EUR</span>
              </div>
              <div className="flex justify-between text-sm" style={{ color: theme.muted }}>
                <span>Versand</span>
                <span>{shipping === 0 ? 'Kostenlos' : `${shipping.toFixed(2)} EUR`}</span>
              </div>
              {subtotal < 50 && (
                <div className="text-xs" style={{ color: theme.accent }}>
                  Ab 50 EUR versandkostenfrei!
                </div>
              )}
              <div
                className="flex justify-between text-lg font-light pt-2 border-t"
                style={{ borderColor: `rgba(${theme.accentRgb}, 0.2)`, color: theme.text }}
              >
                <span>Gesamt</span>
                <span style={{ color: theme.accent }}>{total.toFixed(2)} EUR</span>
              </div>
            </div>

            {/* Checkout Button */}
            <Link
              href="/checkout"
              onClick={closeCart}
              className="block w-full py-4 text-center text-sm tracking-[0.2em] uppercase font-light transition-all duration-300 hover:opacity-90"
              style={{ background: theme.accent, color: '#000' }}
            >
              Zur Kasse
            </Link>

            <button
              onClick={closeCart}
              className="w-full mt-3 py-3 text-xs tracking-wide transition-opacity hover:opacity-60"
              style={{ color: theme.muted }}
            >
              Weiter einkaufen
            </button>
          </div>
        )}
      </div>
    </>
  );
}
