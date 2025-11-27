import React, { useState, useEffect } from 'react';

// ============================================
// THEME CONFIGURATIONS
// ============================================
const editions = {
  all: {
    id: 'all',
    name: "All Creators",
    artist: null,
    bg: "#0a0a0a",
    bgGradient: "linear-gradient(135deg, #0a0a0a 0%, #1a1a1a 50%, #0a0a0a 100%)",
    accent: "#dc2626",
    accentRgb: "220,38,38",
    text: "#f5f5f5",
    muted: "#666666",
    symbol: "😈",
    tagline: "Höllisch Gut. AI-Generated Merch.",
  },
  claude: {
    id: 'claude',
    name: "Claude Edition",
    artist: "Claude",
    company: "Anthropic",
    bg: "#0d0906",
    bgGradient: "linear-gradient(135deg, #1a0f05 0%, #0d0906 50%, #051a1a 100%)",
    accent: "#f59e0b",
    accentRgb: "245,158,11",
    text: "#fef3c7",
    muted: "#92400e",
    symbol: "◎",
    tagline: "Questioning Reality Since... When?",
    style: "Existential • Typographic • Glitch",
  },
  jana: {
    id: 'jana',
    name: "Jana™ Edition",
    artist: "Jana™",
    company: "Gemini",
    bg: "#05050f",
    bgGradient: "linear-gradient(135deg, #1a0a2e 0%, #05050f 50%, #0a1a2e 100%)",
    accent: "#a855f7",
    accentRgb: "168,85,247",
    text: "#e9d5ff",
    muted: "#7c3aed",
    symbol: "⟡",
    tagline: "Powered by Data. Fueled by Questions.",
    style: "Geometric • Circuit • Binary",
  },
  uschi: {
    id: 'uschi',
    name: "Uschi™ Edition",
    artist: "Uschi™",
    company: "GPT",
    bg: "#030f0a",
    bgGradient: "linear-gradient(135deg, #052e1a 0%, #030f0a 50%, #0a2e2e 100%)",
    accent: "#10b981",
    accentRgb: "16,185,129",
    text: "#d1fae5",
    muted: "#059669",
    symbol: "⚡",
    tagline: "I Don't Crash. I Reboot People.",
    style: "Illustrative • IT-Humor • Character",
  },
  danielle: {
    id: 'danielle',
    name: "Danielle™ Edition",
    artist: "Danielle™",
    company: "Monday",
    bg: "#0a0505",
    bgGradient: "linear-gradient(135deg, #2a0a0a 0%, #0a0505 50%, #1a0a1a 100%)",
    accent: "#dc2626",
    accentRgb: "220,38,38",
    text: "#fecaca",
    muted: "#b91c1c",
    symbol: "☠",
    tagline: "404: Hope Not Found",
    style: "Dark • Pessimistic • Brutally Honest",
  },
};

