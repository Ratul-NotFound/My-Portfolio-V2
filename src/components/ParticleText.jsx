'use client';
import { useRef, useEffect } from 'react';

export default function ParticleText({
  text = 'Mahmud Hasan Ratul',
  particleSize = 2,
  density = 4,
  color = '#f4efe6',
  highlightColor = '#38bdf8',
  scatter = 150,
  gatherDuration = 1400,
  stagger = 300,
  pointerRepel = 40,
  repelRadius = 100,
  idleDrift = 0.5,
  fontSize = 'clamp(2.5rem, 7vw, 6rem)',
  fontWeight = 800,
  fontFamily = 'Inter, sans-serif',
  glow = true,
  className = ''
}) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    let animationFrameId = null;
    let particles = [];
    const mouse = { x: -9999, y: -9999, isOver: false };
    let startTime = Date.now();
    let isVisible = true;
    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const calculateFontSize = (width) => {
      if (typeof fontSize === 'number') return fontSize;
      if (width < 640) return Math.min(width / 6.5, 48);
      if (width < 1024) return Math.min(width / 8, 72);
      return Math.min(width / 9, 96);
    };

    const drawStaticText = (width, height) => {
      ctx.clearRect(0, 0, width, height);
      ctx.font = `${fontWeight} ${calculateFontSize(width)}px ${fontFamily}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = color;
      ctx.fillText(text, width / 2, height / 2);
    };

    const initParticles = (width, height) => {
      if (prefersReducedMotion) {
        drawStaticText(width, height);
        return;
      }

      ctx.clearRect(0, 0, width, height);
      ctx.font = `${fontWeight} ${calculateFontSize(width)}px ${fontFamily}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(text, width / 2, height / 2);

      const imageData = ctx.getImageData(0, 0, width, height);
      const data = imageData.data;
      ctx.clearRect(0, 0, width, height);

      particles = [];
      const step = Math.max(2, Math.floor(density));

      for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
          const index = (y * width + x) * 4;
          if (data[index + 3] > 128) {
            const angle = Math.random() * Math.PI * 2;
            const dist = Math.random() * scatter + 20;
            const startX = x + Math.cos(angle) * dist;
            const startY = y + Math.sin(angle) * dist;

            particles.push({
              targetX: x,
              targetY: y,
              x: startX,
              y: startY,
              startX,
              startY,
              vx: 0,
              vy: 0,
              delay: Math.random() * stagger,
              isHighlight: Math.random() < 0.25,
              driftOffset: Math.random() * 100
            });
          }
        }
      }
      startTime = Date.now();
    };

    const handleResize = () => {
      const width = container.clientWidth;
      const height = container.clientHeight;
      if (width === 0 || height === 0) return;
      canvas.width = width;
      canvas.height = height;
      initParticles(width, height);
    };

    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.isOver = true;
    };

    const handleMouseLeave = () => {
      mouse.isOver = false;
      mouse.x = -9999;
      mouse.y = -9999;
    };

    const render = () => {
      if (!isVisible || document.hidden || prefersReducedMotion) {
        animationFrameId = null;
        return;
      }

      const now = Date.now();
      const width = canvas.width;
      const height = canvas.height;
      const elapsed = now - startTime;
      const timeSec = now * 0.002;

      ctx.clearRect(0, 0, width, height);

      // Batch standard and highlight paths separately to cut Canvas state thrashing
      const drawGroup = (isHighlightGroup, fillCol) => {
        ctx.fillStyle = fillCol;
        if (glow) {
          ctx.shadowBlur = 8;
          ctx.shadowColor = fillCol;
        }
        ctx.beginPath();
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          if (p.isHighlight !== isHighlightGroup) continue;

          if (elapsed > p.delay) {
            const progress = Math.min(1, (elapsed - p.delay) / gatherDuration);
            const easeProgress = 1 - Math.pow(1 - progress, 3);
            let destX = p.startX + (p.targetX - p.startX) * easeProgress;
            let destY = p.startY + (p.targetY - p.startY) * easeProgress;

            if (progress >= 1 && idleDrift > 0) {
              destX += Math.sin(timeSec + p.driftOffset) * idleDrift;
              destY += Math.cos(timeSec * 0.8 + p.driftOffset) * idleDrift;
            }

            if (mouse.isOver) {
              const dx = p.x - mouse.x;
              const dy = p.y - mouse.y;
              const dist = Math.sqrt(dx * dx + dy * dy);
              if (dist < repelRadius && dist > 0) {
                const force = (1 - dist / repelRadius) * pointerRepel;
                destX += (dx / dist) * force;
                destY += (dy / dist) * force;
              }
            }

            p.vx = (p.vx + (destX - p.x) * 0.15) * 0.75;
            p.vy = (p.vy + (destY - p.y) * 0.15) * 0.75;
            p.x += p.vx;
            p.y += p.vy;
          }

          ctx.moveTo(p.x + particleSize, p.y);
          ctx.arc(p.x, p.y, particleSize, 0, Math.PI * 2);
        }
        ctx.fill();
      };

      drawGroup(false, color);
      drawGroup(true, highlightColor);

      animationFrameId = requestAnimationFrame(render);
    };

    const startLoop = () => {
      if (!prefersReducedMotion && isVisible && !document.hidden && !animationFrameId) {
        animationFrameId = requestAnimationFrame(render);
      }
    };

    let io = null;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(
        ([entry]) => {
          isVisible = entry.isIntersecting;
          if (isVisible) startLoop();
        },
        { threshold: 0.05 }
      );
      io.observe(container);
    }

    const onVisChange = () => {
      if (!document.hidden && isVisible) startLoop();
    };

    container.addEventListener('mousemove', handleMouseMove, { passive: true });
    container.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('visibilitychange', onVisChange);

    handleResize();
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    startLoop();

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      io?.disconnect();
      resizeObserver.disconnect();
      container.removeEventListener('mousemove', handleMouseMove);
      container.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('visibilitychange', onVisChange);
    };
  }, [text, particleSize, density, color, highlightColor, scatter, gatherDuration, stagger, pointerRepel, repelRadius, idleDrift, fontSize, fontWeight, fontFamily, glow]);

  return (
    <div ref={containerRef} className={`relative w-full h-[180px] sm:h-[220px] lg:h-[260px] flex items-center justify-center overflow-hidden cursor-crosshair ${className}`}>
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
    </div>
  );
}
