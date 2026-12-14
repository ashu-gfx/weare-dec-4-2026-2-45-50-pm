import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { WHEEL_CATEGORIES, type CategorySlug } from '../data/catalog';

interface HomeWheelProps {
  activeCategory: CategorySlug;
  onSelectCategory: (cat: CategorySlug) => void;
  onOpenProduct: (productId: string) => void;
}

export function HomeWheel({ activeCategory, onSelectCategory, onOpenProduct }: HomeWheelProps) {
  const initialIndex = Math.max(
    0,
    WHEEL_CATEGORIES.findIndex((c) => c.slug === activeCategory),
  );
  const [focusedIndex, setFocusedIndex] = useState<number>(initialIndex);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const listRef = useRef<HTMLDivElement>(null);
  const leftCardRef = useRef<HTMLButtonElement>(null);
  const rightCardRef = useRef<HTMLButtonElement>(null);
  const wheelLockRef = useRef(0);
  const touchStartYRef = useRef<number | null>(null);

  const ITEM_HEIGHT = 82; // vertical spacing between category rows

  useEffect(() => {
    const idx = WHEEL_CATEGORIES.findIndex((c) => c.slug === activeCategory);
    if (idx !== -1) setFocusedIndex(idx);
  }, [activeCategory]);

  // Animate vertical wheel stack whenever focusedIndex changes
  useEffect(() => {
    const listEl = listRef.current;
    if (!listEl) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    gsap.to(listEl, {
      y: -focusedIndex * ITEM_HEIGHT,
      duration: prefersReduced ? 0.05 : 0.65,
      ease: 'power3.out',
      overwrite: true,
    });

    // Subtle crossfade / vertical settle on flanking preview ovals
    if (!prefersReduced) {
      if (leftCardRef.current) {
        gsap.fromTo(
          leftCardRef.current,
          { opacity: 0.35, y: 12, scale: 0.96 },
          { opacity: 1, y: 0, scale: 1, duration: 0.55, ease: 'power3.out', overwrite: true },
        );
      }
      if (rightCardRef.current) {
        gsap.fromTo(
          rightCardRef.current,
          { opacity: 0.35, y: -12, scale: 0.96 },
          { opacity: 1, y: 0, scale: 1, duration: 0.55, ease: 'power3.out', overwrite: true },
        );
      }
    }
  }, [focusedIndex]);

  // Wheel & keyboard navigation
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (isTransitioning) return;
      const now = performance.now();
      if (now - wheelLockRef.current < 180) return;
      if (Math.abs(e.deltaY) < 8) return;
      wheelLockRef.current = now;

      setFocusedIndex((prev) => {
        const next = e.deltaY > 0 ? prev + 1 : prev - 1;
        return Math.max(0, Math.min(WHEEL_CATEGORIES.length - 1, next));
      });
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isTransitioning) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setFocusedIndex((prev) => Math.min(WHEEL_CATEGORIES.length - 1, prev + 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setFocusedIndex((prev) => Math.max(0, prev - 1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleConfirmCategory(WHEEL_CATEGORIES[focusedIndex].slug);
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: true });
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [focusedIndex, isTransitioning]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartYRef.current === null || isTransitioning) return;
    const diff = touchStartYRef.current - e.changedTouches[0].clientY;
    touchStartYRef.current = null;
    if (Math.abs(diff) > 28) {
      setFocusedIndex((prev) =>
        diff > 0
          ? Math.min(WHEEL_CATEGORIES.length - 1, prev + 1)
          : Math.max(0, prev - 1),
      );
    }
  };

  const handleConfirmCategory = (slug: CategorySlug) => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      onSelectCategory(slug);
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        onSelectCategory(slug);
      },
    });

    if (leftCardRef.current && rightCardRef.current && listRef.current) {
      tl.to([leftCardRef.current, rightCardRef.current], {
        scale: 1.06,
        opacity: 0,
        duration: 0.36,
        ease: 'power2.in',
      }, 0).to(
        listRef.current,
        {
          letterSpacing: '0.32em',
          opacity: 0,
          duration: 0.34,
          ease: 'power2.in',
        },
        0,
      );
    } else {
      onSelectCategory(slug);
    }
  };

  const current = WHEEL_CATEGORIES[focusedIndex];

  return (
    <section
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      aria-label="Category wheel showcase"
      className="relative z-10 min-h-[100dvh] w-full flex items-center justify-center overflow-hidden px-4 sm:px-8 select-none"
    >
      {/* Horizontal editorial center axis line */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-4 right-4 sm:left-10 sm:right-10 top-1/2 -translate-y-1/2 h-px bg-[#171615]/15"
      />

      <div className="relative w-full max-w-[1380px] mx-auto grid grid-cols-1 md:grid-cols-[1fr_minmax(320px,520px)_1fr] items-center gap-6 md:gap-4 py-24">
        {/* Left Flanking Oval Product Preview */}
        <div className="hidden md:flex flex-col items-start lg:pl-8">
          <button
            ref={leftCardRef}
            type="button"
            onClick={() => onOpenProduct(current.leftPreview.productId)}
            data-cursor="VIEW"
            className="group flex flex-col items-start text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#171615]"
          >
            <div className="relative w-[170px] lg:w-[235px] aspect-[3/4.05] rounded-full overflow-hidden bg-[#ECEAE4] shadow-[0_14px_40px_rgba(23,22,21,0.06)] transition-transform duration-500 ease-out group-hover:scale-[1.03]">
              <img
                src={current.leftPreview.image}
                alt={`${current.slug} featured garment`}
                referrerPolicy="no-referrer"
                style={{
                  objectPosition: current.leftPreview.objectPosition ?? '50% 25%',
                  transform: `scale(${current.leftPreview.scale ?? 1.05})`,
                }}
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
              />
            </div>
            <div className="mt-3.5 pl-4 flex items-baseline gap-2.5 text-sm lg:text-base font-editorial tabular-nums text-[#171615]">
              <span>$ {current.leftPreview.price}</span>
              {current.leftPreview.originalPrice && (
                <span className="text-xs text-[#8C8984] line-through">
                  $ {current.leftPreview.originalPrice}
                </span>
              )}
            </div>
          </button>
        </div>

        {/* Center Vertical Editorial Wheel */}
        <div className="relative h-[410px] sm:h-[460px] flex items-center justify-center overflow-hidden">
          {/* Soft top & bottom gradient masks over the vertical wheel */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 right-0 h-24 bg-gradient-to-b from-[#F6F5F2] to-transparent z-10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-[#F6F5F2] to-transparent z-10"
          />

          <div
            ref={listRef}
            className="relative flex flex-col items-center"
            style={{ top: `${((WHEEL_CATEGORIES.length - 1) * ITEM_HEIGHT) / 2}px` }}
          >
            {WHEEL_CATEGORIES.map((cat, index) => {
              const distance = Math.abs(index - focusedIndex);
              const isCentered = index === focusedIndex;
              const opacityClass =
                distance === 0
                  ? 'opacity-100 text-[#171615]'
                  : distance === 1
                    ? 'opacity-55 text-[#171615]'
                    : distance === 2
                      ? 'opacity-28 text-[#171615]'
                      : 'opacity-12 text-[#171615]';

              return (
                <div
                  key={cat.slug}
                  style={{ height: `${ITEM_HEIGHT}px` }}
                  className="flex items-center justify-center"
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (isCentered) {
                        handleConfirmCategory(cat.slug);
                      } else {
                        setFocusedIndex(index);
                      }
                    }}
                    data-cursor={isCentered ? 'EXPLORE' : 'SELECT'}
                    className={`font-editorial font-light uppercase tracking-[0.04em] transition-all duration-300 whitespace-nowrap leading-none px-4 py-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#171615] ${opacityClass} ${
                      isCentered
                        ? 'text-[44px] sm:text-[58px] lg:text-[72px] scale-100'
                        : 'text-[38px] sm:text-[50px] lg:text-[62px] hover:opacity-80'
                    }`}
                  >
                    {cat.slug}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Flanking Oval Product Preview */}
        <div className="hidden md:flex flex-col items-end lg:pr-8">
          <button
            ref={rightCardRef}
            type="button"
            onClick={() => onOpenProduct(current.rightPreview.productId)}
            data-cursor="VIEW"
            className="group flex flex-col items-start text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#171615]"
          >
            <div className="relative w-[170px] lg:w-[235px] aspect-[3/4.05] rounded-full overflow-hidden bg-[#ECEAE4] shadow-[0_14px_40px_rgba(23,22,21,0.06)] transition-transform duration-500 ease-out group-hover:scale-[1.03]">
              <img
                src={current.rightPreview.image}
                alt={`${current.slug} secondary featured garment`}
                referrerPolicy="no-referrer"
                style={{
                  objectPosition: current.rightPreview.objectPosition ?? '50% 25%',
                  transform: `scale(${current.rightPreview.scale ?? 1.05})`,
                }}
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
              />
            </div>
            <div className="mt-3.5 pl-4 flex items-baseline gap-2.5 text-sm lg:text-base font-editorial tabular-nums text-[#171615]">
              <span>$ {current.rightPreview.price}</span>
              {current.rightPreview.originalPrice && (
                <span className="text-xs text-[#8C8984] line-through">
                  $ {current.rightPreview.originalPrice}
                </span>
              )}
            </div>
          </button>
        </div>

        {/* Mobile Dual Preview Strip */}
        <div className="flex md:hidden items-center justify-center gap-6 pt-2">
          {[current.leftPreview, current.rightPreview].map((preview, idx) => (
            <button
              key={`${current.slug}-${idx}`}
              type="button"
              onClick={() => onOpenProduct(preview.productId)}
              className="flex flex-col items-center"
            >
              <div className="w-[104px] aspect-[3/4] rounded-full overflow-hidden bg-[#ECEAE4] shadow-sm">
                <img
                  src={preview.image}
                  alt={`${current.slug} look`}
                  referrerPolicy="no-referrer"
                  style={{
                    objectPosition: preview.objectPosition ?? '50% 25%',
                    transform: `scale(${preview.scale ?? 1.05})`,
                  }}
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="mt-2 text-xs font-editorial tabular-nums text-[#171615]">
                $ {preview.price}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Subtle Scroll Cue */}
      <div className="pointer-events-none fixed bottom-16 left-1/2 -translate-x-1/2 hidden sm:flex items-center gap-3 text-[9px] tracking-[0.22em] uppercase text-[#8C8984]">
        <span>Scroll wheel</span>
        <span aria-hidden="true">·</span>
        <span>Click category to enter</span>
      </div>
    </section>
  );
}
