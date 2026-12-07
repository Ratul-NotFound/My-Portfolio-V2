'use client';

import { useRef, useEffect, useState } from 'react';

export default function SectionWrapper({ children, className = '', id = '', variant = 'deck-rise' }) {
  const sectionRef = useRef(null);
  const innerRef = useRef(null);
  const isHero = variant === 'hero' || variant === 'recede' || id === 'hero';
  const [inView, setInView] = useState(isHero);

  useEffect(() => {
    const el = innerRef.current;
    if (isHero || !el || typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.02, rootMargin: '140px' }
    );

    observer.observe(el);
    return () => {
      if (el) observer.unobserve(el);
      observer.disconnect();
    };
  }, [isHero]);

  return (
    <section
      ref={sectionRef}
      id={id}
      className={`relative w-full min-h-screen flex flex-col justify-center items-center ${className}`}
      style={{
        overflowX: 'clip',
        paddingTop: isHero
          ? 'clamp(4.25rem, 4vh + 2.5rem, 5.75rem)'
          : 'var(--section-py)',
        paddingBottom: isHero
          ? 'clamp(1.5rem, 3vh, 3.5rem)'
          : 'var(--section-py)',
      }}
    >
      <div
        ref={innerRef}
        className={[
          'h-full flex flex-col justify-center items-center relative z-10 w-full overflow-visible',
          isHero ? 'variant-hero' : `section-reveal-wrap ${inView ? 'in-view' : ''}`,
        ].join(' ')}
        style={
          isHero
            ? undefined
            : {
                maxWidth: 'var(--container-max)',
                width: '100%',
                paddingLeft: 'var(--section-px)',
                paddingRight: 'var(--section-px)',
              }
        }
      >
        {children}
      </div>
    </section>
  );
}
