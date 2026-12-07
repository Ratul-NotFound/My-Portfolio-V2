'use client';

import { useEffect, useRef } from 'react';

export default function ScrollProgress() {
  const topBarRef = useRef(null);
  const sideBarRef = useRef(null);

  useEffect(() => {
    let rafId = null;

    const update = () => {
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const docH = (document.documentElement.scrollHeight || document.body.scrollHeight) - window.innerHeight;
      const progress = docH > 0 ? Math.min(1, Math.max(0, scrollY / docH)) : 0;

      if (topBarRef.current) {
        topBarRef.current.style.transform = `scaleX(${progress})`;
      }
      if (sideBarRef.current) {
        sideBarRef.current.style.transform = `scaleY(${Math.max(0.05, progress)})`;
      }
    };

    const scheduleUpdate = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        update();
        rafId = null;
      });
    };

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    let resizeObserver = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(scheduleUpdate);
      resizeObserver.observe(document.documentElement);
    }

    update();

    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      resizeObserver?.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      {/* Top Reading Progress Bar (z-[60] stays visible above Navbar) */}
      <div
        suppressHydrationWarning
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[2.5px] z-[60] pointer-events-none origin-left"
        style={{ background: 'transparent' }}
      >
        <div
          ref={topBarRef}
          className="w-full h-full origin-left transform-gpu"
          style={{
            transform: 'scaleX(0)',
            backgroundColor: 'var(--color-accent)',
            boxShadow: '0 0 10px var(--color-accent)',
          }}
        />
      </div>

      {/* Floating Side Track Scroll Indicator */}
      <div
        suppressHydrationWarning
        aria-hidden="true"
        className="fixed right-3.5 top-1/2 -translate-y-1/2 w-1.5 h-24 rounded-full backdrop-blur-md z-40 hidden sm:block pointer-events-none p-0.5 overflow-hidden shadow-lg"
        style={{
          background: 'var(--color-surface-2)',
          border: '1px solid var(--color-border)',
        }}
      >
        <div
          ref={sideBarRef}
          className="w-full h-full rounded-full origin-top transform-gpu"
          style={{
            transform: 'scaleY(0.05)',
            backgroundColor: 'var(--color-accent)',
            boxShadow: '0 0 8px var(--color-accent)',
          }}
        />
      </div>
    </>
  );
}
