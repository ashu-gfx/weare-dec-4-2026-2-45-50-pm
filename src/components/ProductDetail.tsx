import { useEffect, useId, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowLeft, Box } from 'lucide-react';
import type { ProductItem } from '../data/catalog';
import { Garment3DViewer } from '../three/Garment3DViewer';

interface ProductDetailProps {
  product: ProductItem;
  isSaved: boolean;
  onToggleSave: (productId: string) => void;
  onAddToCart: (product: ProductItem, size: string, colorName: string) => void;
  onBack: () => void;
}

export function ProductDetail({
  product,
  isSaved,
  onToggleSave,
  onAddToCart,
  onBack,
}: ProductDetailProps) {
  const [selectedSize, setSelectedSize] = useState<string>(
    product.sizes.includes('UK 8') ? 'UK 8' : product.sizes[0] ?? 'ONE SIZE',
  );
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [activeAngleId, setActiveAngleId] = useState<string>(product.angles[0]?.id ?? 'front');
  const [justAdded, setJustAdded] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const arcRef = useRef<SVGSVGElement>(null);
  const leftColRef = useRef<HTMLDivElement>(null);
  const rightColRef = useRef<HTMLDivElement>(null);

  const arcPathId = useId().replace(/:/g, '');

  useEffect(() => {
    setSelectedSize(product.sizes.includes('UK 8') ? 'UK 8' : product.sizes[0] ?? 'ONE SIZE');
    setSelectedColorIdx(0);
    setActiveAngleId(product.angles[0]?.id ?? 'front');
    setJustAdded(false);
  }, [product]);

  // GSAP morphing entrance replicating the video PDP reveal
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      if (heroRef.current) {
        gsap.fromTo(
          heroRef.current,
          { scale: 0.88, opacity: 0, y: 24 },
          { scale: 1, opacity: 1, y: 0, duration: 0.75, ease: 'power3.out' },
        );
      }
      if (arcRef.current) {
        gsap.fromTo(
          arcRef.current,
          { scale: 0.88, opacity: 0, y: 24 },
          { scale: 1, opacity: 1, y: 0, duration: 0.75, ease: 'power3.out' },
        );
      }
      if (leftColRef.current && rightColRef.current) {
        gsap.fromTo(
          [leftColRef.current, rightColRef.current],
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.7, stagger: 0.08, ease: 'power3.out', delay: 0.18 },
        );
      }
    }, rootRef);

    return () => ctx.revert();
  }, [product.id]);

  const activeAngle = product.angles.find((a) => a.id === activeAngleId) ?? product.angles[0];
  const activeColor = product.colors[selectedColorIdx] ?? product.colors[0];

  const handleAdd = () => {
    onAddToCart(product, selectedSize, activeColor?.name ?? 'Default');
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <section
      ref={rootRef}
      aria-label={`${product.designer} ${product.title}`}
      className="relative z-10 min-h-[100dvh] w-full pt-28 sm:pt-32 pb-16 px-5 sm:px-9 flex flex-col justify-between"
    >
      <div className="max-w-[1380px] w-full mx-auto grid grid-cols-1 lg:grid-cols-[270px_1fr_270px] xl:grid-cols-[310px_1fr_310px] items-center gap-10 lg:gap-6 my-auto">
        {/* Left Column: Price, Actions, Sizes, Colors, The Look */}
        <div
          ref={leftColRef}
          className="order-2 lg:order-1 flex flex-col items-start text-left space-y-6 lg:pr-4"
        >
          <div>
            <button
              type="button"
              onClick={onBack}
              className="mb-4 inline-flex items-center gap-1.5 text-[10px] tracking-[0.2em] uppercase text-[#8C8984] hover:text-[#171615] transition-colors"
            >
              <ArrowLeft className="w-3 h-3" />
              <span>Back to {product.category}</span>
            </button>

            <div className="flex items-baseline gap-3 font-sans tabular-nums">
              <span className="text-2xl sm:text-[28px] font-normal tracking-tight text-[#171615]">
                ${product.price}
              </span>
              {product.originalPrice && (
                <span className="text-sm text-[#8C8984] line-through">${product.originalPrice}</span>
              )}
            </div>

            <div className="mt-3 flex items-center gap-6">
              <button
                type="button"
                onClick={handleAdd}
                data-cursor="ADD"
                className="min-h-[38px] text-[10px] sm:text-[11px] font-medium tracking-[0.18em] uppercase text-[#171615] border-b border-[#171615] pb-0.5 hover:opacity-65 transition-opacity whitespace-nowrap"
              >
                {justAdded ? 'ADDED TO BAG' : 'ADD TO CART'}
              </button>
              <button
                type="button"
                onClick={() => onToggleSave(product.id)}
                className="min-h-[38px] text-[10px] sm:text-[11px] tracking-[0.18em] uppercase text-[#8C8984] hover:text-[#171615] transition-colors whitespace-nowrap"
              >
                {isSaved ? 'SAVED' : 'SAVE'}
              </button>
            </div>
          </div>

          {/* Sizes */}
          <div className="w-full">
            <div className="text-[10px] tracking-[0.12em] text-[#8C8984] mb-2.5 lowercase">
              sizes
            </div>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2">
              {product.sizes.map((size) => {
                const isSelected = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`text-[10px] sm:text-[11px] tracking-[0.08em] uppercase transition-all whitespace-nowrap rounded-full ${
                      isSelected
                        ? 'border border-[#171615] px-2.5 py-0.5 text-[#171615] font-medium'
                        : 'px-1.5 py-0.5 text-[#8C8984] hover:text-[#171615] border border-transparent'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Colors */}
          <div className="w-full">
            <div className="text-[10px] tracking-[0.12em] text-[#8C8984] mb-2.5 lowercase flex items-center gap-2">
              <span>colors</span>
              <span className="text-[#171615]/70">· {activeColor?.name}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              {product.colors.map((color, idx) => {
                const isActive = idx === selectedColorIdx;
                return (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() => setSelectedColorIdx(idx)}
                    aria-label={`Select color ${color.name}`}
                    className={`w-4 h-4 rounded-full transition-transform duration-200 ${
                      isActive
                        ? 'ring-1 ring-offset-2 ring-offset-[#F6F5F2] ring-[#171615] scale-110'
                        : 'opacity-80 hover:opacity-100 border border-[#171615]/15'
                    }`}
                    style={{ backgroundColor: color.hex }}
                  />
                );
              })}
            </div>
          </div>

          {/* The Look */}
          <div className="w-full max-w-[290px]">
            <div className="text-[10px] tracking-[0.12em] text-[#8C8984] mb-2 lowercase">
              the look
            </div>
            <p className="text-[11px] sm:text-xs leading-[1.65] text-[#171615]/85">
              {product.theLook}
            </p>
          </div>
        </div>

        {/* Center Focal Anchor: Arched Studio Portal + Border-Following Curved Serif Typography */}
        <div className="order-1 lg:order-2 relative flex items-center justify-center py-8 sm:py-10">
          <div className="relative w-[270px] sm:w-[340px] md:w-[380px] xl:w-[410px] aspect-[400/450] flex items-center justify-center">
            {/* Curved Circular Title Typography locked to exact image border */}
            <svg
              ref={arcRef}
              viewBox="0 0 400 450"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-full h-full overflow-visible z-20"
            >
              <defs>
                <path
                  id={arcPathId}
                  d="M -10, 390 L -10, 200 A 210, 210 0 1, 1 410, 200 L 410, 390"
                />
              </defs>
              <text
                fill="#171615"
                className="font-editorial uppercase"
                style={{ fontSize: '30px', letterSpacing: '0.11em', fontWeight: 300 }}
              >
                <textPath href={`#${arcPathId}`} startOffset="50%" textAnchor="middle">
                  {product.title}
                </textPath>
              </text>
            </svg>

            {/* Inner Arch Portal */}
            <div
              ref={heroRef}
              className="relative w-full h-full rounded-t-full rounded-b-none overflow-hidden bg-[#ECEAE4] shadow-[0_24px_64px_rgba(23,22,21,0.08)]"
            >
              {activeAngle?.type === '3d' ? (
                <Garment3DViewer
                  modelType={product.modelType}
                  accentColor={activeColor?.hex ?? '#B99E7E'}
                />
              ) : (
                <img
                  src={activeAngle?.image ?? product.image}
                  alt={`${product.designer} ${product.title} — ${activeAngle?.label ?? 'Front'}`}
                  referrerPolicy="no-referrer"
                  style={{
                    objectPosition: activeAngle?.objectPosition ?? product.objectPosition ?? '50% 20%',
                    transform: `scale(${activeAngle?.scale ?? product.imageScale ?? 1.05})`,
                  }}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out"
                />
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Oval Angle Thumbnails + 3D Toggle, Product Code, About, Washing */}
        <div
          ref={rightColRef}
          className="order-3 flex flex-col items-start lg:items-end text-left lg:text-right space-y-6 lg:pl-4"
        >
          {/* Oval Angle Thumbnails + Interactive 3D Button */}
          <div className="flex flex-wrap items-center lg:justify-end gap-2.5 sm:gap-3">
            {product.angles.map((angle) => {
              const isActive = angle.id === activeAngle?.id;
              return (
                <button
                  key={angle.id}
                  type="button"
                  onClick={() => setActiveAngleId(angle.id)}
                  data-cursor={angle.type === '3d' ? '3D' : 'ANGLE'}
                  aria-label={`View ${angle.label}`}
                  className={`relative w-9 sm:w-10 aspect-[3/4.1] rounded-full overflow-hidden transition-all duration-200 flex items-center justify-center ${
                    isActive
                      ? 'ring-1 ring-offset-2 ring-offset-[#F6F5F2] ring-[#171615] scale-105'
                      : 'opacity-70 hover:opacity-100 border border-[#171615]/15'
                  } bg-[#ECEAE4]`}
                >
                  {angle.type === '3d' ? (
                    <div className="flex flex-col items-center justify-center gap-0.5 text-[#171615]">
                      <Box className="w-3.5 h-3.5 stroke-[1.5]" />
                      <span className="text-[8px] font-medium tracking-[0.12em]">3D</span>
                    </div>
                  ) : (
                    <img
                      src={angle.image ?? product.image}
                      alt={angle.label}
                      referrerPolicy="no-referrer"
                      style={{
                        objectPosition: angle.objectPosition ?? '50% 20%',
                        transform: `scale(${angle.scale ?? 1.05})`,
                      }}
                      className="w-full h-full object-cover"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Product Code */}
          <div className="w-full max-w-[240px] flex items-baseline justify-between gap-4 border-t border-[#171615]/10 pt-4">
            <span className="text-[10px] tracking-[0.12em] text-[#8C8984] lowercase">
              product code
            </span>
            <span className="text-xs font-medium tabular-nums tracking-[0.06em] text-[#171615]">
              {product.productCode}
            </span>
          </div>

          {/* About */}
          <div className="w-full max-w-[240px]">
            <div className="text-[10px] tracking-[0.12em] text-[#8C8984] mb-1.5 lowercase">
              about
            </div>
            <div className="space-y-0.5 text-xs text-[#171615]/90">
              {product.about.map((line) => (
                <div key={line}>{line}</div>
              ))}
            </div>
          </div>

          {/* Washing Instructions */}
          <div className="w-full max-w-[240px]">
            <div className="text-[10px] tracking-[0.12em] text-[#8C8984] mb-1.5 lowercase">
              washing instructions
            </div>
            <div className="text-xs text-[#171615]/90">{product.washing}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
