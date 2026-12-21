'use client';

import { useRef, useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';

interface HorizontalScrollerProps {
  children: React.ReactNode;
  title?: string;
  /** Lien « Voir tout » affiché à droite du titre */
  viewAllHref?: string;
  className?: string;
  gap?: 'sm' | 'md' | 'lg';
}

const GAP_CLASSES = { sm: 'gap-2', md: 'gap-3 sm:gap-4', lg: 'gap-4 sm:gap-5' } as const;

/** Élément de carrousel : largeur fixe + alignement « snap » */
export function ScrollItem({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`snap-start shrink-0 w-[44vw] min-w-[150px] max-w-[220px] sm:w-[200px] ${className}`}>
      {children}
    </div>
  );
}

export default function HorizontalScroller({
  children,
  title,
  viewAllHref,
  className = '',
  gap = 'md',
}: HorizontalScrollerProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 0);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 1);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    checkScroll();
    el.addEventListener('scroll', checkScroll, { passive: true });
    window.addEventListener('resize', checkScroll);
    return () => {
      el.removeEventListener('scroll', checkScroll);
      window.removeEventListener('resize', checkScroll);
    };
  }, [checkScroll, children]);

  const scroll = (direction: 'left' | 'right') => {
    const el = scrollRef.current;
    if (!el) return;
    const amount = el.clientWidth * 0.8;
    el.scrollBy({ left: direction === 'left' ? -amount : amount, behavior: 'smooth' });
  };

  return (
    <div className={`relative py-8 sm:py-10 ${className}`}>
      {(title || viewAllHref) && (
        <div className="flex items-end justify-between gap-4 mb-4 sm:mb-5 px-4 sm:px-6 container mx-auto">
          {title && (
            <h2 className="text-xl sm:text-2xl font-bold theme-text">{title}</h2>
          )}
          {viewAllHref && (
            <Link
              href={viewAllHref}
              className="inline-flex items-center gap-1 text-sm font-semibold theme-text-accent hover:underline underline-offset-4 shrink-0"
            >
              Voir tout <ArrowRight size={16} aria-hidden="true" />
            </Link>
          )}
        </div>
      )}

      <div className="relative group container mx-auto">
        {canScrollLeft && (
          <button
            type="button"
            onClick={() => scroll('left')}
            className="hidden lg:flex absolute left-2 top-1/2 -translate-y-1/2 z-10 w-10 h-10 items-center justify-center rounded-full bg-surface text-fg border border-line shadow-[var(--shadow-card)] hover:bg-subtle transition-all opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
            aria-label="Défiler vers la gauche"
          >
            <ChevronLeft size={24} aria-hidden="true" />
          </button>
        )}

        <div
          ref={scrollRef}
          className={`flex ${GAP_CLASSES[gap]} overflow-x-auto snap-x snap-mandatory scroll-smooth scrollbar-hide px-4 sm:px-6 pb-2`}
        >
          {children}
        </div>

        {canScrollRight && (
          <button
            type="button"
            onClick={() => scroll('right')}
            className="hidden lg:flex absolute right-2 top-1/2 -translate-y-1/2 z-10 w-10 h-10 items-center justify-center rounded-full bg-surface text-fg border border-line shadow-[var(--shadow-card)] hover:bg-subtle transition-all opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
            aria-label="Défiler vers la droite"
          >
            <ChevronRight size={24} aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
