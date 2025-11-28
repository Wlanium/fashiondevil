import type { Metadata } from 'next';
import { Outfit, Playfair_Display } from 'next/font/google';
import './globals.css';
import { ApolloWrapper } from '@/components/ApolloWrapper';
import { ErrorBoundary } from '@/components/ErrorBoundary';

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  weight: ['200', '300', '400', '500'],
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  style: ['normal', 'italic'],
  weight: ['400', '500'],
});

export const metadata: Metadata = {
  title: 'FashionDevil - Höllisch Gut',
  description: 'KI-Generated Merch. Human-Printed in Kassel. Höllisch Gut.',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon-16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    title: 'FashionDevil - Höllisch Gut',
    description: 'KI-Generated Merch. Human-Printed in Kassel.',
    images: ['/logo.png'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de">
      <body className={`${outfit.variable} ${playfair.variable} font-sans antialiased bg-[#0a0a0a] text-white`}>
        <ErrorBoundary>
          <ApolloWrapper>{children}</ApolloWrapper>
        </ErrorBoundary>
      </body>
    </html>
  );
}
