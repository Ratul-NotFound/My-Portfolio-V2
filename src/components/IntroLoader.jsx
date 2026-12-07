'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';

export default function IntroLoader({ onDone }) {
  const [isVisible, setIsVisible] = useState(true);
  const tilesRef = useRef([]);
  const textRef = useRef(null);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setIsVisible(false);
      onDoneRef.current?.();
      return;
    }

    const tiles = tilesRef.current.filter(Boolean);
    if (!tiles.length) {
      setIsVisible(false);
      return;
    }

    document.body.style.overflow = 'hidden';

    const tl = gsap.timeline({
      onComplete: () => {
        setIsVisible(false);
        document.body.style.overflow = '';
        onDoneRef.current?.();
      }
    });

    // 1. Center wordmark scale & fade out
    tl.to(textRef.current, {
      opacity: 0,
      scale: 0.9,
      duration: 0.25,
      ease: 'power2.in',
      delay: 0.15
    });

    // 2. Crisp curtain wipe (completes at ~1.1s matching Hero delayChildren: 1.1)
    tl.to(tiles, {
      xPercent: -105,
      duration: 0.55,
      ease: 'power3.inOut',
      stagger: 0.04
    });

    const safetyTimer = setTimeout(() => {
      document.body.style.overflow = '';
    }, 1250);

    return () => {
      tl.kill();
      clearTimeout(safetyTimer);
      document.body.style.overflow = '';
    };
  }, []);

  if (!isVisible) return null;

  return (
    <div
      suppressHydrationWarning
      aria-hidden="true"
      className="fixed inset-0 z-[9999] pointer-events-none flex flex-col justify-between overflow-hidden"
    >
      {/* Curtain Tiles */}
      <div className="absolute inset-0 flex flex-col h-full w-full">
        {[0, 1, 2, 3, 4].map((idx) => (
          <div
            key={idx}
            ref={(el) => (tilesRef.current[idx] = el)}
            className="w-full flex-1 transform-gpu relative overflow-hidden"
            style={{
              backgroundColor: 'var(--color-bg)',
              borderBottom: '1px solid var(--color-border-accent)',
            }}
          >
            <div
              className="absolute inset-x-0 bottom-0 h-[1.5px] opacity-80"
              style={{ background: 'linear-gradient(to right, transparent, var(--color-accent), transparent)' }}
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(56,189,248,0.02) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.02) 1px, transparent 1px)',
                backgroundSize: '24px 24px',
              }}
            />
          </div>
        ))}
      </div>

      {/* Center Wordmark */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20 px-4">
        <div
          ref={textRef}
          className="font-mono text-xs sm:text-sm uppercase tracking-[0.35em] font-bold text-center"
          style={{ color: 'var(--color-text)' }}
        >
          MAHMUD HASAN <span style={{ color: 'var(--color-accent)' }}>RATUL</span>
        </div>
      </div>
    </div>
  );
}
