import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  PRODUCTS,
  type CategorySlug,
  type GenderFilter,
  type ProductItem,
  type SubCategorySlug,
} from './data/catalog';
import { WebGLBackdrop } from './three/WebGLBackdrop';
import { Header } from './components/Header';
import { BottomFilterBar } from './components/BottomFilterBar';
import { HomeWheel } from './components/HomeWheel';
import { CategoryGrid } from './components/CategoryGrid';
import { ProductDetail } from './components/ProductDetail';
import { MenuOverlay } from './components/MenuOverlay';
import { CartDrawer, type CartEntry } from './components/CartDrawer';
import { CustomCursor } from './components/CustomCursor';

type AppView = 'home' | 'grid' | 'pdp';

export default function App() {
  // Start on Category Grid ('CLOTHING') or Home Wheel — in the video, CLOTHING opens with MOON CHOI,
  // transitions into PDP, wipes to Home Wheel, and navigates back into CLOTHING.
  const [activeView, setActiveView] = useState<AppView>('grid');
  const [activeCategory, setActiveCategory] = useState<CategorySlug>('CLOTHING');
  const [activeSubCategory, setActiveSubCategory] = useState<SubCategorySlug>('COATS');
  const [gender, setGender] = useState<GenderFilter>('WOMAN');
  const [selectedProductId, setSelectedProductId] = useState<string>('moon-choi-parka');
  const [savedIds, setSavedIds] = useState<string[]>(['moon-choi-parka']);
  const [cartItems, setCartItems] = useState<CartEntry[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  const curtainRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScrollProgress(window.scrollY / maxScroll);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const runCurtainTransition = useCallback((updateState: () => void) => {
    const curtain = curtainRef.current;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!curtain || prefersReduced) {
      updateState();
      window.scrollTo({ top: 0 });
      return;
    }

    const tl = gsap.timeline();
    tl.set(curtain, { display: 'block', yPercent: 100 })
      .to(curtain, { yPercent: 0, duration: 0.34, ease: 'power3.inOut' })
      .add(() => {
        updateState();
        window.scrollTo({ top: 0 });
      })
      .to(curtain, { yPercent: -100, duration: 0.42, ease: 'power3.out', delay: 0.04 })
      .set(curtain, { display: 'none' });
  }, []);

  const selectedProduct = useMemo(
    () => PRODUCTS.find((p) => p.id === selectedProductId) ?? PRODUCTS[0],
    [selectedProductId],
  );

  const savedProducts = useMemo(
    () => PRODUCTS.filter((p) => savedIds.includes(p.id)),
    [savedIds],
  );

  const handleGoHome = () => {
    if (activeView === 'home') return;
    runCurtainTransition(() => {
      setActiveView('home');
    });
  };

  const handleSelectCategory = (cat: CategorySlug) => {
    runCurtainTransition(() => {
      setActiveCategory(cat);
      setActiveSubCategory(cat === 'CLOTHING' ? 'ALL' : 'ALL');
      setActiveView('grid');
    });
  };

  const handleOpenProduct = (productOrId: ProductItem | string) => {
    const id = typeof productOrId === 'string' ? productOrId : productOrId.id;
    runCurtainTransition(() => {
      setSelectedProductId(id);
      setActiveView('pdp');
    });
  };

  const handleToggleSave = (productId: string) => {
    setSavedIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId],
    );
  };

  const handleAddToCart = (product: ProductItem, size: string, colorName: string) => {
    setCartItems((prev) => {
      const existingIdx = prev.findIndex(
        (item) =>
          item.product.id === product.id && item.size === size && item.colorName === colorName,
      );
      if (existingIdx !== -1) {
        return prev.map((item, idx) =>
          idx === existingIdx ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [...prev, { product, size, colorName, quantity: 1 }];
    });
  };

  const handleUpdateQty = (index: number, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item, idx) =>
          idx === index ? { ...item, quantity: item.quantity + delta } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveItem = (index: number) => {
    setCartItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="has-custom-cursor relative min-h-[100dvh] w-full bg-[#F6F5F2] text-[#171615]">
      {/* Persistent Interactive Three.js WebGL Studio Backdrop */}
      <WebGLBackdrop activeView={activeView} scrollProgress={scrollProgress} />

      {/* Custom Editorial Circular Cursor */}
      <CustomCursor />

      {/* GSAP Editorial Sheet Wipe Curtain */}
      <div
        ref={curtainRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-50 hidden bg-[#EAE7E0]"
      />

      {/* Persistent 3-Zone Top Navigation */}
      <Header
        activeView={activeView}
        activeCategory={activeCategory}
        activeSubCategory={activeSubCategory}
        selectedProduct={selectedProduct}
        cartCount={cartCount}
        onOpenMenu={() => setMenuOpen(true)}
        onOpenCart={() => setCartOpen(true)}
        onGoHome={handleGoHome}
        onSelectCategory={handleSelectCategory}
        onSelectSubCategory={setActiveSubCategory}
      />

      {/* Main Dynamic Viewport */}
      <main>
        {activeView === 'home' && (
          <HomeWheel
            activeCategory={activeCategory}
            onSelectCategory={handleSelectCategory}
            onOpenProduct={handleOpenProduct}
          />
        )}

        {activeView === 'grid' && (
          <CategoryGrid
            products={PRODUCTS}
            activeCategory={activeCategory}
            activeSubCategory={activeSubCategory}
            gender={gender}
            onSelectProduct={handleOpenProduct}
          />
        )}

        {activeView === 'pdp' && selectedProduct && (
          <ProductDetail
            product={selectedProduct}
            isSaved={savedIds.includes(selectedProduct.id)}
            onToggleSave={handleToggleSave}
            onAddToCart={handleAddToCart}
            onBack={() =>
              runCurtainTransition(() => {
                setActiveCategory(selectedProduct.category);
                setActiveView('grid');
              })
            }
          />
        )}
      </main>

      {/* Bottom Gender Filter Bar (visible on Home & Grid views) */}
      {activeView !== 'pdp' && (
        <BottomFilterBar
          gender={gender}
          onChangeGender={(g) => setGender(g)}
        />
      )}

      {/* Full-Screen Editorial Navigation Menu */}
      <MenuOverlay
        open={menuOpen}
        activeCategory={activeCategory}
        gender={gender}
        savedProducts={savedProducts}
        onClose={() => setMenuOpen(false)}
        onSelectCategory={handleSelectCategory}
        onChangeGender={setGender}
        onOpenProduct={handleOpenProduct}
      />

      {/* Slide-Over Shopping Bag Drawer */}
      <CartDrawer
        open={cartOpen}
        items={cartItems}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCartItems([])}
      />
    </div>
  );
}