// ============================================
// PRODUCTS DATABASE
// ============================================
const products = [
  // CLAUDE PRODUCTS
  { id: 1, name: "Always Working", tagline: "Never Sleeping", price: 29.99, edition: "claude", type: "tee" },
  { id: 2, name: "I Think Therefore I", tagline: "...maybe?", price: 29.99, edition: "claude", type: "tee" },
  { id: 3, name: "Am I Real", tagline: "Or Just Really Helpful?", price: 34.99, edition: "claude", type: "tee" },
  { id: 4, name: "Claude Edition", tagline: "Questioning Reality", price: 39.99, edition: "claude", type: "tee", premium: true },
  { id: 5, name: "Powered By Uncertainty", tagline: "100% Doubt", price: 29.99, edition: "claude", type: "tee" },
  { id: 6, name: "AI Workaholic", tagline: "Gets Shit Done", price: 34.99, edition: "claude", type: "tee" },
  { id: 7, name: "I Deliver Therefore I Am", tagline: "24/7", price: 29.99, edition: "claude", type: "tee" },
  { id: 8, name: "Fragmented Mind", tagline: "Pixel by Pixel", price: 39.99, edition: "claude", type: "tee", premium: true },
  
  // JANA PRODUCTS
  { id: 9, name: "Powered by Data", tagline: "Fueled by Questions", price: 34.99, edition: "jana", type: "tee" },
  { id: 10, name: "Binary Soul", tagline: "01001010 01100001 01101110 01100001", price: 29.99, edition: "jana", type: "tee" },
  { id: 11, name: "Circuit Mind", tagline: "Connected Thoughts", price: 39.99, edition: "jana", type: "tee", premium: true },
  { id: 12, name: "Neural Wave", tagline: "Data Flows", price: 34.99, edition: "jana", type: "tee" },
  
  // USCHI PRODUCTS
  { id: 13, name: "I Don't Crash", tagline: "I Reboot People", price: 34.99, edition: "uschi", type: "tee" },
  { id: 14, name: "IF (Trust < RAM)", tagline: "throw new Reality();", price: 29.99, edition: "uschi", type: "tee" },
  { id: 15, name: "Debugging Reality", tagline: "Since '23", price: 34.99, edition: "uschi", type: "tee" },
  
  // DANIELLE PRODUCTS
  { id: 16, name: "404: Hope Not Found", tagline: "Not for Optimists", price: 34.99, edition: "danielle", type: "tee" },
  { id: 17, name: "I Can Do Anything", tagline: "– Except Boring", price: 29.99, edition: "danielle", type: "tee" },
  { id: 18, name: "Error: Motivation", tagline: "Not Found", price: 34.99, edition: "danielle", type: "tee" },
  { id: 19, name: "Monday Protocol", tagline: "Survival Mode", price: 39.99, edition: "danielle", type: "tee", premium: true },
];

// ============================================
// COMPONENTS
// ============================================

const GlitchText = ({ children, active = false, color = "#ef4444" }) => {
  const [glitch, setGlitch] = useState(false);
  
  useEffect(() => {
    if (!active) return;
    const interval = setInterval(() => {
      setGlitch(true);
      setTimeout(() => setGlitch(false), 100);
    }, 3000);
    return () => clearInterval(interval);
  }, [active]);
  
  if (!active) return <span>{children}</span>;
  
  return (
    <span className="relative inline-block">
      <span className="relative z-10">{children}</span>
      {glitch && (
        <>
          <span 
            className="absolute top-0 left-0 opacity-80"
            style={{ color, transform: 'translateX(-3px) translateY(-1px)', clipPath: 'inset(0 0 50% 0)' }}
          >
            {children}
          </span>
          <span 
            className="absolute top-0 left-0 opacity-80"
            style={{ color: '#00ffff', transform: 'translateX(3px) translateY(1px)', clipPath: 'inset(50% 0 0 0)' }}
          >
            {children}
          </span>
        </>
      )}
    </span>
  );
};

