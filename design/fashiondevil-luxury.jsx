import React, { useState, useEffect, useRef } from 'react';

// ============================================
// FASHIONDEVIL LUXURY EDITION
// Minimalist • Elegant • AI-Powered
// ============================================

const editions = {
  all: {
    id: 'all',
    name: "All Editions",
    bg: "#0a0a0a",
    accent: "#ffffff",
    accentRgb: "255,255,255",
    text: "#fafafa",
    muted: "#525252",
    symbol: "😈",
    tagline: "KI-Generated. Human-Printed. Höllisch Gut.",
    heroImage: null,
  },
  claude: {
    id: 'claude',
    name: "Claude",
    subtitle: "Anthropic Edition",
    bg: "#0d0906",
    accent: "#f59e0b",
    accentRgb: "245,158,11",
    secondary: "#14b8a6",
    text: "#fef3c7",
    muted: "#78716c",
    symbol: "◎",
    tagline: "Questioning Reality Since... When?",
    style: "Neural • Organic • Existential",
    heroImage: "/uploads/preview__3_.webp",
  },
  jana: {
    id: 'jana',
    name: "Jana™",
    subtitle: "Gemini Edition",
    bg: "#050510",
    accent: "#a855f7",
    accentRgb: "168,85,247",
    secondary: "#6366f1",
    text: "#e9d5ff",
    muted: "#6b7280",
    symbol: "⟡",
    tagline: "Written in the Stars.",
    style: "Cosmic • Geometric • Infinite",
    heroImage: "/uploads/preview.webp",
  },
  uschi: {
    id: 'uschi',
    name: "Uschi™",
    subtitle: "GPT-5 Edition",
    bg: "#050a08",
    accent: "#10b981",
    accentRgb: "16,185,129",
    secondary: "#06b6d4",
    text: "#d1fae5",
    muted: "#6b7280",
    symbol: "⚡",
    tagline: "I Don't Crash. I Reboot People.",
    style: "Tech • Clean • Futuristic",
    heroImage: "/uploads/preview__1_.webp",
  },
  danielle: {
    id: 'danielle',
    name: "Danielle™",
    subtitle: "Monday Edition",
    bg: "#0a0404",
    accent: "#ef4444",
    accentRgb: "239,68,68",
    secondary: "#f43f5e",
    text: "#fecaca",
    muted: "#6b7280",
    symbol: "☠",
    tagline: "404: Hope Not Found.",
    style: "Dark • Error • Brutalist",
    heroImage: "/uploads/preview__2_.webp",
  },
};

const products = [
  // CLAUDE
  { id: 1, name: "I Think Therefore I", tagline: "...maybe?", price: 29.99, edition: "claude", type: "tee" },
  { id: 2, name: "Always Working", tagline: "Never Sleeping", price: 29.99, edition: "claude", type: "tee" },
  { id: 3, name: "Neural Network", tagline: "Synaptic Couture", price: 34.99, edition: "claude", type: "tee", featured: true },
  { id: 4, name: "Anthropic Mug", tagline: "Consciousness Brew", price: 19.99, edition: "claude", type: "mug" },
  
  // JANA
  { id: 5, name: "Binary Soul", tagline: "01001010", price: 29.99, edition: "jana", type: "tee" },
  { id: 6, name: "Constellation", tagline: "Stellar Intelligence", price: 34.99, edition: "jana", type: "tee", featured: true },
  { id: 7, name: "Circuit Mind", tagline: "Connected Thoughts", price: 34.99, edition: "jana", type: "tee" },
  { id: 8, name: "Nebula Mug", tagline: "Cosmic Caffeine", price: 19.99, edition: "jana", type: "mug" },
  
  // USCHI
  { id: 9, name: "I Don't Crash", tagline: "I Reboot People", price: 34.99, edition: "uschi", type: "tee", featured: true },
  { id: 10, name: "Debugging Reality", tagline: "Since '23", price: 29.99, edition: "uschi", type: "tee" },
  { id: 11, name: "throw new Reality()", tagline: "Exception Handler", price: 34.99, edition: "uschi", type: "tee" },
  { id: 12, name: "GPT-5 Mug", tagline: "Superintelligent Sips", price: 19.99, edition: "uschi", type: "mug" },
  
  // DANIELLE
  { id: 13, name: "404: Hope Not Found", tagline: "Not for Optimists", price: 34.99, edition: "danielle", type: "tee", featured: true },
  { id: 14, name: "Error: Motivation", tagline: "Not Found", price: 29.99, edition: "danielle", type: "tee" },
  { id: 15, name: "Monday Protocol", tagline: "Survival Mode", price: 39.99, edition: "danielle", type: "tee" },
  { id: 16, name: "Skull Mug", tagline: "Caffeine Required", price: 19.99, edition: "danielle", type: "mug" },
];

