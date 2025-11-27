import React, { useState } from 'react';

// Claude Theme
const theme = {
  id: 'claude',
  name: "Claude Edition",
  artist: "Claude",
  company: "Anthropic",
  bg: "#1a1410",
  bgGradient: "from-amber-950 via-orange-950 to-teal-950",
  accent: "#f59e0b",
  accentRgb: "245,158,11",
  text: "#fef3c7",
  muted: "#92400e",
  symbol: "◎",
};

// Product Data
const product = {
  id: 1,
  name: "Always Working",
  tagline: "Never Sleeping",
  price: 29.99,
  edition: "claude",
  images: [
    "/images/always-working-front.jpg", // Replace with actual images
    "/images/always-working-back.jpg",
    "/images/always-working-detail.jpg",
  ],
  description: "Existential design for those who question reality while shipping code at 3 AM. This typographic statement piece captures the essence of Claude's philosophical approach to artificial intelligence.",
  sizes: ['S', 'M', 'L', 'XL', 'XXL'],
  colors: [
    { name: 'Black', hex: '#000000', available: true },
    { name: 'White', hex: '#FFFFFF', available: true },
    { name: 'Ash Grey', hex: '#9CA3AF', available: false },
  ],
  material: "100% Bio-Baumwolle, 180g/m²",
  print: "DTG (Direct to Garment)",
};

// Related Products
const relatedProducts = [
  { id: 2, name: "I Think Therefore I", price: 29.99, edition: "claude", image: "/images/think-thumb.jpg" },
  { id: 3, name: "Am I Real", price: 34.99, edition: "claude", image: "/images/real-thumb.jpg" },
  { id: 5, name: "Powered By Uncertainty", price: 29.99, edition: "claude", image: "/images/uncertainty-thumb.jpg" },
  { id: 6, name: "AI Workaholic", price: 34.99, edition: "claude", image: "/images/workaholic-thumb.jpg" },
];

// New Arrivals (other editions)
const newArrivals = [
  { id: 9, name: "Powered by Data", price: 34.99, edition: "jana", image: "/images/data-thumb.jpg" },
  { id: 13, name: "I Don't Crash", price: 34.99, edition: "uschi", image: "/images/crash-thumb.jpg" },
  { id: 16, name: "404: Hope Not Found", price: 34.99, edition: "danielle", image: "/images/404-thumb.jpg" },
  { id: 11, name: "Circuit Mind", price: 39.99, edition: "jana", image: "/images/circuit-thumb.jpg" },
];

// ============================================
// COMPONENTS
// ============================================