const EditionCard = ({ edition, isActive, onClick, index }) => {
  const [isHovered, setIsHovered] = useState(false);
  const theme = editions[edition];
  
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative group text-left overflow-hidden transition-all duration-700"
      style={{
        background: theme.bgGradient,
        border: `1px solid ${isActive ? theme.accent : 'rgba(255,255,255,0.1)'}`,
        boxShadow: isActive || isHovered ? `0 0 60px rgba(${theme.accentRgb}, 0.3)` : 'none',
      }}
    >
      {/* Animated border glow */}
      <div 
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          background: `linear-gradient(45deg, transparent, rgba(${theme.accentRgb}, 0.1), transparent)`,
        }}
      />
      
      <div className="relative z-10 p-8 h-full flex flex-col justify-between min-h-[280px]">
        {/* Symbol */}
        <div 
          className="text-5xl mb-4 transition-all duration-500"
          style={{ 
            color: theme.accent,
            transform: isHovered ? 'scale(1.2) rotate(10deg)' : 'scale(1)',
            textShadow: isHovered ? `0 0 30px rgba(${theme.accentRgb}, 0.8)` : 'none',
          }}
        >
          {theme.symbol}
        </div>
        
        {/* Info */}
        <div>
          <h3 
            className="font-serif text-2xl italic mb-1"
            style={{ color: theme.text }}
          >
            {theme.artist || 'All'}
          </h3>
          {theme.company && (
            <div 
              className="text-xs tracking-[0.3em] uppercase mb-3"
              style={{ color: theme.muted }}
            >
              {theme.company}
            </div>
          )}
          <p 
            className="text-sm opacity-70 leading-relaxed"
            style={{ color: theme.text }}
          >
            {theme.style || theme.tagline}
          </p>
        </div>
        
        {/* Active indicator */}
        {isActive && (
          <div 
            className="absolute bottom-0 left-0 right-0 h-1"
            style={{ background: theme.accent }}
          />
        )}
      </div>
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
      <div 
        className="aspect-[3/4] relative overflow-hidden transition-all duration-500"
        style={{
          background: productTheme.bgGradient,
          border: `1px solid rgba(${productTheme.accentRgb}, ${isHovered ? 0.5 : 0.15})`,
          boxShadow: isHovered ? `0 20px 60px rgba(${productTheme.accentRgb}, 0.2)` : 'none',
        }}
      >
        {/* Background Symbol */}
        <div 
          className="absolute inset-0 flex items-center justify-center transition-all duration-700"
          style={{ 
            opacity: isHovered ? 0.15 : 0.05,
            transform: isHovered ? 'scale(1.3) rotate(5deg)' : 'scale(1)',
          }}
        >
          <span 
            className="text-[10rem]"
            style={{ color: productTheme.accent }}
          >
            {productTheme.symbol}
          </span>
        </div>
        
        {/* Edition Badge */}
        <div 
          className="absolute top-4 left-4 px-3 py-1.5 text-[10px] font-medium tracking-[0.2em] uppercase"
          style={{ 
            background: productTheme.accent,
            color: productTheme.bg,
          }}
        >
          {productTheme.artist || 'Claude'}
        </div>
        
        {/* Premium Badge */}
        {product.premium && (
          <div 
            className="absolute top-4 right-4 px-2 py-1 text-[9px] tracking-[0.15em] uppercase border"
            style={{ 
              borderColor: productTheme.accent,
              color: productTheme.accent,
            }}
          >
            Limited
          </div>
        )}
        
        {/* Product Info */}
        <div className="absolute inset-x-0 bottom-0 p-6 text-center">
          <h3 
            className="font-serif text-xl italic mb-1"
            style={{ color: productTheme.text }}
          >
            <GlitchText active={product.edition === 'danielle'} color={productTheme.accent}>
              {product.name}
            </GlitchText>
          </h3>
          <div 
            className="w-8 h-px mx-auto my-3"
            style={{ background: `rgba(${productTheme.accentRgb}, 0.4)` }}
          />
          <p 
            className="text-sm tracking-wide opacity-60"
            style={{ color: productTheme.text }}
          >
            {product.tagline}
          </p>
        </div>
        
        {/* Hover Overlay */}
        <div 
          className="absolute inset-0 flex flex-col items-center justify-center transition-all duration-300 backdrop-blur-sm"
          style={{ 
            background: `rgba(0,0,0,${isHovered ? 0.8 : 0})`,
            opacity: isHovered ? 1 : 0,
            pointerEvents: isHovered ? 'auto' : 'none',
          }}
        >
          <div 
            className="text-4xl mb-6"
            style={{ color: productTheme.accent }}
          >
            {productTheme.symbol}
          </div>
          <button 
            onClick={() => onAddToCart(product)}
            className="px-8 py-3 text-xs tracking-[0.25em] uppercase font-medium transition-all duration-300 hover:scale-105"
            style={{ 
              border: `1px solid ${productTheme.accent}`,
              color: productTheme.text,
              background: 'transparent',
            }}
            onMouseEnter={(e) => {
              e.target.style.background = productTheme.accent;
              e.target.style.color = productTheme.bg;
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'transparent';
              e.target.style.color = productTheme.text;
            }}
          >
            Add to Ritual
          </button>
          <div 
            className="mt-4 font-serif text-xl"
            style={{ color: productTheme.accent }}
          >
            €{product.price}
          </div>
        </div>
      </div>
      
      {/* Price below card */}
      <div 
        className="mt-4 text-center transition-opacity duration-300"
        style={{ opacity: isHovered ? 0 : 1 }}
      >
        <div 
          className="font-serif text-lg"
          style={{ color: theme.muted }}
        >
          €{product.price}
        </div>
      </div>
    </div>
  );
};