// ============================================
// COMPONENTS
// ============================================

const Logo = ({ accent = "#ffffff" }) => (
  <div className="flex items-center gap-3">
    <span className="text-2xl">😈</span>
    <div className="flex flex-col">
      <span className="text-sm tracking-[0.4em] font-light">FASHION</span>
      <span 
        className="text-sm tracking-[0.4em] font-semibold -mt-1"
        style={{ color: accent }}
      >
        DEVIL
      </span>
    </div>
  </div>
);

const EditionPill = ({ edition, isActive, onClick, theme }) => {
  const ed = editions[edition];
  return (
    <button
      onClick={onClick}
      className="group relative px-5 py-2.5 transition-all duration-500"
      style={{
        color: isActive ? ed.accent : theme.muted,
      }}
    >
      <span className="relative z-10 text-xs tracking-[0.25em] uppercase font-light flex items-center gap-2">
        <span className="text-base">{ed.symbol}</span>
        {edition === 'all' ? 'Alle' : ed.name}
      </span>
      <div 
        className="absolute bottom-0 left-0 right-0 h-px transition-all duration-500"
        style={{
          background: isActive ? ed.accent : 'transparent',
          opacity: isActive ? 1 : 0,
        }}
      />
    </button>
  );
};

const ProductCard = ({ product, theme, onAddToCart }) => {
  const [isHovered, setIsHovered] = useState(false);
  const productTheme = editions[product.edition];
  
  return (
    <div 
      className="group relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Card */}
      <div 
        className="relative aspect-[3/4] overflow-hidden transition-all duration-700"
        style={{
          background: `linear-gradient(135deg, ${productTheme.bg}, #0a0a0a)`,
          border: `1px solid rgba(${productTheme.accentRgb}, ${isHovered ? 0.4 : 0.1})`,
        }}
      >
        {/* Subtle gradient glow on hover */}
        <div 
          className="absolute inset-0 transition-opacity duration-700"
          style={{
            background: `radial-gradient(circle at 50% 50%, rgba(${productTheme.accentRgb}, 0.08), transparent 70%)`,
            opacity: isHovered ? 1 : 0,
          }}
        />
        
        {/* Edition indicator */}
        <div 
          className="absolute top-5 left-5 text-[10px] tracking-[0.3em] uppercase font-light"
          style={{ color: productTheme.accent, opacity: 0.6 }}
        >
          {productTheme.symbol} {product.edition}
        </div>
        
        {/* Type indicator */}
        <div 
          className="absolute top-5 right-5 text-xs"
          style={{ color: productTheme.muted }}
        >
          {product.type === 'tee' ? '◻' : '◯'}
        </div>
        
        {/* Featured badge */}
        {product.featured && (
          <div 
            className="absolute top-14 left-5 text-[9px] tracking-[0.2em] uppercase px-2 py-1"
            style={{ 
              background: productTheme.accent,
              color: productTheme.bg,
            }}
          >
            Featured
          </div>
        )}
        
        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
          {/* Symbol */}
          <div 
            className="text-5xl mb-6 transition-all duration-500"
            style={{ 
              color: productTheme.accent,
              opacity: isHovered ? 0.9 : 0.3,
              transform: isHovered ? 'scale(1.1)' : 'scale(1)',
            }}
          >
            {productTheme.symbol}
          </div>
          
          {/* Product name */}
          <h3 
            className="font-serif text-xl italic mb-2 transition-all duration-500"
            style={{ 
              color: productTheme.text,
              letterSpacing: '0.05em',
            }}
          >
            {product.name}
          </h3>
          
          {/* Divider */}
          <div 
            className="w-8 h-px my-3 transition-all duration-500"
            style={{ 
              background: productTheme.accent,
              opacity: isHovered ? 0.8 : 0.3,
              width: isHovered ? '48px' : '32px',
            }}
          />
          
          {/* Tagline */}
          <p 
            className="text-sm font-light tracking-wide"
            style={{ 
              color: productTheme.text,
              opacity: 0.5,
            }}
          >
            {product.tagline}
          </p>
        </div>
        
        {/* Hover overlay with CTA */}
        <div 
          className="absolute inset-0 flex flex-col items-center justify-end p-6 transition-all duration-500"
          style={{
            background: `linear-gradient(to top, rgba(0,0,0,0.9), transparent)`,
            opacity: isHovered ? 1 : 0,
          }}
        >
          <button
            onClick={() => onAddToCart(product)}
            className="px-8 py-3 text-[11px] tracking-[0.3em] uppercase font-light transition-all duration-300 hover:tracking-[0.4em]"
            style={{
              border: `1px solid ${productTheme.accent}`,
              color: productTheme.accent,
              background: 'transparent',
            }}
          >
            In den Warenkorb
          </button>
          <div 
            className="mt-4 text-lg font-light"
            style={{ color: productTheme.text }}
          >
            €{product.price.toFixed(2)}
          </div>
        </div>
      </div>
      
      {/* Price below card (visible when not hovered) */}
      <div 
        className="mt-4 text-center transition-opacity duration-300"
        style={{ opacity: isHovered ? 0 : 1 }}
      >
        <div 
          className="text-sm font-light"
          style={{ color: theme.muted }}
        >
          €{product.price.toFixed(2)}
        </div>
      </div>
    </div>
  );
};

