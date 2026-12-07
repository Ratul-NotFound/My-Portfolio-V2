'use client';

import { useEffect, useRef, useState } from 'react';

export default function SmoothCursor() {
  const [isEnabled, setIsEnabled] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const ringRef = useRef(null);
  const dotRef = useRef(null);
  const mousePos = useRef({ x: -100, y: -100 });
  const ringPos = useRef({ x: -100, y: -100 });
  const rafId = useRef(null);
  const isMoving = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const evaluate = () => {
      const isFinePointer = window.matchMedia?.('(pointer: fine)').matches;
      const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const wideEnough = window.innerWidth > 768;
      setIsEnabled(Boolean(isFinePointer && !prefersReducedMotion && wideEnough));
    };

    evaluate();
    window.addEventListener('resize', evaluate, { passive: true });
    return () => window.removeEventListener('resize', evaluate);
  }, []);

  useEffect(() => {
    if (!isEnabled) return;

    const loop = () => {
      const ring = ringRef.current;
      const dot = dotRef.current;

      if (ring && dot) {
        dot.style.transform = `translate3d(${mousePos.current.x}px, ${mousePos.current.y}px, 0) translate(-50%, -50%)`;

        ringPos.current.x += (mousePos.current.x - ringPos.current.x) * 0.18;
        ringPos.current.y += (mousePos.current.y - ringPos.current.y) * 0.18;
        ring.style.transform = `translate3d(${ringPos.current.x}px, ${ringPos.current.y}px, 0) translate(-50%, -50%)`;
      }

      const dx = Math.abs(mousePos.current.x - ringPos.current.x);
      const dy = Math.abs(mousePos.current.y - ringPos.current.y);

      if (isMoving.current || dx > 0.15 || dy > 0.15) {
        rafId.current = requestAnimationFrame(loop);
      } else {
        rafId.current = null;
      }
    };

    let stopTimer = null;
    const handleMouseMove = (e) => {
      mousePos.current.x = e.clientX;
      mousePos.current.y = e.clientY;
      isMoving.current = true;
      setIsActive(true);

      if (!rafId.current) {
        rafId.current = requestAnimationFrame(loop);
      }
      clearTimeout(stopTimer);
      stopTimer = setTimeout(() => {
        isMoving.current = false;
      }, 100);
    };

    const handleLeave = () => {
      isMoving.current = false;
      setIsActive(false);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    window.addEventListener('blur', handleLeave);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleLeave);
      window.removeEventListener('blur', handleLeave);
      if (rafId.current) cancelAnimationFrame(rafId.current);
      clearTimeout(stopTimer);
    };
  }, [isEnabled]);

  if (!isEnabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9998] overflow-hidden transition-opacity duration-200"
      style={{ opacity: isActive ? 1 : 0 }}
    >
      {/* Outer Follower Aura Ring */}
      <div
        ref={ringRef}
        className="fixed top-0 left-0 w-7 h-7 rounded-full pointer-events-none transform-gpu"
        style={{
          border: '1px solid var(--color-border-accent)',
          background: 'rgb(var(--color-accent-rgb) / 0.08)',
          boxShadow: '0 0 12px var(--color-accent-glow)',
          transform: 'translate3d(-100px, -100px, 0)',
        }}
      />

      {/* Inner Glowing Cursor Dot */}
      <div
        ref={dotRef}
        className="fixed top-0 left-0 w-2 h-2 rounded-full pointer-events-none transform-gpu"
        style={{
          backgroundColor: 'var(--color-accent)',
          boxShadow: '0 0 8px var(--color-accent)',
          transform: 'translate3d(-100px, -100px, 0)',
        }}
      />
    </div>
  );
}
