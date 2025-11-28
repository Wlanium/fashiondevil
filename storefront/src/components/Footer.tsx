'use client';

import Link from 'next/link';
import { useQuery } from '@apollo/client/react';
import { gql } from '@apollo/client';
import { type Edition } from '@/lib/editions';

const GET_FOOTER_MENU = gql`
  query GetFooterMenu {
    menu(slug: "footer", channel: "default-channel") {
      id
      name
      items {
        id
        name
        url
        page {
          id
          slug
        }
      }
    }
  }
`;

interface FooterProps {
  theme: Edition;
}

interface MenuItem {
  id: string;
  name: string;
  url: string | null;
  page: { id: string; slug: string } | null;
}

export function Footer({ theme }: FooterProps) {
  const { data } = useQuery(GET_FOOTER_MENU);
  const menuItems: MenuItem[] = data?.menu?.items || [];

  return (
    <footer
      className="relative z-10 py-12 px-8 border-t"
      style={{ borderColor: `rgba(${theme.accentRgb}, 0.1)` }}
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo-footer.png"
                alt="FashionDevil - Höllisch Gut"
                className="h-12 w-auto"
              />
            </Link>
            <span className="text-xs" style={{ color: theme.muted }}>
              © 2025
            </span>
          </div>
          <div
            className="flex gap-8 text-xs tracking-[0.15em] uppercase font-light"
            style={{ color: theme.muted }}
          >
            {menuItems.length > 0 ? (
              menuItems.map((item) => (
                <Link
                  key={item.id}
                  href={item.page ? `/seite/${item.page.slug}` : (item.url || '#')}
                  className="hover:opacity-100 opacity-60 transition-opacity"
                >
                  {item.name}
                </Link>
              ))
            ) : (
              <>
                <Link href="/seite/impressum" className="hover:opacity-100 opacity-60 transition-opacity">
                  Impressum
                </Link>
                <Link href="/seite/datenschutz" className="hover:opacity-100 opacity-60 transition-opacity">
                  Datenschutz
                </Link>
                <Link href="/seite/agb" className="hover:opacity-100 opacity-60 transition-opacity">
                  AGB
                </Link>
              </>
            )}
          </div>
        </div>
        <div className="text-center mt-8 text-xs font-light" style={{ color: theme.muted, opacity: 0.5 }}>
          KI-Generated Merch. Human-Printed in Kassel. Höllisch Gut.
        </div>
      </div>
    </footer>
  );
}