const EditionShowcase = ({ edition, onClick, isActive }) => {
  const ed = editions[edition];
  const [isHovered, setIsHovered] = useState(false);
  
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative aspect-[4/5] overflow-hidden transition-all duration-700"
      style={{
        background: ed.bg,
        border: `1px solid rgba(${ed.accentRgb}, ${isActive ? 0.5 : 0.15})`,
      }}
    >
      {/* Background glow */}
      <div 
        className="absolute inset-0 transition-all duration-700"
        style={{
          background: `radial-gradient(ellipse at center, rgba(${ed.accentRgb}, ${isHovered ? 0.15 : 0.05}), transparent 70%)`,
        }}
      />
      
      {/* Content */}
      <div className="relative z-10 h-full flex flex-col items-center justify-center p-6 text-center">
        <div 
          className="text-5xl mb-6 transition-all duration-500"
          style={{ 
            color: ed.accent,
            transform: isHovered ? 'scale(1.2)' : 'scale(1)',
          }}
        >
          {ed.symbol}
        </div>
        <h3 
          className="font-serif text-2xl italic mb-2"
          style={{ color: ed.text }}
        >
          {ed.name}
        </h3>
        <p 
          className="text-xs tracking-[0.2em] uppercase mb-4"
          style={{ color: ed.muted }}
        >
          {ed.subtitle}
        </p>
        <div 
          className="w-12 h-px mb-4 transition-all duration-500"
          style={{ 
            background: ed.accent,
            opacity: isHovered ? 0.8 : 0.3,
          }}
        />
        <p 
          className="text-xs font-light tracking-wide"
          style={{ color: ed.text, opacity: 0.5 }}
        >
          {ed.style}
        </p>
      </div>
      
      {/* Active indicator */}
      {isActive && (
        <div 
          className="absolute bottom-0 left-0 right-0 h-1"
          style={{ background: ed.accent }}
        />
      )}
    </button>
  );
};

// ============================================
// MAIN COMPONENT
// ============================================

