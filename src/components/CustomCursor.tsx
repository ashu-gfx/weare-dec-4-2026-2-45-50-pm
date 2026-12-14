import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

export function CustomCursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string>('');
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const isFine = window.matchMedia('(pointer: fine)').matches;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isFine) return;
    setEnabled(true);

    const ring = ringRef.current;
    if (!ring) return;

    const xTo = gsap.quickTo(ring, 'x', { duration: prefersReduced ? 0.01 : 0.22, ease: 'power3.out' });
    const yTo = gsap.quickTo(ring, 'y', { duration: prefersReduced ? 0.01 : 0.22, ease: 'power3.out' });

    const onMove = (e: PointerEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);

      const target = (e.target as HTMLElement | null)?.closest('[data-cursor]') as HTMLElement | null;
      const nextLabel = target?.getAttribute('data-cursor') ?? '';
      setLabel((prev) => (prev === nextLabel ? prev : nextLabel));
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  if (!enabled) return null;

  const isExpanded = Boolean(label);

  return (
    <div
      ref={ringRef}
      aria-hidden="true"
      className={`pointer-events-none fixed top-0 left-0 z-50 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#171615]/75 flex items-center justify-center transition-[width,height,background-color] duration-200 ease-out ${
        isExpanded ? 'w-14 h-14 bg-[#F6F5F2]/85' : 'w-7 h-7 bg-transparent'
      }`}
    >
      {label && (
        <span className="text-[8px] font-medium tracking-[0.18em] uppercase text-[#171615] select-none">
          {label}
        </span>
      )}
    </div>
  );
}
