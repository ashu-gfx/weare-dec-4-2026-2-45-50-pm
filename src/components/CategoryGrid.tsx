import { useEffect, useId, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import type { CategorySlug, GenderFilter, ProductItem, SubCategorySlug } from '../data/catalog';

interface CategoryGridProps {
  products: ProductItem[];
  activeCategory: CategorySlug;
  activeSubCategory: SubCategorySlug;
  gender: GenderFilter;
  onSelectProduct: (product: ProductItem) => void;
}

function CurvedHoverTitle({ title, designer }: { title: string; designer: string }) {
  const pathId = useId().replace(/:/g, '');
  const textRef = useRef<SVGTextPathElement>(null);

  useEffect(() => {
    const el = textRef.current;
    if (!el) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    gsap.fromTo(
      el,
      { attr: { startOffset: '46%' }, opacity: 0 },
      { attr: { startOffset: '50%' }, opacity: 1, duration: 0.45, ease: 'power3.out' },
    );
  }, [title]);

  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      <div className="absolute -top-8 left-1/2 -translate-x-1/2 text-[9px] tracking-[0.2em] uppercase text-[#171615] whitespace-nowrap font-medium">
        {designer}
      </div>
      <svg
        viewBox="0 0 300 410"
        className="w-full h-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <path
            id={pathId}
            d="M 150, 417 A 157, 212 0 1, 1 150, -7 A 157, 212 0 1, 1 150, 417"
          />
        </defs>
        <text
          fill="#171615"
          className="font-editorial uppercase"
          style={{ fontSize: '18px', letterSpacing: '0.14em', fontWeight: 400 }}
        >
          <textPath
            ref={textRef}
            href={`#${pathId}`}
            startOffset="50%"
            textAnchor="middle"
          >
            {title}
          </textPath>
        </text>
      </svg>
    </div>
  );
}

export function CategoryGrid({
  products,
  activeCategory,
  activeSubCategory,
  gender,
  onSelectProduct,
}: CategoryGridProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    let list = products.filter((p) => {
      if (gender !== 'ALL' && p.gender !== 'UNISEX' && p.gender !== gender) {
        return false;
      }
      if (activeCategory === 'NEW IN' || activeCategory === 'ACCESSORIES') {
        return true;
      }
      if (activeCategory === 'SALE') {
        return Boolean(p.originalPrice) || p.category === 'SALE' || p.price <= 600;
      }
      if (activeCategory === 'SPORTSWEAR') {
        return p.category === 'SPORTSWEAR' || p.subCategory === 'JACKETS';
      }
      return p.category === activeCategory;
    });

    if (activeCategory === 'CLOTHING' && activeSubCategory !== 'ALL') {
      const subMatches = list.filter((p) => p.subCategory === activeSubCategory);
      if (subMatches.length > 0) {
        list = subMatches;
      }
    }

    // Fallback so no category/gender combination ever feels empty
    if (list.length === 0) {
      list = products.filter((p) => gender === 'ALL' || p.gender === gender);
    }
    return list;
  }, [products, activeCategory, activeSubCategory, gender]);

  // GSAP staggered editorial entrance
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cards = container.querySelectorAll('.oval-product-card');
    if (!cards.length) return;

    gsap.fromTo(
      cards,
      {
        opacity: 0,
        y: prefersReduced ? 0 : 40,
        scale: prefersReduced ? 1 : 0.92,
      },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: prefersReduced ? 0.1 : 0.72,
        stagger: prefersReduced ? 0 : 0.06,
        ease: 'power3.out',
        clearProps: 'transform',
      },
    );
  }, [filteredProducts]);

  // Subtle vertical stagger offsets replicating the floating lookbook field in the video
  const staggerOffsets = [
    'md:mt-16',
    'md:mt-0',
    'md:mt-24',
    'md:mt-6',
    'md:mt-14',
    'md:mt-2',
    'md:mt-20',
    'md:mt-8',
  ];

  return (
    <section
      ref={containerRef}
      aria-label={`${activeCategory} collection`}
      className="relative z-10 min-h-[100dvh] w-full pt-36 sm:pt-40 pb-32 px-6 sm:px-12"
    >
      <div className="max-w-[1360px] mx-auto grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-7 sm:gap-x-12 lg:gap-x-16 gap-y-16 sm:gap-y-24 items-start">
        {filteredProducts.map((product, idx) => {
          const isHovered = hoveredId === product.id;
          return (
            <div
              key={product.id}
              className={`oval-product-card flex flex-col items-center ${
                staggerOffsets[idx % staggerOffsets.length]
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectProduct(product)}
                onMouseEnter={() => setHoveredId(product.id)}
                onMouseLeave={() => setHoveredId(null)}
                onFocus={() => setHoveredId(product.id)}
                onBlur={() => setHoveredId(null)}
                data-cursor="VIEW"
                className="group relative flex flex-col items-center w-full max-w-[240px] focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#171615]"
              >
                <div className="relative w-full aspect-[300/410]">
                  {isHovered && (
                    <CurvedHoverTitle title={product.title} designer={product.designer} />
                  )}
                  <div className="relative w-full h-full rounded-full overflow-hidden bg-[#ECEAE4] shadow-[0_14px_38px_rgba(23,22,21,0.05)]">
                    <img
                      src={product.image}
                      alt={`${product.designer} ${product.title}`}
                      referrerPolicy="no-referrer"
                      style={{
                        objectPosition: product.objectPosition ?? '50% 25%',
                        transform: `scale(${product.imageScale ?? 1.05})`,
                      }}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                    />
                  </div>
                </div>

                <div className="mt-4 flex items-baseline gap-2.5 self-start pl-3 sm:pl-5 font-editorial tabular-nums text-[#171615]">
                  <span className="text-base sm:text-lg">$ {product.price}</span>
                  {product.originalPrice && (
                    <span className="text-xs text-[#8C8984] line-through">
                      $ {product.originalPrice}
                    </span>
                  )}
                </div>
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
