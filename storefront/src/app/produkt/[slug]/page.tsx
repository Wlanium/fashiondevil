'use client';

import { useState } from 'react';
import { useQuery } from '@apollo/client/react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { GET_PRODUCT_BY_SLUG } from '@/lib/queries';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { getEditionFromCategory } from '@/lib/editions';
import { useCart } from '@/context/CartContext';

function fixMediaUrl(url: string | undefined | null): string {
  if (!url) return '/placeholder.jpg';
  if (url.includes('localhost:8000')) {
    return url.replace('http://localhost:8000', 'https://shop.fashiondevil.de');
  }
  return url;
}

interface MediaItem {
  url: string;
  alt?: string;
}

function parseDescription(description: string | undefined | null): string {
  if (!description) return '';
  try {
    const parsed = JSON.parse(description);
    if (parsed.blocks) {
      return parsed.blocks
        .map((block: { type: string; data: { text?: string } }) => {
          if (block.type === 'paragraph' && block.data?.text) {
            return block.data.text;
          }
          return '';
        })
        .filter(Boolean)
        .join('\n\n');
    }
    return description;
  } catch {
    return description;
  }
}

export default function ProductPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);
  const { addToCart, isLoading: isCartLoading } = useCart();

  const { data, loading, error } = useQuery(GET_PRODUCT_BY_SLUG, {
    variables: {
      slug,
      channel: 'default-channel',
    },
  });

  const product = data?.product;
  const categorySlug = product?.category?.slug || '';
  const theme = getEditionFromCategory(categorySlug);

  // Alle Bilder aus media array holen
  const allImages: MediaItem[] = product?.media?.map((m: MediaItem) => ({
    url: fixMediaUrl(m.url),
    alt: m.alt || product?.name,
  })) || [];

  // Falls keine media, thumbnail als fallback
  if (allImages.length === 0 && product?.thumbnail?.url) {
    allImages.push({
      url: fixMediaUrl(product.thumbnail.url),
      alt: product.thumbnail.alt || product.name,
    });
  }

  const currentImage = allImages[selectedImageIndex] || { url: '/placeholder.jpg', alt: 'Produkt' };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl animate-pulse">😈</div>
          <p className="mt-4 text-sm text-gray-500">Lade Produkt...</p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-500 mb-4">Produkt nicht gefunden</p>
          <Link href="/" className="text-sm underline" style={{ color: theme.accent }}>
            Zurück zur Startseite
          </Link>
        </div>
      </div>
    );
  }

  const price = product.pricing?.priceRange?.start?.gross;
  const description = parseDescription(product.description);

  return (
    <div className="min-h-screen" style={{ background: theme.bg }}>
      <Header theme={theme} />

      <main className="pt-32 pb-16 px-8">
        <div className="max-w-7xl mx-auto">
          {/* Breadcrumb */}
          <nav className="mb-8">
            <ol className="flex items-center gap-2 text-xs tracking-[0.15em] uppercase font-light" style={{ color: theme.muted }}>
              <li>
                <Link href="/" className="hover:opacity-70 transition-opacity">Home</Link>
              </li>
              <li>/</li>
              {product.category && (
                <>
                  <li style={{ color: theme.accent }}>{product.category.name}</li>
                  <li>/</li>
                </>
              )}
              <li className="text-white">{product.name}</li>
            </ol>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            {/* Product Images */}
            <div className="space-y-4">
              {/* Hauptbild */}
              <div className="relative aspect-square bg-gradient-to-br from-gray-900 to-black overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={currentImage.url}
                  alt={currentImage.alt || product.name}
                  className="absolute inset-0 w-full h-full object-cover transition-opacity duration-300"
                />
                {/* Edition Badge */}
                {product.category && (
                  <div
                    className="absolute top-4 left-4 px-3 py-1 text-[10px] tracking-[0.2em] uppercase font-light"
                    style={{ background: theme.accent, color: theme.bg }}
                  >
                    {product.category.name}
                  </div>
                )}
                {/* Navigation Arrows */}
                {allImages.length > 1 && (
                  <>
                    <button
                      onClick={() => setSelectedImageIndex((prev) => (prev === 0 ? allImages.length - 1 : prev - 1))}
                      className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-black/50 hover:bg-black/70 transition-colors"
                      style={{ color: theme.text }}
                    >
                      ‹
                    </button>
                    <button
                      onClick={() => setSelectedImageIndex((prev) => (prev === allImages.length - 1 ? 0 : prev + 1))}
                      className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-black/50 hover:bg-black/70 transition-colors"
                      style={{ color: theme.text }}
                    >
                      ›
                    </button>
                  </>
                )}
              </div>

              {/* Thumbnail-Galerie */}
              {allImages.length > 1 && (
                <div className="flex gap-3 overflow-x-auto pb-2">
                  {allImages.map((img, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImageIndex(index)}
                      className="relative w-20 h-20 flex-shrink-0 overflow-hidden transition-all duration-200"
                      style={{
                        border: `2px solid ${selectedImageIndex === index ? theme.accent : 'transparent'}`,
                        opacity: selectedImageIndex === index ? 1 : 0.6,
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={img.url}
                        alt={img.alt || `Bild ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Info */}
            <div className="flex flex-col justify-center">
              <span
                className="text-xs tracking-[0.4em] uppercase font-light"
                style={{ color: theme.muted }}
              >
                {product.category?.name || 'FashionDevil'}
              </span>

              <h1 className="mt-4 text-4xl md:text-5xl font-extralight text-white">
                {product.name}
              </h1>

              {description && (
                <p className="mt-6 text-sm font-light leading-relaxed" style={{ color: theme.muted }}>
                  {description}
                </p>
              )}

              {price && (
                <div className="mt-8">
                  <span className="text-3xl font-light" style={{ color: theme.accent }}>
                    €{price.amount.toFixed(2)}
                  </span>
                  <span className="ml-2 text-xs" style={{ color: theme.muted }}>
                    inkl. MwSt.
                  </span>
                </div>
              )}

              {/* Size Selector */}
              {product.variants && product.variants.length > 0 && (
                <div className="mt-8">
                  <span className="text-xs tracking-[0.2em] uppercase font-light" style={{ color: theme.muted }}>
                    {product.variants.length > 1 ? 'Variante waehlen' : 'Variante'}
                  </span>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {product.variants.map((variant: { id: string; name: string }) => {
                      const isSelected = selectedVariantId === variant.id || (product.variants.length === 1 && !selectedVariantId);
                      return (
                        <button
                          key={variant.id}
                          onClick={() => setSelectedVariantId(variant.id)}
                          className="px-4 py-2 text-xs tracking-[0.15em] uppercase font-light border transition-all duration-300"
                          style={{
                            borderColor: isSelected ? theme.accent : `rgba(${theme.accentRgb}, 0.3)`,
                            background: isSelected ? theme.accent : 'transparent',
                            color: isSelected ? theme.bg : theme.text,
                            opacity: isSelected ? 1 : 0.7,
                          }}
                        >
                          {variant.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Add to Cart Button */}
              <button
                onClick={() => {
                  const variantToAdd = selectedVariantId || (product.variants?.length === 1 ? product.variants[0].id : null);
                  if (variantToAdd) {
                    addToCart(variantToAdd, 1);
                  }
                }}
                disabled={isCartLoading || (!selectedVariantId && product.variants?.length > 1)}
                className="mt-10 w-full py-4 text-xs tracking-[0.3em] uppercase font-light transition-all duration-500 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                style={{
                  background: theme.accent,
                  color: theme.bg,
                }}
              >
                {isCartLoading ? 'Wird hinzugefuegt...' : 'In den Warenkorb'}
              </button>

              {/* Features */}
              <div className="mt-12 grid grid-cols-3 gap-4">
                <div className="text-center">
                  <span className="text-lg">🤖</span>
                  <p className="mt-1 text-[10px] tracking-[0.1em] uppercase font-light" style={{ color: theme.muted }}>
                    KI-Design
                  </p>
                </div>
                <div className="text-center">
                  <span className="text-lg">🖨️</span>
                  <p className="mt-1 text-[10px] tracking-[0.1em] uppercase font-light" style={{ color: theme.muted }}>
                    Made in Kassel
                  </p>
                </div>
                <div className="text-center">
                  <span className="text-lg">📦</span>
                  <p className="mt-1 text-[10px] tracking-[0.1em] uppercase font-light" style={{ color: theme.muted }}>
                    Schneller Versand
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer theme={theme} />
    </div>
  );
}
