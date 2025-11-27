'use client';

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useMutation } from '@apollo/client/react/index.js';
import { CREATE_CHECKOUT, ADD_TO_CHECKOUT, UPDATE_CHECKOUT_LINE, REMOVE_CHECKOUT_LINE } from '@/lib/queries';

/* eslint-disable @typescript-eslint/no-explicit-any */

interface CartLine {
  id: string;
  quantity: number;
  variant: {
    id: string;
    name: string;
    product: {
      name: string;
      slug: string;
      thumbnail: {
        url: string;
      } | null;
    };
    pricing?: {
      price?: {
        gross: {
          amount: number;
          currency: string;
        };
      };
    };
  };
  totalPrice: {
    gross: {
      amount: number;
      currency: string;
    };
  };
}

interface Checkout {
  id: string;
  token: string;
  lines: CartLine[];
  totalPrice: {
    gross: {
      amount: number;
      currency: string;
    };
  };
  subtotalPrice: {
    gross: {
      amount: number;
      currency: string;
    };
  };
  shippingPrice: {
    gross: {
      amount: number;
      currency: string;
    };
  };
}

interface CartContextType {
  checkout: Checkout | null;
  isCartOpen: boolean;
  isLoading: boolean;
  cartCount: number;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addToCart: (variantId: string, quantity?: number) => Promise<void>;
  updateQuantity: (lineId: string, quantity: number) => Promise<void>;
  removeFromCart: (lineId: string) => Promise<void>;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CHECKOUT_TOKEN_KEY = 'fashiondevil-checkout-token';
const CHANNEL = 'default-channel';

function fixMediaUrl(url: string | undefined | null): string {
  if (!url) return '/placeholder.jpg';
  if (url.includes('localhost:8000')) {
    return url.replace('http://localhost:8000', 'https://shop.fashiondevil.de');
  }
  return url;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [checkout, setCheckout] = useState<Checkout | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [createCheckout] = useMutation<any>(CREATE_CHECKOUT);
  const [addToCheckout] = useMutation<any>(ADD_TO_CHECKOUT);
  const [updateLine] = useMutation<any>(UPDATE_CHECKOUT_LINE);
  const [removeLine] = useMutation<any>(REMOVE_CHECKOUT_LINE);

  // Checkout aus localStorage laden
  useEffect(() => {
    const token = localStorage.getItem(CHECKOUT_TOKEN_KEY);
    if (token) {
      fetchCheckout(token);
    }
  }, []);

  const fetchCheckout = async (token: string) => {
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.checkout) {
          setCheckout(normalizeCheckout(data.checkout));
        }
      }
    } catch (error) {
      console.error('Failed to fetch checkout:', error);
      localStorage.removeItem(CHECKOUT_TOKEN_KEY);
    }
  };

  const normalizeCheckout = (data: Checkout): Checkout => {
    return {
      ...data,
      lines: data.lines.map(line => ({
        ...line,
        variant: {
          ...line.variant,
          product: {
            ...line.variant.product,
            thumbnail: line.variant.product.thumbnail ? {
              url: fixMediaUrl(line.variant.product.thumbnail.url),
            } : null,
          },
        },
      })),
    };
  };

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);
  const toggleCart = useCallback(() => setIsCartOpen(prev => !prev), []);

  const createNewCheckout = useCallback(async (variantId: string, quantity: number) => {
    const { data } = await createCheckout({
      variables: {
        channel: CHANNEL,
        lines: [{ variantId, quantity }],
      },
    });

    if (data?.checkoutCreate?.errors?.length > 0) {
      console.error('Checkout create errors:', data.checkoutCreate.errors);
      return false;
    }

    if (data?.checkoutCreate?.checkout) {
      const newCheckout = normalizeCheckout(data.checkoutCreate.checkout);
      setCheckout(newCheckout);
      localStorage.setItem(CHECKOUT_TOKEN_KEY, newCheckout.token);
      setIsCartOpen(true);
      return true;
    }
    return false;
  }, [createCheckout]);

  const addToCart = useCallback(async (variantId: string, quantity: number = 1) => {
    setIsLoading(true);
    try {
      if (!checkout) {
        // Neuen Checkout erstellen
        await createNewCheckout(variantId, quantity);
      } else {
        // Zum bestehenden Checkout hinzufuegen
        try {
          const { data } = await addToCheckout({
            variables: {
              checkoutId: checkout.id,
              lines: [{ variantId, quantity }],
            },
          });

          if (data?.checkoutLinesAdd?.errors?.length > 0) {
            console.error('Add to checkout errors:', data.checkoutLinesAdd.errors);
            // Bei Fehlern alten Checkout loeschen und neuen erstellen
            localStorage.removeItem(CHECKOUT_TOKEN_KEY);
            setCheckout(null);
            await createNewCheckout(variantId, quantity);
            return;
          }

          if (data?.checkoutLinesAdd?.checkout) {
            setCheckout(normalizeCheckout(data.checkoutLinesAdd.checkout));
            setIsCartOpen(true);
          }
        } catch (addError) {
          // Bei GraphQL-Fehlern (z.B. Waehrungs-Konflikt) alten Checkout loeschen
          console.error('Add to existing checkout failed, creating new one:', addError);
          localStorage.removeItem(CHECKOUT_TOKEN_KEY);
          setCheckout(null);
          await createNewCheckout(variantId, quantity);
        }
      }
    } catch (error) {
      console.error('Add to cart failed:', error);
    } finally {
      setIsLoading(false);
    }
  }, [checkout, createNewCheckout, addToCheckout]);

  const updateQuantity = useCallback(async (lineId: string, quantity: number) => {
    if (!checkout) return;
    setIsLoading(true);

    try {
      if (quantity <= 0) {
        await removeFromCart(lineId);
        return;
      }

      const { data } = await updateLine({
        variables: {
          checkoutId: checkout.id,
          lines: [{ lineId, quantity }],
        },
      });

      if (data?.checkoutLinesUpdate?.checkout) {
        setCheckout(normalizeCheckout(data.checkoutLinesUpdate.checkout));
      }
    } catch (error) {
      console.error('Update quantity failed:', error);
    } finally {
      setIsLoading(false);
    }
  }, [checkout, updateLine]);

  const removeFromCart = useCallback(async (lineId: string) => {
    if (!checkout) return;
    setIsLoading(true);

    try {
      const { data } = await removeLine({
        variables: {
          checkoutId: checkout.id,
          lineIds: [lineId],
        },
      });

      if (data?.checkoutLinesDelete?.checkout) {
        const updatedCheckout = normalizeCheckout(data.checkoutLinesDelete.checkout);
        setCheckout(updatedCheckout);

        // Wenn der Warenkorb leer ist, Token entfernen
        if (updatedCheckout.lines.length === 0) {
          localStorage.removeItem(CHECKOUT_TOKEN_KEY);
          setCheckout(null);
        }
      }
    } catch (error) {
      console.error('Remove from cart failed:', error);
    } finally {
      setIsLoading(false);
    }
  }, [checkout, removeLine]);

  const cartCount = checkout?.lines.reduce((sum, line) => sum + line.quantity, 0) || 0;

  const clearCart = useCallback(() => {
    localStorage.removeItem(CHECKOUT_TOKEN_KEY);
    setCheckout(null);
    setIsCartOpen(false);
  }, []);

  return (
    <CartContext.Provider
      value={{
        checkout,
        isCartOpen,
        isLoading,
        cartCount,
        openCart,
        closeCart,
        toggleCart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