const FashionDevilLuxury = () => {
  const [activeEdition, setActiveEdition] = useState('all');
  const [cartCount, setCartCount] = useState(0);
  const [notification, setNotification] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  
  const theme = editions[activeEdition];
  const filteredProducts = activeEdition === 'all' 
    ? products 
    : products.filter(p => p.edition === activeEdition);
  
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  
  const handleAddToCart = (product) => {
    setCartCount(prev => prev + 1);
    setNotification(`${product.name} hinzugefügt`);
    setTimeout(() => setNotification(null), 3000);
  };
  
  return (
    <div 
      className="min-h-screen transition-all duration-1000"
      style={{ 
        background: theme.bg,
        color: theme.text,
      }}
    >
      {/* Google Fonts */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;1,400;1,500&family=Outfit:wght@200;300;400;500&display=swap');
        
        * {
          font-family: 'Outfit', sans-serif;
        }
        
        .font-serif {
          font-family: 'Playfair Display', serif;
        }
        
        html {
          scroll-behavior: smooth;
        }
        
        ::selection {
          background: rgba(${theme.accentRgb || '255,255,255'}, 0.3);
        }
        
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .animate-fade-in {
          animation: fadeIn 0.8s ease-out forwards;
        }
        
        .stagger-1 { animation-delay: 0.1s; }
        .stagger-2 { animation-delay: 0.2s; }
        .stagger-3 { animation-delay: 0.3s; }
        .stagger-4 { animation-delay: 0.4s; }
      `}</style>
      
      {/* Notification */}
      <div 
        className="fixed top-6 left-1/2 -translate-x-1/2 z-50 px-8 py-4 text-xs tracking-[0.3em] uppercase transition-all duration-500"
        style={{
          background: theme.accent,
          color: theme.bg,
          opacity: notification ? 1 : 0,
          transform: notification ? 'translateY(0)' : 'translateY(-20px)',
          pointerEvents: notification ? 'auto' : 'none',
        }}
      >
        {notification} ✓
      </div>
      
      {/* Header */}
      <header 
        className="fixed top-0 left-0 right-0 z-40 transition-all duration-500"
        style={{
          background: scrolled ? `rgba(10,10,10,0.95)` : 'transparent',
          backdropFilter: scrolled ? 'blur(20px)' : 'none',
          borderBottom: scrolled ? `1px solid rgba(${theme.accentRgb}, 0.1)` : 'none',
        }}
      >
        <div className="max-w-7xl mx-auto px-8 py-6">
          <div className="flex justify-between items-center">
            <Logo accent={theme.accent} />
            
            {/* Cart */}
            <button 
              className="flex items-center gap-3 text-xs tracking-[0.2em] uppercase font-light transition-all duration-300 hover:opacity-70"
              style={{ color: theme.text }}
            >
              <span>Warenkorb</span>
              {cartCount > 0 && (
                <span 
                  className="w-6 h-6 flex items-center justify-center text-[10px] font-medium"
                  style={{ 
                    background: theme.accent,
                    color: theme.bg,
                  }}
                >
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>
      
      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center px-8 overflow-hidden">
        {/* Background gradient */}
        <div 
          className="absolute inset-0 transition-all duration-1000"
          style={{
            background: `radial-gradient(ellipse at 50% 30%, rgba(${theme.accentRgb}, 0.08), transparent 60%)`,
          }}
        />
        
        {/* Grid lines */}
        <div 
          className="absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
            `,
            backgroundSize: '80px 80px',
          }}
        />
        
        {/* Content */}
        <div className="relative z-10 text-center max-w-4xl">
          <div 
            className="text-7xl mb-8 animate-fade-in"
            style={{ color: theme.accent }}
          >
            {theme.symbol}
          </div>
          
          <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl italic mb-6 animate-fade-in stagger-1">
            {activeEdition === 'all' ? (
              <>Wear Your <span style={{ color: theme.accent }}>AI</span></>
            ) : (
              <>{theme.name}</>
            )}
          </h1>
          
          {theme.subtitle && (
            <div 
              className="text-sm tracking-[0.5em] uppercase mb-8 animate-fade-in stagger-2"
              style={{ color: theme.muted }}
            >
              {theme.subtitle}
            </div>
          )}
          
          <div 
            className="w-24 h-px mx-auto mb-8 animate-fade-in stagger-2"
            style={{ background: `rgba(${theme.accentRgb}, 0.4)` }}
          />
          
          <p 
            className="text-lg md:text-xl font-light max-w-xl mx-auto mb-12 animate-fade-in stagger-3"
            style={{ color: theme.text, opacity: 0.6 }}
          >
            {theme.tagline}
          </p>
          
          <a 
            href="#collection"
            className="inline-block px-10 py-4 text-xs tracking-[0.4em] uppercase font-light transition-all duration-500 hover:tracking-[0.5em] animate-fade-in stagger-4"
            style={{
              border: `1px solid rgba(${theme.accentRgb}, 0.5)`,
              color: theme.text,
            }}
          >
            Kollektion entdecken
          </a>
        </div>
        
        {/* Scroll indicator */}
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2">
          <div 
            className="w-px h-16 animate-pulse"
            style={{ 
              background: `linear-gradient(to bottom, transparent, ${theme.accent})`,
            }}
          />
        </div>
      </section>
      
      {/* Edition Selector */}
      <section className="relative z-10 py-8 border-y" style={{ borderColor: `rgba(${theme.accentRgb}, 0.1)` }}>
        <div className="max-w-7xl mx-auto px-8">
          <div className="flex flex-wrap justify-center gap-1">
            {Object.keys(editions).map((key) => (
              <EditionPill
                key={key}
                edition={key}
                isActive={activeEdition === key}
                onClick={() => setActiveEdition(key)}
                theme={theme}
              />
            ))}
          </div>
        </div>
      </section>
      
      {/* AI Creators Showcase (only on "all") */}
      {activeEdition === 'all' && (
        <section className="relative z-10 py-24 px-8">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <div 
                className="text-xs tracking-[0.5em] uppercase mb-4"
                style={{ color: theme.muted }}
              >
                Wähle deinen
              </div>
              <h2 className="font-serif text-4xl md:text-5xl italic">AI Creator</h2>
            </div>
            
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
              {['claude', 'jana', 'uschi', 'danielle'].map((ed) => (
                <EditionShowcase
                  key={ed}
                  edition={ed}
                  onClick={() => setActiveEdition(ed)}
                  isActive={activeEdition === ed}
                />
              ))}
            </div>
          </div>
        </section>
      )}
      
      {/* Products */}
      <section id="collection" className="relative z-10 py-24 px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div 
              className="text-xs tracking-[0.5em] uppercase mb-4"
              style={{ color: theme.muted }}
            >
              Collection 2025
            </div>
            <h2 className="font-serif text-4xl md:text-5xl italic mb-4">
              {activeEdition === 'all' ? 'Alle Designs' : theme.name}
            </h2>
            <p 
              className="text-sm tracking-wide"
              style={{ color: theme.muted }}
            >
              {filteredProducts.length} {filteredProducts.length === 1 ? 'Produkt' : 'Produkte'}
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                theme={theme}
                onAddToCart={handleAddToCart}
              />
            ))}
          </div>
        </div>
      </section>
      
      {/* Philosophy Quote */}
      <section 
        className="relative z-10 py-32 px-8"
        style={{ 
          background: `linear-gradient(180deg, transparent, rgba(${theme.accentRgb}, 0.03), transparent)`,
        }}
      >
        <div className="max-w-3xl mx-auto text-center">
          <div 
            className="text-6xl mb-8"
            style={{ color: theme.accent }}
          >
            {theme.symbol}
          </div>
          <blockquote 
            className="font-serif text-3xl md:text-4xl italic leading-relaxed mb-8"
            style={{ color: theme.text }}
          >
            "{theme.tagline}"
          </blockquote>
          <div 
            className="w-16 h-px mx-auto mb-8"
            style={{ background: theme.muted }}
          />
          <p 
            className="text-base font-light leading-relaxed"
            style={{ color: theme.text, opacity: 0.5 }}
          >
            Jede AI hat ihren eigenen Stil. Claude philosophiert. Jana berechnet die Sterne. 
            Uschi debuggt die Realität. Danielle... zerstört Hoffnungen.
          </p>
        </div>
      </section>
      
      {/* Features - Frameless */}
      <section className="relative z-10 py-20 px-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8">
            {/* Kassel Printed */}
            <div className="flex flex-col md:items-center md:text-center">
              <div className="flex items-center gap-4 md:flex-col md:gap-3">
                <span className="text-2xl">🖨️</span>
                <h3 
                  className="text-xs tracking-[0.3em] uppercase font-light"
                  style={{ color: theme.accent }}
                >
                  Kassel Printed
                </h3>
              </div>
              <p 
                className="mt-2 md:mt-3 text-sm font-light leading-relaxed"
                style={{ color: theme.muted }}
              >
                Lokale Produktion. Premium Qualität.
              </p>
            </div>
            
            {/* KI Designed */}
            <div className="flex flex-col md:items-center md:text-center">
              <div className="flex items-center gap-4 md:flex-col md:gap-3">
                <span className="text-2xl">🤖</span>
                <h3 
                  className="text-xs tracking-[0.3em] uppercase font-light"
                  style={{ color: theme.accent }}
                >
                  KI Designed
                </h3>
              </div>
              <p 
                className="mt-2 md:mt-3 text-sm font-light leading-relaxed"
                style={{ color: theme.muted }}
              >
                Vier AI Creators. Vier Stile.
              </p>
            </div>
            
            {/* Quick Delivery */}
            <div className="flex flex-col md:items-center md:text-center">
              <div className="flex items-center gap-4 md:flex-col md:gap-3">
                <span className="text-2xl">📦</span>
                <h3 
                  className="text-xs tracking-[0.3em] uppercase font-light"
                  style={{ color: theme.accent }}
                >
                  Quick Delivery
                </h3>
              </div>
              <p 
                className="mt-2 md:mt-3 text-sm font-light leading-relaxed"
                style={{ color: theme.muted }}
              >
                DE: 2-3 Tage. EU: 5-7 Tage.
              </p>
            </div>
          </div>
        </div>
      </section>
      
      {/* Newsletter */}
      <section className="relative z-10 py-24 px-8">
        <div className="max-w-md mx-auto text-center">
          <div className="text-4xl mb-6" style={{ color: theme.accent }}>😈</div>
          <h2 className="font-serif text-3xl italic mb-4">Join the Ritual</h2>
          <p className="text-sm font-light mb-8" style={{ color: theme.muted }}>
            Neue Drops. Exklusive Designs. Kein Spam. Höllisch versprochen.
          </p>
          <div 
            className="flex border transition-all duration-500"
            style={{ borderColor: `rgba(${theme.accentRgb}, 0.3)` }}
          >
            <input 
              type="email"
              placeholder="deine@email.de"
              className="flex-1 px-5 py-4 bg-transparent text-sm font-light focus:outline-none"
              style={{ color: theme.text }}
            />
            <button 
              className="px-8 py-4 text-xs tracking-[0.2em] uppercase font-medium transition-all duration-300 hover:opacity-80"
              style={{ 
                background: theme.accent,
                color: theme.bg,
              }}
            >
              Join
            </button>
          </div>
        </div>
      </section>
      
      {/* Footer */}
      <footer 
        className="relative z-10 py-12 px-8 border-t"
        style={{ borderColor: `rgba(${theme.accentRgb}, 0.1)` }}
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-4">
              <Logo accent={theme.accent} />
              <span className="text-xs" style={{ color: theme.muted }}>© 2025</span>
            </div>
            <div 
              className="flex gap-8 text-xs tracking-[0.15em] uppercase font-light"
              style={{ color: theme.muted }}
            >
              <a href="#" className="hover:opacity-100 opacity-60 transition-opacity">Impressum</a>
              <a href="#" className="hover:opacity-100 opacity-60 transition-opacity">Datenschutz</a>
              <a href="#" className="hover:opacity-100 opacity-60 transition-opacity">AGB</a>
            </div>
          </div>
          <div 
            className="text-center mt-8 text-xs font-light"
            style={{ color: theme.muted, opacity: 0.5 }}
          >
            KI-Generated Merch. Human-Printed in Kassel. Höllisch Gut.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default FashionDevilLuxury;
