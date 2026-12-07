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
    let alreadySeen = false;
    try {
      alreadySeen = sessionStorage.getItem('portfolio_intro_seen') === '1';
    } catch {
      alreadySeen = false;
    }

    if (prefersReducedMotion || alreadySeen) {
      setIsVisible(false);
      onDoneRef.current?.();
      return;
    }

    const tiles = tilesRef.current.filter(Boolean);
    if (!tiles.length) {
      setIsVisible(false);
      return;
    }

    try {
      sessionStorage.setItem('portfolio_intro_seen', '1');
    } catch {
      // ignore storage access issues
    }

    const tl = gsap.timeline({
      onComplete: () => {
        setIsVisible(false);
        onDoneRef.current?.();
      }
    });

    tl.to(textRef.current, {
      opacity: 0,
      scale: 0.94,
      duration: 0.16,
      ease: 'power2.in',
      delay: 0.08
    });

    tl.to(tiles, {
      xPercent: -105,
      duration: 0.36,
      ease: 'power3.inOut',
      stagger: 0.025
    });

    const safetyTimer = setTimeout(() => {
      setIsVisible(false);
      onDoneRef.current?.();
    }, 800);

    return () => {
      tl.kill();
      clearTimeout(safetyTimer);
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
          </div>
        ))}
      </div>

      {/* Center Title Capsule */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
        <div
          ref={textRef}
          className="font-mono text-xs uppercase tracking-[0.3em] font-bold px-6 py-3 rounded-2xl flex items-center gap-2.5 shadow-card"
          style={{
            background: 'var(--glass-bg)',
            border: '1px solid var(--color-border-accent)',
            color: 'var(--color-accent)',
            backdropFilter: 'blur(16px)',
          }}
        >
          <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: 'var(--color-accent)' }} />
          <span>MAHMUD HASAN RATUL</span>
        </div>
      </div>
    </div>
  );
}
