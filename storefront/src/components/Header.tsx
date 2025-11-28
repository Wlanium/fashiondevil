'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import { type Edition } from '@/lib/editions';
import { useCart } from '@/context/CartContext';

interface HeaderProps {
  theme: Edition;
}

export function Header({ theme }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const { cartCount, toggleCart } = useCart();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className="fixed top-0 left-0 right-0 z-40 transition-all duration-500"
      style={{
        background: scrolled ? 'rgba(10,10,10,0.95)' : 'transparent',
        backdropFilter: scrolled ? 'blur(20px)' : 'none',
        borderBottom: scrolled ? `1px solid rgba(${theme.accentRgb}, 0.1)` : 'none',
      }}
    >
      <div className="max-w-7xl mx-auto px-8 py-6">
        <div className="flex justify-between items-center">
          <Link href="/" className="flex items-center cursor-pointer">
            <Image
              src="/logo.png"
              alt="FashionDevil - Höllisch Gut"
              width={200}
              height={120}
              className="h-16 w-auto"
              priority
            />
          </Link>

          <button
            onClick={toggleCart}
            className="flex items-center gap-3 text-xs tracking-[0.2em] uppercase font-light transition-all duration-300 hover:opacity-70"
            style={{ color: theme.text }}
          >
            <span>Warenkorb</span>
            {cartCount > 0 && (
              <span
                className="w-6 h-6 flex items-center justify-center text-[10px] font-medium"
                style={{ background: theme.accent, color: theme.bg }}
              >
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
