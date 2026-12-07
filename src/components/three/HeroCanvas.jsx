'use client';
import { useRef, useMemo, useEffect, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useTheme } from '@/context/ThemeContext';

function ParticleNetwork({ count = 60, isLight = false, isPaused = false }) {
  const pointsRef = useRef();
  const geometryRef = useRef();
  const mouse = useRef({ x: 0, y: 0 });

  const [positions, colors] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);

    const color1 = new THREE.Color(isLight ? '#0f172a' : '#f4efe6');
    const color2 = new THREE.Color(isLight ? '#0284c7' : '#38bdf8');
    const color3 = new THREE.Color(isLight ? '#475569' : '#a39e93');

    for (let i = 0; i < count; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * 16;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 12;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 10;
      const mixColor = Math.random() < 0.4 ? color1 : (Math.random() < 0.7 ? color2 : color3);
      col[i * 3]     = mixColor.r;
      col[i * 3 + 1] = mixColor.g;
      col[i * 3 + 2] = mixColor.b;
    }
    return [pos, col];
  }, [count, isLight]);

  useEffect(() => {
    const handleMouseMove = (e) => {
      mouse.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.current.y = -(e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  useEffect(() => {
    const geom = geometryRef.current;
    return () => {
      geom?.dispose();
    };
  }, [count, isLight]);

  useFrame((_, delta) => {
    if (isPaused || !pointsRef.current) return;
    pointsRef.current.rotation.y += delta * 0.03;
    pointsRef.current.rotation.x += delta * 0.01;
    pointsRef.current.position.x += (mouse.current.x * 0.3 - pointsRef.current.position.x) * 0.04;
    pointsRef.current.position.y += (mouse.current.y * 0.3 - pointsRef.current.position.y) * 0.04;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry key={`${count}-${isLight}`} ref={geometryRef}>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-color"    count={count} array={colors}    itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.065} vertexColors transparent opacity={isLight ? 0.4 : 0.5} sizeAttenuation />
    </points>
  );
}

export default function HeroCanvas() {
  const { theme } = useTheme();
  const wrapRef = useRef(null);
  const [config, setConfig] = useState({ count: 48, dpr: [1, 1.5] });
  const [isActive, setIsActive] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    setReducedMotion(Boolean(reduced));

    const cores = navigator.hardwareConcurrency ?? 4;
    const mem   = navigator.deviceMemory    ?? 4;
    const w     = window.innerWidth;
    const isLow = cores <= 4 || mem <= 2;
    const isMid = !isLow && (cores <= 6 || mem <= 4);

    if (isLow)       setConfig({ count: w < 768 ? 20 : 30, dpr: [0.75, 1] });
    else if (isMid)  setConfig({ count: w < 768 ? 32 : 50, dpr: [1, 1.25] });
    else             setConfig({ count: w < 768 ? 42 : 72, dpr: [1, 1.5] });

    const el = wrapRef.current;
    let observer = null;
    if (el && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        ([entry]) => setIsActive(entry.isIntersecting && !document.hidden),
        { threshold: 0.05 }
      );
      observer.observe(el);
    }

    const onVisibility = () => {
      if (document.hidden) setIsActive(false);
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <div ref={wrapRef} className="absolute inset-0 pointer-events-none z-0 overflow-hidden opacity-50">
      <Canvas
        frameloop={isActive && !reducedMotion ? 'always' : 'demand'}
        camera={{ position: [0, 0, 8], fov: 60 }}
        dpr={config.dpr}
        gl={{
          antialias: false,
          alpha: true,
          powerPreference: 'high-performance',
          stencil: false,
          depth: false,
        }}
      >
        <ParticleNetwork
          count={config.count}
          isLight={theme === 'light'}
          isPaused={!isActive || reducedMotion}
        />
      </Canvas>
    </div>
  );
}
