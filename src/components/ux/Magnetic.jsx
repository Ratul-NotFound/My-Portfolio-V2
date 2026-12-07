'use client';

import { useRef, useCallback, useEffect } from 'react';

export default function Magnetic({ children, distance = 0.28, className = '' }) {
  const wrapRef = useRef(null);
  const rafRef = useRef(null);
  const canHoverRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const check = () => {
      const fine = window.matchMedia?.('(pointer: fine)').matches;
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      canHoverRef.current = Boolean(fine && !reduced);
    };
    check();
    window.addEventListener('resize', check, { passive: true });
    return () => {
      window.removeEventListener('resize', check);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleMouseMove = useCallback((e) => {
    const el = wrapRef.current;
    if (!el || !canHoverRef.current) return;

    const clientX = e.clientX;
    const clientY = e.clientY;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const { left, top, width, height } = el.getBoundingClientRect();
      const x = (clientX - (left + width / 2)) * distance;
      const y = (clientY - (top + height / 2)) * distance;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    });
  }, [distance]);

  const handleMouseLeave = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    const el = wrapRef.current;
    if (el) el.style.transform = 'translate3d(0px, 0px, 0)';
  }, []);

  return (
    <div
      ref={wrapRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`inline-block ${className}`}
      style={{
        transition: 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      {children}
    </div>
  );
}
