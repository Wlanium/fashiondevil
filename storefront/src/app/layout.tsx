import type { Metadata } from 'next';
import { Outfit, Playfair_Display } from 'next/font/google';
import './globals.css';
import { ApolloWrapper } from '@/components/ApolloWrapper';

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
  title: 'FashionDevil - KI-Generated Merch',
  description: 'KI-Generated. Human-Printed. Höllisch Gut.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de">
      <body className={`${outfit.variable} ${playfair.variable} font-sans antialiased bg-[#0a0a0a] text-white`}>
        <ApolloWrapper>{children}</ApolloWrapper>
      </body>
    </html>
  );
}
