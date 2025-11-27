'use client';

import Link from 'next/link';
import { useState } from 'react';
import { getEditionFromCategory, type Edition } from '@/lib/editions';

interface Product {
  id: string;
  name: string;
  slug: string;
  category?: {
    slug: string;
    name: string;
  } | null;
  thumbnail?: {
    url: string;
    alt?: string;
  } | null;
  pricing?: {
    priceRange?: {
      start?: {
        gross?: {
          amount: number;
          currency: string;
        };
      };
    };
  } | null;
  metadata?: Array<{ key: string; value: string }>;
}

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const edition = getEditionFromCategory(product.category?.slug);
  const price = product.pricing?.priceRange?.start?.gross?.amount || 29.99;
  const tagline = product.metadata?.find(m => m.key === 'tagline')?.value || edition.tagline;
  const productUrl = `/produkt/${product.slug}`;

  // Ensure correct public URL for images
  const thumbnailUrl = product.thumbnail?.url?.replace('http://localhost:8000', 'https://shop.fashiondevil.de');

  return (
    <Link
      href={productUrl}
      className="group relative block"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        className="relative aspect-[3/4] overflow-hidden transition-all duration-700"
        style={{
          background: `linear-gradient(135deg, ${edition.bg}, #0a0a0a)`,
          border: `1px solid rgba(${edition.accentRgb}, ${isHovered ? 0.4 : 0.1})`,
        }}
      >
        {/* Hover glow effect */}
        <div
          className="absolute inset-0 transition-opacity duration-700"
          style={{
            background: `radial-gradient(circle at 50% 50%, rgba(${edition.accentRgb}, 0.08), transparent 70%)`,
            opacity: isHovered ? 1 : 0,
          }}
        />

        {/* Edition badge */}
        <div
          className="absolute top-5 left-5 text-[10px] tracking-[0.3em] uppercase font-light"
          style={{ color: edition.accent, opacity: 0.6 }}
        >
          {edition.symbol} {edition.id}
        </div>

        {/* Content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
          {thumbnailUrl ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={thumbnailUrl}
                alt={product.name}
                className="absolute inset-0 w-full h-full object-cover transition-all duration-500"
                style={{ opacity: isHovered ? 0.8 : 0.6 }}
              />
              <div
                className="absolute inset-0"
                style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.8), rgba(0,0,0,0.3))' }}
              />
            </>
          ) : (
            <div
              className="text-5xl mb-6 transition-all duration-500"
              style={{
                color: edition.accent,
                opacity: isHovered ? 0.9 : 0.3,
                transform: `scale(${isHovered ? 1.1 : 1})`,
              }}
            >
              {edition.symbol}
            </div>
          )}

          <div className="relative z-10">
            <h3 className="font-serif text-xl italic mb-2" style={{ color: edition.text }}>
              {product.name}
            </h3>
            <div
              className="h-px my-3 mx-auto transition-all duration-500"
              style={{
                background: edition.accent,
                opacity: isHovered ? 0.8 : 0.3,
                width: isHovered ? '48px' : '32px',
              }}
            />
            <p className="text-sm font-light tracking-wide" style={{ color: edition.text, opacity: 0.7 }}>
              {tagline}
            </p>
          </div>
        </div>

        {/* Hover overlay */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-end p-6 transition-all duration-500"
          style={{
            background: 'linear-gradient(to top, rgba(0,0,0,0.9), transparent)',
            opacity: isHovered ? 1 : 0,
          }}
        >
          <div
            className="text-[11px] tracking-[0.3em] uppercase font-light mb-2"
            style={{ color: edition.accent }}
          >
            Details ansehen
          </div>
          <div className="text-lg font-light" style={{ color: edition.text }}>
            €{price.toFixed(2)}
          </div>
        </div>
      </div>

      {/* Price below card */}
      <div
        className="mt-4 text-center transition-opacity duration-300"
        style={{ opacity: isHovered ? 0 : 1 }}
      >
        <div className="text-sm font-light" style={{ color: edition.muted }}>
          €{price.toFixed(2)}
        </div>
      </div>
    </Link>
  );
}
