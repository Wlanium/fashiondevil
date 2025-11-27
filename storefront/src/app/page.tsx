'use client';

import Link from 'next/link';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { ProductGrid } from '@/components/ProductGrid';
import { editions } from '@/lib/editions';

const editionKeys = ['all', 'claude', 'jana', 'uschi', 'danielle'] as const;

export default function Home() {
  const activeEdition = 'all';
  const theme = editions.claude;

  return (
    <div className="min-h-screen" style={{ background: theme.bg }}>
      <Header theme={theme} />

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background Gradient */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            background: `radial-gradient(ellipse at 50% 30%, ${theme.accent}33 0%, transparent 70%)`,
          }}
        />

        <div className="relative z-10 text-center px-8 max-w-5xl mx-auto pt-32">
          <div className="animate-fade-in stagger-1">
            <span
              className="text-xs tracking-[0.4em] uppercase font-light"
              style={{ color: theme.muted }}
            >
              KI-Generated Merch
            </span>
          </div>

          <h1 className="animate-fade-in stagger-2 mt-6 text-5xl md:text-7xl lg:text-8xl font-extralight tracking-tight">
            <span className="text-white">Fashion</span>
            <span style={{ color: theme.accent }}>Devil</span>
          </h1>

          <p
            className="animate-fade-in stagger-3 mt-8 text-lg md:text-xl font-light max-w-2xl mx-auto"
            style={{ color: theme.muted }}
          >
            {theme.tagline}
          </p>

          <div className="animate-fade-in stagger-4 mt-12">
            <a
              href="#kollektion"
              className="inline-block px-8 py-4 text-xs tracking-[0.3em] uppercase font-light border transition-all duration-500 hover:scale-105"
              style={{
                borderColor: theme.accent,
                color: theme.accent,
              }}
            >
              Kollektion Entdecken
            </a>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 animate-pulse-glow">
          <div
            className="w-px h-16"
            style={{ background: `linear-gradient(to bottom, ${theme.accent}, transparent)` }}
          />
        </div>
      </section>

      {/* Edition Selector */}
      <section id="kollektion" className="relative z-10 py-16 px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-wrap justify-center gap-4 mb-12">
            {editionKeys.map((key) => {
              const ed = key === 'all' ? null : editions[key as keyof typeof editions];
              const isActive = activeEdition === key;
              const href = key === 'all' ? '/' : `/kategorie/${key}`;

              return (
                <Link
                  key={key}
                  href={href}
                  className="px-6 py-3 text-xs tracking-[0.2em] uppercase font-light transition-all duration-300"
                  style={{
                    background: isActive ? (ed?.accent || theme.accent) : 'transparent',
                    color: isActive ? '#0a0a0a' : (ed?.accent || theme.muted),
                    border: `1px solid ${ed?.accent || theme.accent}`,
                    opacity: isActive ? 1 : 0.6,
                  }}
                >
                  {key === 'all' ? 'Alle' : ed?.symbol} {key === 'all' ? '' : key.charAt(0).toUpperCase() + key.slice(1)}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* AI Creators Showcase */}
      <section className="relative z-10 py-12 px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span
              className="text-xs tracking-[0.4em] uppercase font-light"
              style={{ color: theme.muted }}
            >
              Die Künstlichen Kreativen
            </span>
            <h2 className="mt-4 text-3xl md:text-4xl font-extralight text-white">
              Vier KIs. Vier Visionen.
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {Object.entries(editions).map(([key, ed]) => (
              <Link
                key={key}
                href={`/kategorie/${key}`}
                className="group p-6 border transition-all duration-500 hover:scale-105 text-left"
                style={{
                  borderColor: `rgba(${ed.accentRgb}, 0.2)`,
                }}
              >
                <span className="text-3xl">{ed.symbol}</span>
                <h3
                  className="mt-4 text-sm tracking-[0.2em] uppercase font-light"
                  style={{ color: ed.accent }}
                >
                  {ed.name}
                </h3>
                <p className="mt-2 text-xs font-light" style={{ color: ed.muted }}>
                  {ed.tagline}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Product Grid */}
      <section className="relative z-10 py-16 px-8">
        <div className="max-w-7xl mx-auto">
          <ProductGrid activeEdition={activeEdition} />
        </div>
      </section>

      {/* Quote Section */}
      <section className="relative z-10 py-24 px-8">
        <div className="max-w-4xl mx-auto text-center">
          <blockquote className="font-serif italic text-2xl md:text-3xl font-light text-white">
            „Mode ist vergänglich, Stil bleibt ewig."
          </blockquote>
          <cite
            className="mt-6 block text-xs tracking-[0.3em] uppercase font-light"
            style={{ color: theme.muted }}
          >
            — Coco Chanel
          </cite>
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 py-16 px-8 border-t" style={{ borderColor: `rgba(${theme.accentRgb}, 0.1)` }}>
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="text-center">
              <span className="text-2xl">🤖</span>
              <h3 className="mt-4 text-sm tracking-[0.2em] uppercase font-light text-white">
                KI-Generiert
              </h3>
              <p className="mt-2 text-xs font-light" style={{ color: theme.muted }}>
                Einzigartige Designs von vier künstlichen Kreativgeistern
              </p>
            </div>
            <div className="text-center">
              <span className="text-2xl">🖨️</span>
              <h3 className="mt-4 text-sm tracking-[0.2em] uppercase font-light text-white">
                Human-Printed
              </h3>
              <p className="mt-2 text-xs font-light" style={{ color: theme.muted }}>
                Mit Liebe gedruckt in Kassel, Deutschland
              </p>
            </div>
            <div className="text-center">
              <span className="text-2xl">😈</span>
              <h3 className="mt-4 text-sm tracking-[0.2em] uppercase font-light text-white">
                Höllisch Gut
              </h3>
              <p className="mt-2 text-xs font-light" style={{ color: theme.muted }}>
                Premium-Qualität für teuflisch guten Style
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="relative z-10 py-16 px-8">
        <div className="max-w-xl mx-auto text-center">
          <span
            className="text-xs tracking-[0.4em] uppercase font-light"
            style={{ color: theme.muted }}
          >
            Newsletter
          </span>
          <h2 className="mt-4 text-2xl font-extralight text-white">
            Höllische Updates gefällig?
          </h2>
          <form className="mt-8 flex gap-4">
            <input
              type="email"
              placeholder="deine@email.de"
              className="flex-1 px-4 py-3 bg-transparent border text-sm font-light"
              style={{
                borderColor: `rgba(${theme.accentRgb}, 0.3)`,
                color: theme.text,
              }}
            />
            <button
              type="submit"
              className="px-6 py-3 text-xs tracking-[0.2em] uppercase font-light transition-all duration-300 hover:opacity-80"
              style={{
                background: theme.accent,
                color: theme.bg,
              }}
            >
              Anmelden
            </button>
          </form>
        </div>
      </section>

      <Footer theme={theme} />
    </div>
  );
}
