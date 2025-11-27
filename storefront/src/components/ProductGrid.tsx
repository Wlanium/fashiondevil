'use client';

import { useQuery } from '@apollo/client/react';
import { GET_PRODUCTS } from '@/lib/queries';
import { ProductCard } from './ProductCard';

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

interface ProductGridProps {
  activeEdition?: string;
}

export function ProductGrid({ activeEdition = 'all' }: ProductGridProps) {
  const { data, loading, error } = useQuery(GET_PRODUCTS, {
    variables: {
      first: 50,
      channel: 'default-channel',
    },
  });

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="text-2xl animate-pulse">😈</div>
        <p className="text-sm text-gray-500 mt-4">Lade Produkte...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500">Fehler beim Laden: {error.message}</p>
      </div>
    );
  }

  const products: Product[] = data?.products?.edges?.map((edge: { node: Product }) => edge.node) || [];

  // Filter by edition if not 'all'
  const filteredProducts = activeEdition === 'all'
    ? products
    : products.filter(p => {
        const categorySlug = p.category?.slug?.toLowerCase() || '';
        return categorySlug.includes(activeEdition.toLowerCase());
      });

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
      {filteredProducts.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
