'use client';

import React, { useEffect, useRef, useCallback } from 'react';
import Lenis from 'lenis';
import './ScrollStack.css';

export const ScrollStackItem = ({ children, itemClassName = '' }) => (
  <div className={`scroll-stack-card ${itemClassName}`.trim()}>{children}</div>
);

const ScrollStack = ({
  children,
  className = '',
  itemDistance = 100,
  itemScale = 0.03,
  itemStackDistance = 30,
  stackPosition = '20%',
  scaleEndPosition = '10%',
  baseScale = 0.85,
  rotationAmount = 0,
  blurAmount = 0,
  useWindowScroll = false,
  duration = 0.6,
  wheelMultiplier = 1.4,
  touchMultiplier = 1.6,
  onStackComplete
}) => {
  const scrollerRef = useRef(null);
  const stackCompletedRef = useRef(false);
  const animationFrameRef = useRef(null);
  const idleTimerRef = useRef(null);
  const lenisRef = useRef(null);
  const cardsRef = useRef([]);
  const cardOffsetsRef = useRef([]);
  const lastTransformsRef = useRef(new Map());
  const isUpdatingRef = useRef(false);

  const calculateProgress = useCallback((scrollTop, start, end) => {
    if (end <= start) return scrollTop >= start ? 1 : 0;
    if (scrollTop < start) return 0;
    if (scrollTop > end) return 1;
    return (scrollTop - start) / (end - start);
  }, []);

  const parsePercentage = useCallback((value, containerHeight) => {
    if (typeof value === 'string' && value.includes('%')) {
      return (parseFloat(value) / 100) * containerHeight;
    }
    return parseFloat(value);
  }, []);

  const measureCardOffsets = useCallback(() => {
    cardOffsetsRef.current = cardsRef.current.map((card) => {
      if (!card) return 0;
      if (useWindowScroll) {
        return card.getBoundingClientRect().top + window.scrollY;
      }
      return card.offsetTop;
    });
  }, [useWindowScroll]);

  const getScrollData = useCallback(() => {
    if (useWindowScroll) {
      return {
        scrollTop: window.scrollY,
        containerHeight: window.innerHeight,
        maxScroll: Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
      };
    }
    const scroller = scrollerRef.current;
    const containerHeight = scroller ? scroller.clientHeight : window.innerHeight;
    const scrollHeight = scroller ? scroller.scrollHeight : 0;
    return {
      scrollTop: scroller ? scroller.scrollTop : 0,
      containerHeight,
      maxScroll: Math.max(0, scrollHeight - containerHeight)
    };
  }, [useWindowScroll]);

  const updateCardTransforms = useCallback(() => {
    if (!cardsRef.current.length || isUpdatingRef.current) return;
    isUpdatingRef.current = true;

    const { scrollTop, containerHeight, maxScroll } = getScrollData();
    const stackPositionPx = parsePercentage(stackPosition, containerHeight);
    const scaleEndPositionPx = parsePercentage(scaleEndPosition, containerHeight);

    let topCardIndex = 0;
    if (blurAmount) {
      for (let j = 0; j < cardsRef.current.length; j++) {
        const jCardTop = cardOffsetsRef.current[j] ?? 0;
        const jTriggerStart = jCardTop - stackPositionPx - itemStackDistance * j;
        if (scrollTop >= jTriggerStart) {
          topCardIndex = j;
        }
      }
    }

    cardsRef.current.forEach((card, i) => {
      if (!card) return;

      const cardTop = cardOffsetsRef.current[i] ?? 0;
      const triggerStart = cardTop - stackPositionPx - itemStackDistance * i;
      const triggerEnd = cardTop - scaleEndPositionPx;
      const pinStart = triggerStart;
      const pinEnd = Math.max(pinStart + 50, maxScroll);

      const scaleProgress = calculateProgress(scrollTop, triggerStart, triggerEnd);
      const targetScale = baseScale + i * itemScale;
      const scale = 1 - scaleProgress * (1 - targetScale);
      const rotation = rotationAmount ? i * rotationAmount * scaleProgress : 0;

      let blur = 0;
      if (blurAmount && i < topCardIndex) {
        blur = Math.max(0, (topCardIndex - i) * blurAmount);
      }

      let translateY = 0;
      if (scrollTop >= pinStart && scrollTop <= pinEnd) {
        translateY = scrollTop - cardTop + stackPositionPx + itemStackDistance * i;
      } else if (scrollTop > pinEnd) {
        translateY = pinEnd - cardTop + stackPositionPx + itemStackDistance * i;
      }

      const newTransform = {
        translateY: Math.round(translateY * 100) / 100,
        scale: Math.round(scale * 1000) / 1000,
        rotation: Math.round(rotation * 100) / 100,
        blur: Math.round(blur * 100) / 100
      };

      const lastTransform = lastTransformsRef.current.get(i);
      const hasChanged =
        !lastTransform ||
        Math.abs(lastTransform.translateY - newTransform.translateY) > 0.1 ||
        Math.abs(lastTransform.scale - newTransform.scale) > 0.001 ||
        Math.abs(lastTransform.rotation - newTransform.rotation) > 0.1 ||
        Math.abs(lastTransform.blur - newTransform.blur) > 0.1;

      if (hasChanged) {
        card.style.transform = `translate3d(0, ${newTransform.translateY}px, 0) scale(${newTransform.scale}) rotate(${newTransform.rotation}deg)`;
        card.style.filter = newTransform.blur > 0 ? `blur(${newTransform.blur}px)` : '';
        lastTransformsRef.current.set(i, newTransform);
      }

      if (i === cardsRef.current.length - 1) {
        const isInView = scrollTop >= pinStart;
        if (isInView && !stackCompletedRef.current) {
          stackCompletedRef.current = true;
          onStackComplete?.();
        } else if (!isInView && stackCompletedRef.current) {
          stackCompletedRef.current = false;
        }
      }
    });

    isUpdatingRef.current = false;
  }, [
    itemScale,
    itemStackDistance,
    stackPosition,
    scaleEndPosition,
    baseScale,
    rotationAmount,
    blurAmount,
    onStackComplete,
    calculateProgress,
    parsePercentage,
    getScrollData
  ]);

  const stopRaf = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
  }, []);

  const kickRaf = useCallback(() => {
    clearTimeout(idleTimerRef.current);
    idleTimerRef.current = setTimeout(() => {
      stopRaf();
    }, 900);

    if (!animationFrameRef.current && lenisRef.current) {
      const raf = (time) => {
        lenisRef.current?.raf(time);
        if (animationFrameRef.current !== null) {
          animationFrameRef.current = requestAnimationFrame(raf);
        }
      };
      animationFrameRef.current = requestAnimationFrame(raf);
    }
  }, [stopRaf]);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller && !useWindowScroll) return;

    const cards = Array.from(
      useWindowScroll
        ? document.querySelectorAll('.scroll-stack-card')
        : scroller.querySelectorAll('.scroll-stack-card')
    );

    cardsRef.current = cards;
    const transformsCache = lastTransformsRef.current;
    transformsCache.clear();

    cards.forEach((card, i) => {
      card.style.marginBottom = i < cards.length - 1 ? `${itemDistance}px` : '0px';
      card.style.transformOrigin = 'top center';
      card.style.backfaceVisibility = 'hidden';
      card.style.transform = 'translate3d(0, 0, 0)';
    });

    if (scroller && !useWindowScroll) {
      scroller.scrollTop = 0;
    }

    measureCardOffsets();

    if (lenisRef.current) {
      lenisRef.current.destroy();
    }

    const lenis = useWindowScroll
      ? new Lenis({
          duration: 1.0,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true,
          touchMultiplier: 1.5,
          infinite: false,
          wheelMultiplier: 1,
          lerp: 0.12,
        })
      : new Lenis({
          wrapper: scroller,
          content: scroller.querySelector('.scroll-stack-inner'),
          duration,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true,
          touchMultiplier,
          infinite: false,
          normalizeWheel: true,
          wheelMultiplier,
          lerp: 0.15,
          syncTouch: false,
        });

    lenis.on('scroll', updateCardTransforms);
    lenisRef.current = lenis;
    updateCardTransforms();

    const target = useWindowScroll ? window : scroller;
    target.addEventListener('wheel', kickRaf, { passive: true });
    target.addEventListener('touchstart', kickRaf, { passive: true });
    target.addEventListener('scroll', kickRaf, { passive: true });

    const onResize = () => {
      measureCardOffsets();
      updateCardTransforms();
    };
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      target.removeEventListener('wheel', kickRaf);
      target.removeEventListener('touchstart', kickRaf);
      target.removeEventListener('scroll', kickRaf);
      window.removeEventListener('resize', onResize);
      clearTimeout(idleTimerRef.current);
      stopRaf();
      lenis.destroy();
      lenisRef.current = null;
      stackCompletedRef.current = false;
      cardsRef.current = [];
      transformsCache.clear();
      isUpdatingRef.current = false;
    };
  }, [
    children,
    itemDistance,
    useWindowScroll,
    duration,
    touchMultiplier,
    wheelMultiplier,
    measureCardOffsets,
    updateCardTransforms,
    kickRaf,
    stopRaf
  ]);

  // Pass wheel scroll cleanly to window only when stack reaches top or bottom boundary
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || useWindowScroll) return;

    const handleWheelPassThrough = (e) => {
      const atBottom = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 4;
      const atTop = scroller.scrollTop <= 2;

      if ((atBottom && e.deltaY > 0) || (atTop && e.deltaY < 0)) {
        window.scrollBy({ top: e.deltaY, behavior: 'auto' });
      }
    };

    scroller.addEventListener('wheel', handleWheelPassThrough, { passive: true });
    return () => {
      scroller.removeEventListener('wheel', handleWheelPassThrough);
    };
  }, [useWindowScroll]);

  return (
    <div className={`scroll-stack-scroller ${className}`.trim()} ref={scrollerRef}>
      <div className="scroll-stack-inner">
        {children}
        <div className="scroll-stack-end" />
      </div>
    </div>
  );
};

export default ScrollStack;