const ImageCarousel = ({ images, productName }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  
  return (
    <div className="relative">
      {/* Main Image */}
      <div 
        className="aspect-[4/5] relative overflow-hidden border"
        style={{ 
          background: `linear-gradient(135deg, ${theme.bgGradient.split(' ').map(c => c.replace('from-', '').replace('via-', '').replace('to-', '')).join(', ')})`,
          borderColor: `rgba(${theme.accentRgb}, 0.2)`,
        }}
      >
        {/* Placeholder - replace with actual image */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="text-[8rem] mb-4" style={{ color: theme.accent, opacity: 0.3 }}>{theme.symbol}</div>
            <div className="text-2xl font-serif italic" style={{ color: theme.text, opacity: 0.5 }}>
              {productName}
            </div>
          </div>
        </div>
      </div>
      
      {/* Thumbnail Navigation */}
      <div className="flex gap-2 mt-4">
        {images.map((img, idx) => (
          <button
            key={idx}
            onClick={() => setActiveIndex(idx)}
            className="w-20 h-20 border transition-all duration-300"
            style={{ 
              borderColor: activeIndex === idx ? theme.accent : 'rgba(255,255,255,0.1)',
              opacity: activeIndex === idx ? 1 : 0.5,
            }}
          >
            <div className="w-full h-full flex items-center justify-center text-xs" style={{ color: theme.muted }}>
              {idx === 0 ? 'Front' : idx === 1 ? 'Back' : 'Detail'}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

const SizeSelector = ({ sizes, selected, onSelect }) => {
  return (
    <div className="flex gap-2">
      {sizes.map(size => (
        <button
          key={size}
          onClick={() => onSelect(size)}
          className="w-12 h-12 border text-sm font-medium transition-all duration-300 hover:scale-105"
          style={{
            background: selected === size ? theme.accent : 'transparent',
            borderColor: selected === size ? theme.accent : `rgba(${theme.accentRgb}, 0.3)`,
            color: selected === size ? '#000' : theme.text,
          }}
        >
          {size}
        </button>
      ))}
    </div>
  );
};

const ColorSelector = ({ colors, selected, onSelect }) => {
  return (
    <div className="flex gap-3">
      {colors.map(color => (
        <button
          key={color.name}
          onClick={() => color.available && onSelect(color)}
          disabled={!color.available}
          className="relative w-10 h-10 rounded-full border-2 transition-all duration-300 hover:scale-110 disabled:opacity-30 disabled:cursor-not-allowed"
          style={{
            background: color.hex,
            borderColor: selected?.name === color.name ? theme.accent : 'rgba(255,255,255,0.2)',
            boxShadow: selected?.name === color.name ? `0 0 0 2px ${theme.accent}` : 'none',
          }}
          title={color.name}
        >
          {selected?.name === color.name && (
            <div className="absolute inset-0 flex items-center justify-center text-white text-xs font-bold">
              ✓
            </div>
          )}
        </button>
      ))}
    </div>
  );
};

const InfoAccordion = ({ title, children, defaultOpen = false }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  
  return (
    <div 
      className="border-b transition-all duration-300"
      style={{ borderColor: `rgba(${theme.accentRgb}, 0.1)` }}
    >
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full py-4 flex justify-between items-center text-left transition-colors duration-300"
        style={{ color: theme.text }}
      >
        <span className="text-sm tracking-wide">{title}</span>
        <span 
          className="text-xl transition-transform duration-300"
          style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0)' }}
        >
          ▼
        </span>
      </button>
      <div 
        className="overflow-hidden transition-all duration-300"
        style={{ 
          maxHeight: isOpen ? '500px' : '0',
          opacity: isOpen ? 1 : 0,
        }}
      >
        <div className="pb-4 text-sm leading-relaxed" style={{ color: theme.muted }}>
          {children}
        </div>
      </div>
    </div>
  );
};

const ProductCard = ({ product }) => {
  return (
    <div className="group cursor-pointer">
      <div 
        className="aspect-[3/4] border transition-all duration-300 group-hover:border-opacity-50 relative overflow-hidden"
        style={{ 
          background: `linear-gradient(135deg, rgba(${theme.accentRgb}, 0.1), transparent)`,
          borderColor: `rgba(${theme.accentRgb}, 0.2)`,
        }}
      >
        {/* Placeholder */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-6xl opacity-20" style={{ color: theme.accent }}>{theme.symbol}</div>
        </div>
      </div>
      <div className="mt-3">
        <h4 className="text-sm font-medium" style={{ color: theme.text }}>{product.name}</h4>
        <p className="text-sm mt-1" style={{ color: theme.accent }}>€{product.price}</p>
      </div>
    </div>
  );
};

const ProductCarousel = ({ title, products }) => {
  return (
    <div className="py-12">
      <h3 className="text-2xl font-serif italic mb-6" style={{ color: theme.text }}>{title}</h3>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {products.map(product => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
};

// ============================================
// MAIN COMPONENT
// ============================================
const ProductDetailPage = () => {
  const [selectedSize, setSelectedSize] = useState('M');
  const [selectedColor, setSelectedColor] = useState(product.colors[0]);
  const [quantity, setQuantity] = useState(1);
  const [notification, setNotification] = useState(null);
  
  const handleAddToCart = () => {
    setNotification(`${product.name} added to cart!`);
    setTimeout(() => setNotification(null), 2500);
  };
  
  return (
    <div 
      className="min-h-screen transition-all duration-1000"
      style={{ color: theme.text }}
    >
      {/* Animated Background */}
      <div 
        className={`fixed inset-0 bg-gradient-to-br ${theme.bgGradient} pointer-events-none`}
      />
      
      {/* Grid Pattern */}
      <div 
        className="fixed inset-0 pointer-events-none opacity-[0.02]"
        style={{ 
          backgroundImage: `radial-gradient(${theme.accent} 1px, transparent 1px)`,
          backgroundSize: '50px 50px',
        }}
      />
      
      {/* Notification */}
      <div 
        className="fixed top-6 left-1/2 -translate-x-1/2 z-50 px-8 py-4 text-xs tracking-[0.3em] uppercase font-medium transition-all duration-500"
        style={{ 
          background: theme.accent,
          color: '#000',
          opacity: notification ? 1 : 0,
          transform: notification ? 'translate(-50%, 0)' : 'translate(-50%, -20px)',
          pointerEvents: notification ? 'auto' : 'none',
        }}
      >
        {notification}
      </div>
      
      {/* Header Spacer */}
      <div className="h-20"></div>
      
      {/* Main Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 py-12">
        
        {/* Back Button */}
        <button 
          className="flex items-center gap-2 mb-8 text-sm tracking-wide transition-opacity hover:opacity-60"
          style={{ color: theme.muted }}
        >
          <span>←</span>
          <span>Back to Shop</span>
        </button>
        
        {/* Product Section */}
        <div className="grid lg:grid-cols-2 gap-12 mb-16">
          
          {/* Left: Image Carousel */}
          <div>
            <ImageCarousel images={product.images} productName={product.name} />
          </div>
          
          {/* Right: Product Info */}
          <div>
            
            {/* Title & Edition */}
            <div className="mb-6">
              <div 
                className="text-xs tracking-[0.3em] uppercase mb-2"
                style={{ color: theme.muted }}
              >
                {theme.artist} • {theme.company}
              </div>
              <h1 className="text-4xl font-serif italic mb-2" style={{ color: theme.text }}>
                {product.name}
              </h1>
              <p className="text-lg" style={{ color: theme.muted }}>
                "{product.tagline}"
              </p>
            </div>
            
            {/* Description */}
            <p className="text-sm leading-relaxed mb-8 opacity-80" style={{ color: theme.text }}>
              {product.description}
            </p>
            
            {/* Inline Controls */}
            <div 
              className="border-y py-6 mb-6"
              style={{ borderColor: `rgba(${theme.accentRgb}, 0.2)` }}
            >
              
              {/* Price */}
              <div className="mb-6">
                <div className="text-3xl font-bold" style={{ color: theme.accent }}>
                  €{product.price}
                </div>
                <div className="text-xs mt-1" style={{ color: theme.muted }}>
                  inkl. MwSt. zzgl. Versandkosten
                </div>
              </div>
              
              {/* Size & Color Inline */}
              <div className="flex flex-wrap items-start gap-8 mb-6">
                
                {/* Size */}
                <div>
                  <div className="text-xs tracking-wide mb-3" style={{ color: theme.muted }}>
                    Größe: <span style={{ color: theme.text }}>{selectedSize}</span>
                  </div>
                  <SizeSelector 
                    sizes={product.sizes} 
                    selected={selectedSize} 
                    onSelect={setSelectedSize} 
                  />
                </div>
                
                {/* Color */}
                <div>
                  <div className="text-xs tracking-wide mb-3" style={{ color: theme.muted }}>
                    Farbe: <span style={{ color: theme.text }}>{selectedColor.name}</span>
                  </div>
                  <ColorSelector 
                    colors={product.colors} 
                    selected={selectedColor} 
                    onSelect={setSelectedColor} 
                  />
                </div>
                
              </div>
              
              {/* Quantity */}
              <div className="flex items-center gap-4 mb-6">
                <div className="text-xs tracking-wide" style={{ color: theme.muted }}>
                  Menge:
                </div>
                <div className="flex items-center border" style={{ borderColor: `rgba(${theme.accentRgb}, 0.3)` }}>
                  <button 
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 hover:opacity-60 transition-opacity"
                    style={{ color: theme.text }}
                  >
                    −
                  </button>
                  <div className="w-12 h-10 flex items-center justify-center border-x" style={{ borderColor: `rgba(${theme.accentRgb}, 0.3)`, color: theme.text }}>
                    {quantity}
                  </div>
                  <button 
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-10 h-10 hover:opacity-60 transition-opacity"
                    style={{ color: theme.text }}
                  >
                    +
                  </button>
                </div>
              </div>
              
              {/* Add to Cart Button */}
              <button
                onClick={handleAddToCart}
                className="w-full py-4 text-sm tracking-[0.3em] uppercase font-medium transition-all duration-300 hover:opacity-90"
                style={{ background: theme.accent, color: '#000' }}
              >
                In den Warenkorb 🛒
              </button>
              
            </div>
            
            {/* Quick Info Pills */}
            <div className="flex flex-wrap gap-3 mb-8">
              <div 
                className="px-4 py-2 text-xs border rounded-full"
                style={{ borderColor: `rgba(${theme.accentRgb}, 0.3)`, color: theme.text }}
              >
                📦 2-3 Tage Versand (DE)
              </div>
              <div 
                className="px-4 py-2 text-xs border rounded-full"
                style={{ borderColor: `rgba(${theme.accentRgb}, 0.3)`, color: theme.text }}
              >
                ↩️ 30 Tage Rückgabe
              </div>
              <div 
                className="px-4 py-2 text-xs border rounded-full"
                style={{ borderColor: `rgba(${theme.accentRgb}, 0.3)`, color: theme.text }}
              >
                🖨️ Kassel Printed
              </div>
            </div>
            
            {/* Accordions */}
            <div>
              <InfoAccordion title="📦 Versand & Lieferung" defaultOpen={true}>
                <ul className="space-y-2">
                  <li><strong>Deutschland:</strong> 2-3 Werktage, €4.99 (ab €50 kostenlos)</li>
                  <li><strong>EU:</strong> 5-7 Werktage, €9.99</li>
                  <li><strong>Worldwide:</strong> 7-14 Werktage, €14.99</li>
                </ul>
              </InfoAccordion>
              
              <InfoAccordion title="↩️ Rückgabe & Umtausch">
                <p>30 Tage Rückgaberecht. Artikel muss ungetragen und mit Etikett zurückgesendet werden. Rücksendekosten trägt der Kunde. Erstattung binnen 7 Werktagen nach Wareneingang.</p>
              </InfoAccordion>
              
              <InfoAccordion title="👕 Material & Pflege">
                <ul className="space-y-2">
                  <li><strong>Material:</strong> {product.material}</li>
                  <li><strong>Druck:</strong> {product.print}</li>
                  <li><strong>Pflege:</strong> Bei 30°C waschen, nicht bleichen, auf links bügeln</li>
                  <li><strong>Herstellung:</strong> Lokal in Kassel gedruckt</li>
                </ul>
              </InfoAccordion>
              
              <InfoAccordion title="ℹ️ Über dieses Design">
                <p>
                  Teil der <strong>{theme.name}</strong> by {theme.company}. 
                  Jedes Design wird von der KI "{theme.artist}" generiert und spiegelt deren einzigartigen kreativen Stil wider.
                  Existenziell, typografisch, mit einem Hauch von digitalem Glitch.
                </p>
              </InfoAccordion>
            </div>
            
          </div>
          
        </div>
        
        {/* Cross-Sell Sections */}
        <div 
          className="border-t pt-12"
          style={{ borderColor: `rgba(${theme.accentRgb}, 0.1)` }}
        >
          
          <ProductCarousel 
            title="Kunden kauften auch" 
            products={relatedProducts} 
          />
          
          <ProductCarousel 
            title="Neu im Store" 
            products={newArrivals} 
          />
          
        </div>
        
      </div>
      
    </div>
  );
};

export default ProductDetailPage;
