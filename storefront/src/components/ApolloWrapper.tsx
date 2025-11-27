'use client';

import { ApolloClient, InMemoryCache, HttpLink } from '@apollo/client/core';
import { ApolloProvider } from '@apollo/client/react';
import { CartProvider } from '@/context/CartContext';
import { CartOverlay } from './CartOverlay';

// Browser verwendet öffentliche URL, Server verwendet interne Docker-URL
const getApiUrl = () => {
  // Im Browser: immer öffentliche URL
  if (typeof window !== 'undefined') {
    return process.env.NEXT_PUBLIC_SALEOR_API_URL || 'https://shop.fashiondevil.de/graphql/';
  }
  // Auf Server (SSR): interne Docker-URL falls verfügbar
  return process.env.SALEOR_API_URL || process.env.NEXT_PUBLIC_SALEOR_API_URL || 'https://shop.fashiondevil.de/graphql/';
};

const httpLink = new HttpLink({
  uri: getApiUrl(),
  credentials: 'include',
});

const apolloClient = new ApolloClient({
  link: httpLink,
  cache: new InMemoryCache(),
  defaultOptions: {
    watchQuery: {
      fetchPolicy: 'cache-and-network',
    },
  },
});

export function ApolloWrapper({ children }: { children: React.ReactNode }) {
  return (
    <ApolloProvider client={apolloClient}>
      <CartProvider>
        {children}
        <CartOverlay />
      </CartProvider>
    </ApolloProvider>
  );
}
