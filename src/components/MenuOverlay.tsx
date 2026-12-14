import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { X } from 'lucide-react';
import {
  WHEEL_CATEGORIES,
  type CategorySlug,
  type GenderFilter,
  type ProductItem,
} from '../data/catalog';

interface MenuOverlayProps {
  open: boolean;
  activeCategory: CategorySlug;
  gender: GenderFilter;
  savedProducts: ProductItem[];
  onClose: () => void;
  onSelectCategory: (cat: CategorySlug) => void;
  onChangeGender: (g: GenderFilter) => void;
  onOpenProduct: (product: ProductItem) => void;
}

export function MenuOverlay({
  open,
  activeCategory,
  gender,
  savedProducts,
  onClose,
  onSelectCategory,
  onChangeGender,
  onOpenProduct,
}: MenuOverlayProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || !panelRef.current) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const items = panelRef.current.querySelectorAll('.menu-stagger');

    gsap.fromTo(
      panelRef.current,
      { opacity: 0 },
      { opacity: 1, duration: prefersReduced ? 0.05 : 0.35, ease: 'power2.out' },
    );

    if (!prefersReduced) {
      gsap.fromTo(
        items,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, stagger: 0.04, ease: 'power3.out', delay: 0.08 },
      );
    }
  }, [open]);

  if (!open) return null;

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label="Site navigation"
      className="fixed inset-0 z-50 bg-[#F6F5F2] text-[#171615] overflow-y-auto px-5 sm:px-9 py-6"
    >
      <div className="max-w-[1440px] mx-auto flex items-center justify-between">
        <button
          type="button"
          onClick={onClose}
          className="min-h-[40px] inline-flex items-center gap-2 text-[11px] sm:text-xs font-medium tracking-[0.18em] uppercase hover:opacity-60 transition-opacity"
        >
          <X className="w-4 h-4 stroke-[1.5]" />
          <span>CLOSE</span>
        </button>

        <span className="text-sm sm:text-base font-medium tracking-[0.16em] uppercase">
          WEARE<sup className="text-[9px] ml-0.5 align-super">®</sup>
        </span>

        <div className="flex items-center gap-4 text-[10px] sm:text-xs tracking-[0.18em] uppercase">
          {(['WOMAN', 'ALL', 'MEN'] as GenderFilter[]).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => onChangeGender(g)}
              className={`rounded-full transition-all ${
                gender === g
                  ? 'border border-[#171615] px-3 py-1 font-medium'
                  : 'text-[#8C8984] hover:text-[#171615] px-1 py-1'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-[1360px] mx-auto grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-12 pt-14 pb-16">
        <nav aria-label="Main collections" className="flex flex-col items-start gap-2 sm:gap-3">
          <div className="menu-stagger text-[10px] tracking-[0.22em] uppercase text-[#8C8984] mb-3">
            Collections
          </div>
          {WHEEL_CATEGORIES.map((cat) => {
            const isCurrent = cat.slug === activeCategory;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => {
                  onSelectCategory(cat.slug);
                  onClose();
                }}
                data-cursor="OPEN"
                className={`menu-stagger font-editorial font-light uppercase text-4xl sm:text-6xl tracking-[0.04em] transition-opacity text-left leading-[1.08] ${
                  isCurrent ? 'opacity-100 underline decoration-1 underline-offset-8' : 'opacity-65 hover:opacity-100'
                }`}
              >
                {cat.slug}
              </button>
            );
          })}
        </nav>

        <div className="flex flex-col justify-between gap-10 border-t lg:border-t-0 lg:border-l border-[#171615]/12 pt-8 lg:pt-0 lg:pl-12">
          <div className="menu-stagger">
            <div className="text-[10px] tracking-[0.22em] uppercase text-[#8C8984] mb-4">
              Saved Pieces ({savedProducts.length})
            </div>
            {savedProducts.length === 0 ? (
              <p className="text-xs text-[#8C8984] leading-relaxed max-w-xs">
                Save garments while browsing any collection to keep them close for comparison and 3D inspection.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {savedProducts.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onOpenProduct(item);
                      onClose();
                    }}
                    className="group text-left"
                  >
                    <div className="aspect-[3/4] rounded-full overflow-hidden bg-[#ECEAE4]">
                      <img
                        src={item.image}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        style={{ objectPosition: item.objectPosition ?? '50% 20%' }}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="mt-2 text-[10px] tracking-[0.14em] uppercase text-[#171615] truncate">
                      {item.designer}
                    </div>
                    <div className="text-xs font-editorial tabular-nums text-[#8C8984]">
                      $ {item.price}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="menu-stagger space-y-2 text-xs text-[#8C8984]">
            <div className="text-[10px] tracking-[0.22em] uppercase text-[#171615]">
              WEARE® Editorial Studio
            </div>
            <p className="leading-relaxed max-w-sm">
              Simple &amp; elegant wear for everyday. Curated outerwear, architectural tailoring, and interactive 3D garment study.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