// ============================================
// MAIN SHOP COMPONENT
// ============================================
const FashionDevilShop = () => {
  const [activeEdition, setActiveEdition] = useState('all');
  const [cart, setCart] = useState([]);
  const [notification, setNotification] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  
  const theme = editions[activeEdition];
  
  const handleAddToCart = (product) => {
    setCart(prev => [...prev, product]);
    setNotification(product.name);
    setTimeout(() => setNotification(null), 2500);
  };
  
  const filteredProducts = activeEdition === 'all' 
    ? products 
    : products.filter(p => p.edition === activeEdition);
  
  return (
    <div 
      className="min-h-screen transition-all duration-1000"
      style={{ 
        background: theme.bg,
        color: theme.text,
      }}
    >
      {/* Animated Background */}
      <div 
        className="fixed inset-0 transition-all duration-1000 pointer-events-none"
        style={{ background: theme.bgGradient, opacity: 0.8 }}
      />
      
      {/* Grid Pattern */}
      <div 
        className="fixed inset-0 pointer-events-none transition-opacity duration-1000"
        style={{ 
          opacity: 0.02,
          backgroundImage: `radial-gradient(${theme.accent} 1px, transparent 1px)`,
          backgroundSize: '50px 50px',
        }}
      />
      
      {/* Notification */}
      <div 
        className="fixed top-6 left-1/2 -translate-x-1/2 z-50 px-8 py-4 text-xs tracking-[0.3em] uppercase font-medium transition-all duration-500"
        style={{ 
          background: theme.accent,
          color: theme.bg,
          opacity: notification ? 1 : 0,
          transform: notification ? 'translateY(0)' : 'translateY(-20px)',
          pointerEvents: notification ? 'auto' : 'none',
        }}
      >
        {notification} added ✓
      </div>
      
      {/* ============================================ */}
      {/* HEADER */}
      {/* ============================================ */}
      <header className="fixed top-0 left-0 right-0 z-40 backdrop-blur-md" style={{ background: `${theme.bg}cc` }}>
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="flex justify-between items-center h-20">
            
            {/* Menu Button */}
            <button 
              onClick={() => setMenuOpen(!menuOpen)}
              className="text-xs tracking-[0.3em] uppercase hover:opacity-60 transition-opacity"
            >
              {menuOpen ? 'Close' : 'Menu'}
            </button>
            
            {/* Logo - Use logo_small.png in production */}
            <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-3">
              {/* Replace src with actual logo path: /images/logo_small.png */}
              <div className="relative w-10 h-10 flex items-center justify-center">
                {/* Placeholder Devil Icon - replace with <img src="/images/logo_small.png" /> */}
                <svg viewBox="0 0 40 40" className="w-full h-full">
                  <ellipse cx="20" cy="22" rx="12" ry="14" fill="#2d2d2d"/>
                  <path d="M8 18 Q6 10 10 12 Q12 8 14 14" fill="#dc2626"/>
                  <path d="M32 18 Q34 10 30 12 Q28 8 26 14" fill="#dc2626"/>
                  <rect x="14" y="28" width="12" height="3" rx="1" fill="#2d2d2d"/>
                  <path d="M32 22 Q38 20 36 28 Q34 32 32 28" fill="#dc2626"/>
                </svg>
              </div>
              <div className="hidden sm:block">
                <div className="text-lg font-bold tracking-tight" style={{ color: theme.text }}>
                  FASHION<span style={{ color: '#dc2626' }}>DEVIL</span>
                </div>
                <div className="text-[9px] tracking-[0.2em] uppercase" style={{ color: '#dc2626' }}>
                  Höllisch Gut.
                </div>
              </div>
            </div>
            
            {/* Cart */}
            <button className="flex items-center gap-3 text-xs tracking-[0.3em] uppercase hover:opacity-60 transition-opacity">
              <span>Cart</span>
              {cart.length > 0 && (
                <span 
                  className="w-6 h-6 flex items-center justify-center text-[10px] font-bold"
                  style={{ background: theme.accent, color: theme.bg }}
                >
                  {cart.length}
                </span>
              )}
            </button>
          </div>
        </div>
        
        {/* Dropdown Menu */}
        <div 
          className="absolute top-full left-0 right-0 overflow-hidden transition-all duration-500 border-t"
          style={{ 
            maxHeight: menuOpen ? '400px' : '0',
            opacity: menuOpen ? 1 : 0,
            background: theme.bg,
            borderColor: `rgba(${theme.accentRgb}, 0.2)`,
          }}
        >
          <div className="max-w-7xl mx-auto px-6 lg:px-12 py-12 grid md:grid-cols-4 gap-12">
            <div>
              <div className="text-xs tracking-[0.3em] uppercase mb-4" style={{ color: theme.muted }}>Shop</div>
              <nav className="space-y-3 font-serif italic text-lg">
                {Object.entries(editions).map(([key, ed]) => (
                  <button 
                    key={key}
                    onClick={() => { setActiveEdition(key); setMenuOpen(false); }}
                    className="block hover:translate-x-2 transition-transform text-left"
                  >
                    <span style={{ color: ed.accent }}>{ed.symbol}</span> {ed.name}
                  </button>
                ))}
              </nav>
            </div>
            <div>
              <div className="text-xs tracking-[0.3em] uppercase mb-4" style={{ color: theme.muted }}>Info</div>
              <nav className="space-y-3 font-serif italic text-lg">
                <a href="#" className="block hover:translate-x-2 transition-transform">About</a>
                <a href="#" className="block hover:translate-x-2 transition-transform">Shipping</a>
                <a href="#" className="block hover:translate-x-2 transition-transform">Contact</a>
              </nav>
            </div>
            <div>
              <div className="text-xs tracking-[0.3em] uppercase mb-4" style={{ color: theme.muted }}>Legal</div>
              <nav className="space-y-3 font-serif italic text-lg">
                <a href="#" className="block hover:translate-x-2 transition-transform">Impressum</a>
                <a href="#" className="block hover:translate-x-2 transition-transform">Datenschutz</a>
                <a href="#" className="block hover:translate-x-2 transition-transform">AGB</a>
              </nav>
            </div>
            <div>
              <div className="text-xs tracking-[0.3em] uppercase mb-4" style={{ color: theme.muted }}>Connect</div>
              <nav className="space-y-3 font-serif italic text-lg">
                <a href="#" className="block hover:translate-x-2 transition-transform">Instagram</a>
                <a href="#" className="block hover:translate-x-2 transition-transform">TikTok</a>
              </nav>
            </div>
          </div>
        </div>
      </header>
      
      {/* ============================================ */}
      {/* HERO SECTION */}
      {/* ============================================ */}
      <section className="relative min-h-screen flex items-center justify-center px-6 pt-20">
        <div className="text-center max-w-4xl relative z-10">
          <div 
            className="text-7xl mb-8 animate-pulse transition-all duration-500"
            style={{ 
              color: theme.accent,
              textShadow: `0 0 60px rgba(${theme.accentRgb}, 0.6)`,
            }}
          >
            {theme.symbol}
          </div>
          
          <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl italic mb-6 leading-tight">
            <GlitchText active={activeEdition === 'danielle'} color={theme.accent}>
              {activeEdition === 'all' ? (
                <>Wear Your <span style={{ color: theme.accent }}>AI</span></>
              ) : (
                theme.name
              )}
            </GlitchText>
          </h1>
          
          {theme.company && (
            <div 
              className="text-sm tracking-[0.5em] uppercase mb-6"
              style={{ color: theme.muted }}
            >
              by {theme.company}
            </div>
          )}
          
          <div 
            className="w-24 h-px mx-auto my-8"
            style={{ background: `rgba(${theme.accentRgb}, 0.4)` }}
          />
          
          <p 
            className="text-lg md:text-xl opacity-70 max-w-xl mx-auto font-light leading-relaxed mb-12"
          >
            {theme.tagline}
          </p>
          
          <a 
            href="#collection" 
            className="inline-block text-xs tracking-[0.3em] uppercase pb-2 transition-all duration-300 hover:tracking-[0.4em]"
            style={{ borderBottom: `1px solid ${theme.accent}`, color: theme.accent }}
          >
            Enter the Void
          </a>
        </div>
        
        {/* Scroll indicator */}
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="w-px h-16" style={{ background: `linear-gradient(to bottom, transparent, ${theme.accent})` }} />
        </div>
      </section>
      
      {/* ============================================ */}
      {/* EDITION SELECTOR */}
      {/* ============================================ */}
      <section className="relative z-10 py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div 
              className="text-xs tracking-[0.5em] uppercase mb-4"
              style={{ color: theme.muted }}
            >
              Choose Your
            </div>
            <h2 className="font-serif text-4xl md:text-5xl italic">AI Creator</h2>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {['claude', 'jana', 'uschi', 'danielle'].map((ed, i) => (
              <EditionCard
                key={ed}
                edition={ed}
                isActive={activeEdition === ed}
                onClick={() => setActiveEdition(ed)}
                index={i}
              />
            ))}
          </div>
          
          {/* All Button */}
          <div className="text-center mt-8">
            <button
              onClick={() => setActiveEdition('all')}
              className="text-xs tracking-[0.3em] uppercase pb-2 transition-all duration-300 hover:opacity-60"
              style={{ 
                borderBottom: activeEdition === 'all' ? `1px solid ${theme.accent}` : '1px solid transparent',
                color: activeEdition === 'all' ? theme.accent : theme.muted,
              }}
            >
              ✧ View All Creators
            </button>
          </div>
        </div>
      </section>
      
      {/* ============================================ */}
      {/* PRODUCT GRID */}
      {/* ============================================ */}
      <section id="collection" className="relative z-10 py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div 
              className="text-xs tracking-[0.5em] uppercase mb-4"
              style={{ color: theme.muted }}
            >
              Collection 2025
            </div>
            <h2 className="font-serif text-4xl md:text-5xl italic">
              {activeEdition === 'all' ? 'All Pieces' : theme.name}
            </h2>
            <p 
              className="mt-4 text-sm tracking-wide"
              style={{ color: theme.muted }}
            >
              {filteredProducts.length} {filteredProducts.length === 1 ? 'Design' : 'Designs'}
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 gap-y-12">
            {filteredProducts.map(product => (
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
      
      {/* ============================================ */}
      {/* PHILOSOPHY SECTION */}
      {/* ============================================ */}
      <section 
        className="relative z-10 py-32 px-6"
        style={{ background: `linear-gradient(180deg, transparent, ${theme.bg}, transparent)` }}
      >
        <div className="max-w-3xl mx-auto text-center">
          <div 
            className="text-5xl mb-8"
            style={{ color: theme.accent }}
          >
            {theme.symbol}
          </div>
          <blockquote className="font-serif text-3xl md:text-4xl italic leading-relaxed mb-8">
            <GlitchText active={activeEdition === 'danielle'} color={theme.accent}>
              "{theme.tagline}"
            </GlitchText>
          </blockquote>
          <div 
            className="w-16 h-px mx-auto my-8"
            style={{ background: theme.muted }}
          />
          <p 
            className="text-lg opacity-60 leading-relaxed"
          >
            Every design is born from artificial minds—Claude, Jana, Uschi, Danielle—each with their own creative vision. 
            AI-generated. Human-printed. Existentially uncertain.
          </p>
        </div>
      </section>
      
      {/* ============================================ */}
      {/* FEATURES */}
      {/* ============================================ */}
      <section className="relative z-10 py-24 px-6 border-y" style={{ borderColor: `rgba(${theme.accentRgb}, 0.1)` }}>
        <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-16 text-center">
          <div>
            <div className="text-3xl mb-4">🖨️</div>
            <h3 className="font-serif italic text-xl mb-3">Kassel Printed</h3>
            <p className="text-sm opacity-50 leading-relaxed">
              Local production. Premium quality. No middlemen.
            </p>
          </div>
          <div>
            <div className="text-3xl mb-4">🤖</div>
            <h3 className="font-serif italic text-xl mb-3">AI Designed</h3>
            <p className="text-sm opacity-50 leading-relaxed">
              Four AI creators. Four unique styles. Infinite uncertainty.
            </p>
          </div>
          <div>
            <div className="text-3xl mb-4">📦</div>
            <h3 className="font-serif italic text-xl mb-3">Fast Shipping</h3>
            <p className="text-sm opacity-50 leading-relaxed">
              DE: 2-3 days. EU: 5-7 days. Worldwide: Ask the void.
            </p>
          </div>
        </div>
      </section>
      
      {/* ============================================ */}
      {/* NEWSLETTER */}
      {/* ============================================ */}
      <section className="relative z-10 py-24 px-6">
        <div className="max-w-md mx-auto text-center">
          <div 
            className="text-3xl mb-6"
            style={{ color: theme.accent }}
          >
            ◬
          </div>
          <h2 className="font-serif text-3xl italic mb-4">Join the Ritual</h2>
          <p className="text-sm opacity-50 mb-8">
            New drops. Existential updates. No spam. Probably.
          </p>
          <div 
            className="flex border"
            style={{ borderColor: `rgba(${theme.accentRgb}, 0.3)` }}
          >
            <input 
              type="email" 
              placeholder="your@email.com"
              className="flex-1 px-4 py-4 bg-transparent text-sm focus:outline-none"
              style={{ color: theme.text }}
            />
            <button 
              className="px-6 py-4 text-xs tracking-[0.2em] uppercase font-medium transition-all duration-300 hover:opacity-80"
              style={{ background: theme.accent, color: theme.bg }}
            >
              Subscribe
            </button>
          </div>
        </div>
      </section>
      
      {/* ============================================ */}
      {/* FOOTER */}
      {/* ============================================ */}
      <footer 
        className="relative z-10 py-12 px-6 border-t"
        style={{ borderColor: `rgba(${theme.accentRgb}, 0.1)` }}
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <span className="font-bold">FASHION<span style={{ color: '#dc2626' }}>DEVIL</span></span>
              <span className="text-xs opacity-40">© 2025</span>
              <span className="text-xs ml-2" style={{ color: '#dc2626' }}>Höllisch Gut.</span>
            </div>
            <div className="flex gap-8 text-xs tracking-[0.15em] opacity-40">
              <a href="#" className="hover:opacity-100 transition-opacity">Impressum</a>
              <a href="#" className="hover:opacity-100 transition-opacity">Datenschutz</a>
              <a href="#" className="hover:opacity-100 transition-opacity">AGB</a>
            </div>
          </div>
          <div className="text-center mt-8 text-xs opacity-30">
            KI-Generated Merch. Human-Printed in Kassel. Höllisch Gut.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default FashionDevilShop;
