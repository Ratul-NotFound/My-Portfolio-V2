'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Award,
  Globe,
  Building,
  Flag,
  LayoutGrid,
  X,
  ChevronRight,
  ChevronLeft,
  Calendar,
  TrendingUp,
  ShieldCheck,
  ArrowUpRight,
  Play,
  Pause,
  Images
} from 'lucide-react';
import SectionWrapper from './SectionWrapper';
import SectionHeader from './SectionHeader';
import ModalPortal from './ui/ModalPortal';
import { activities as defaultPortfolioActivities } from '@/data/portfolio';
import { useSyncedPortfolioData } from '@/context/PortfolioContext';
import { sanitizeHref } from '@/lib/sanitize';

const categories = [
  { id: 'All', label: 'All', icon: LayoutGrid },
  { id: 'University Events', label: 'University', icon: Building },
  { id: 'National Events', label: 'National', icon: Flag },
  { id: 'International Events', label: 'International', icon: Globe }
];

const categoryIcons = {
  All: LayoutGrid,
  'University Events': Building,
  'National Events': Flag,
  'International Events': Globe
};

const padNum = (n) => String(n).padStart(2, '0');

export default function Activities({ activities: propActivities = defaultPortfolioActivities }) {
  const syncedData = useSyncedPortfolioData();
  const rawList = (syncedData?.activities && syncedData.activities.length > 0)
    ? syncedData.activities
    : propActivities;
  const list = Array.isArray(rawList) && rawList.length > 0 ? rawList : defaultPortfolioActivities;

  const [activeCategory, setActiveCategory] = useState('All');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isPlayingTour, setIsPlayingTour] = useState(false);
  const [inspectedAct, setInspectedAct] = useState(null);
  const [modalPhotoIdx, setModalPhotoIdx] = useState(0);

  const getActImages = (act) => {
    if (!act) return [];
    const imgs = [];
    if (act.img) imgs.push(sanitizeHref(act.img, '/cpc1.jpg'));
    if (act.image && !imgs.includes(act.image)) imgs.push(sanitizeHref(act.image, '/cpc1.jpg'));
    if (Array.isArray(act.gallery)) {
      act.gallery.forEach((u) => {
        const clean = sanitizeHref(u, '');
        if (clean && !imgs.includes(clean)) imgs.push(clean);
      });
    } else if (typeof act.gallery === 'string') {
      act.gallery.split('\n').map((s) => s.trim()).forEach((u) => {
        const clean = sanitizeHref(u, '');
        if (clean && !imgs.includes(clean)) imgs.push(clean);
      });
    }
    if (Array.isArray(act.images)) {
      act.images.forEach((u) => {
        const clean = sanitizeHref(u, '');
        if (clean && !imgs.includes(clean)) imgs.push(clean);
      });
    }
    return imgs.length > 0 ? imgs : ['/cpc1.jpg'];
  };

  // Exact category equality so "International Events" never matches "National Events"
  const matchesCategory = (actCat = '', filterId = 'All') => {
    if (filterId === 'All') return true;
    const normAct = actCat.toLowerCase().trim();
    const normFilter = filterId.toLowerCase().trim();
    return normAct === normFilter || normAct.replace(/ events$/, '') === normFilter.replace(/ events$/, '');
  };

  const filteredActivities = list.filter((act) => matchesCategory(act.category, activeCategory));
  const total = filteredActivities.length;
  const activeAct = filteredActivities[currentIndex] || filteredActivities[0] || list[0];
  const ActiveIcon = categoryIcons[activeAct?.category] || Award;

  const handleNext = useCallback(() => {
    if (total <= 1) return;
    setDirection(1);
    setCurrentIndex((prev) => (prev + 1) % total);
  }, [total]);

  const handlePrev = useCallback(() => {
    if (total <= 1) return;
    setDirection(-1);
    setCurrentIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const railRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, scrollLeft: 0, moved: false });

  const handleSelectIndex = (idx) => {
    if (idx === currentIndex) return;
    setDirection(idx > currentIndex ? 1 : -1);
    setCurrentIndex(idx);
  };

  const openInspectModal = (act) => {
    setModalPhotoIdx(0);
    setInspectedAct(act);
  };

  useEffect(() => {
    setCurrentIndex(0);
    if (railRef.current) {
      railRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    }
  }, [activeCategory]);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;

    const handleWheelNative = (e) => {
      if (rail.scrollWidth > rail.clientWidth) {
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) {
          e.preventDefault();
          rail.scrollLeft += (e.deltaX || e.deltaY) * 1.2;
        }
      }
    };

    rail.addEventListener('wheel', handleWheelNative, { passive: false });
    return () => {
      rail.removeEventListener('wheel', handleWheelNative);
    };
  }, [filteredActivities.length]);

  const handlePointerDown = (e) => {
    if (!railRef.current) return;
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      scrollLeft: railRef.current.scrollLeft,
      moved: false,
    };
  };

  const handlePointerMove = (e) => {
    if (!isDragging || !railRef.current) return;
    const delta = e.clientX - dragStartRef.current.x;
    if (Math.abs(delta) > 6) {
      dragStartRef.current.moved = true;
      railRef.current.scrollLeft = dragStartRef.current.scrollLeft - delta * 1.3;
    }
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  const scrollRail = (dir) => {
    if (railRef.current) {
      railRef.current.scrollBy({ left: dir * 260, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    if (!isPlayingTour || total <= 1) return;
    const interval = setInterval(handleNext, 4200);
    return () => clearInterval(interval);
  }, [isPlayingTour, handleNext, total]);

  const stageVariants = {
    enter: (dir) => ({
      x: dir > 0 ? '35%' : '-35%',
      scale: 0.96,
      opacity: 0,
    }),
    center: {
      x: '0%',
      scale: 1,
      opacity: 1,
      transition: {
        x: { type: 'spring', stiffness: 280, damping: 26 },
        scale: { duration: 0.3, ease: [0.16, 1, 0.3, 1] },
        opacity: { duration: 0.2 }
      }
    },
    exit: (dir) => ({
      x: dir > 0 ? '-35%' : '35%',
      scale: 0.96,
      opacity: 0,
      transition: { duration: 0.2, ease: [0.16, 1, 0.3, 1] }
    })
  };

  return (
    <SectionWrapper id="activities" variant="flip-left">
      <div className="w-full relative z-10" style={{ maxWidth: 'var(--container-inner)', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 'var(--gap-md)' }}>

        <SectionHeader
          number="07"
          category="Leadership & Events"
          title="Extracurricular &"
          highlight="Leadership"
        />

        {/* CATEGORY FILTER PILLS & INLINE CONTROLS */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 w-full" style={{ borderBottom: '1px solid var(--color-border)' }}>
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {categories.map((cat) => {
              const count = list.filter((a) => matchesCategory(a.category, cat.id)).length;
              const Icon = cat.icon;
              const isActive = activeCategory === cat.id;

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className="px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-xl text-xs md:text-sm font-mono font-bold transition-all duration-200 flex items-center gap-1.5 cursor-pointer select-none shadow-sm hover:scale-105 active:scale-95 whitespace-nowrap"
                  style={{
                    background: isActive ? 'var(--color-accent)' : 'var(--color-surface-2)',
                    color: isActive ? 'var(--color-accent-contrast)' : 'var(--color-text-muted)',
                    border: `1px solid ${isActive ? 'var(--color-accent)' : 'var(--color-border)'}`,
                    boxShadow: isActive ? '0 0 15px var(--color-accent-glow)' : 'none',
                  }}
                >
                  <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span>{cat.label}</span>
                  <span
                    className="text-[10px] sm:text-xs px-1.5 py-0.5 rounded-full font-bold"
                    style={{
                      background: isActive ? 'rgba(0,0,0,0.2)' : 'var(--color-surface)',
                      color: isActive ? 'var(--color-accent-contrast)' : 'var(--color-accent)',
                      border: isActive ? 'none' : '1px solid var(--color-border)',
                    }}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 font-mono flex-shrink-0">
            <button
              type="button"
              onClick={() => setIsPlayingTour((v) => !v)}
              className="px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl text-xs md:text-sm font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm hover:scale-105 active:scale-95 whitespace-nowrap"
              style={{
                background: isPlayingTour ? 'var(--color-accent)' : 'var(--color-surface-2)',
                color: isPlayingTour ? 'var(--color-accent-contrast)' : 'var(--color-text-muted)',
                border: '1px solid var(--color-border)',
              }}
            >
              {isPlayingTour ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlayingTour ? 'Touring' : 'Auto Tour'}</span>
            </button>

            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous Event"
              className="p-1.5 sm:p-2 rounded-xl transition-transform shadow-sm hover:scale-105 active:scale-95 cursor-pointer"
              style={{ background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
            >
              <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Next Event"
              className="p-1.5 sm:p-2 rounded-xl transition-transform shadow-sm hover:scale-105 active:scale-95 cursor-pointer"
              style={{ background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
            >
              <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
          </div>
        </div>

        {/* SPOTLIGHT STAGE */}
        <div className="w-full font-mono overflow-hidden py-0.5">
          <AnimatePresence custom={direction} mode="wait">
            {activeAct && (
              <motion.div
                key={activeAct.id || currentIndex}
                custom={direction}
                variants={stageVariants}
                initial="enter"
                animate="center"
                exit="exit"
                style={{
                  background: 'var(--color-surface)',
                  border: '1.5px solid var(--color-border)',
                }}
                className="w-full rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl relative select-none"
              >
                <div
                  className="absolute inset-x-0 top-0 h-[2px] z-30"
                  style={{ background: 'linear-gradient(to right, transparent, var(--color-accent), transparent)' }}
                />

                {/* Widescreen Banner */}
                <div className="relative w-full h-36 sm:h-44 md:h-52 lg:h-60 xl:h-64 overflow-hidden bg-black/40 shadow-inner group/banner">
                  <img
                    src={sanitizeHref(activeAct.img, '/tech2.JPG')}
                    alt={activeAct.title}
                    loading="lazy"
                    decoding="async"
                    onError={(e) => { e.currentTarget.src = '/tech2.JPG'; }}
                    className="w-full h-full object-cover group-hover/banner:scale-105 transition-transform duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-surface)] via-black/30 to-transparent pointer-events-none" />

                  <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between z-20">
                    <span
                      className="text-[11px] sm:text-xs font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1.5 shadow-lg backdrop-blur-md"
                      style={{
                        background: 'rgba(0,0,0,0.68)',
                        color: '#38bdf8',
                        border: '1px solid rgba(255,255,255,0.18)',
                      }}
                    >
                      <ActiveIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      <span>{activeAct.category || 'Event'}</span>
                    </span>

                    <div className="flex items-center gap-2">
                      {getActImages(activeAct).length > 1 && (
                        <span
                          className="text-[10px] sm:text-xs font-mono font-bold px-2 py-0.5 rounded-full shadow-lg backdrop-blur-md flex items-center gap-1.5"
                          style={{
                            background: 'rgba(0,0,0,0.68)',
                            color: '#38bdf8',
                            border: '1px solid rgba(255,255,255,0.18)',
                          }}
                        >
                          <Images className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                          <span>{getActImages(activeAct).length} Photos</span>
                        </span>
                      )}

                      <span
                        className="text-[10px] sm:text-xs font-mono font-bold px-2.5 py-0.5 rounded-full shadow-lg backdrop-blur-md flex items-center gap-1.5"
                        style={{
                          background: 'rgba(0,0,0,0.68)',
                          color: '#fff',
                          border: '1px solid rgba(255,255,255,0.18)',
                        }}
                      >
                        <Calendar className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-sky-400" />
                        <span>{activeAct.year || '2023 - Present'}</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Spotlight Body Content */}
                <div className="p-3 sm:p-5 space-y-2 sm:space-y-2.5 relative z-20 -mt-3 sm:-mt-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 pb-1.5" style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <div>
                      <h3 className="text-sm sm:text-lg md:text-xl font-bold font-sans leading-snug tracking-tight" style={{ color: 'var(--color-text)' }}>
                        {activeAct.title}
                      </h3>
                      <p className="text-xs sm:text-[13px] font-semibold font-sans pt-0.5" style={{ color: 'var(--color-accent)' }}>
                        {activeAct.role}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap self-start sm:self-auto">
                      {activeAct.tag && (
                        <span className="text-[9px] sm:text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider" style={{ background: 'var(--color-surface-2)', color: 'var(--color-accent)', border: '1px solid var(--color-border)' }}>
                          {activeAct.tag}
                        </span>
                      )}

                      <span
                        className="text-[9px] sm:text-[10px] px-2 py-0.5 rounded-full font-bold inline-flex items-center gap-1 shadow-sm"
                        style={{ background: 'rgba(34, 197, 94, 0.12)', color: '#22c55e', border: '1px solid rgba(34, 197, 94, 0.25)' }}
                      >
                        <ShieldCheck className="w-3 h-3" />
                        <span>Leadership</span>
                      </span>
                    </div>
                  </div>

                  <p className="text-xs sm:text-[13px] leading-relaxed font-sans line-clamp-2" style={{ color: 'var(--color-text-muted)' }}>
                    {activeAct.desc || activeAct.description}
                  </p>

                  <div className="pt-1.5 flex flex-wrap items-center justify-between gap-2" style={{ borderTop: '1px solid var(--color-border)' }}>
                    {activeAct.impact ? (
                      <div
                        className="px-2.5 py-1 rounded-xl text-[11px] sm:text-xs font-mono font-bold flex items-center gap-1.5 shadow-inner"
                        style={{ background: 'rgb(var(--color-accent-rgb) / 0.1)', color: 'var(--color-accent)', border: '1px solid var(--color-border-accent)' }}
                      >
                        <TrendingUp className="w-3 h-3 sm:w-3.5 sm:h-3.5 flex-shrink-0" />
                        <span>{activeAct.impact}</span>
                      </div>
                    ) : <div />}

                    <button
                      type="button"
                      onClick={() => openInspectModal(activeAct)}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-bold transition-transform flex items-center gap-1.5 shadow-md cursor-pointer hover:scale-105 active:scale-95"
                      style={{
                        background: 'var(--color-accent)',
                        color: 'var(--color-accent-contrast)',
                      }}
                    >
                      <span>Inspect Event</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* EVENT STREAM */}
        <div className="space-y-3 font-mono select-none">
          <div className="flex items-center justify-between text-xs pb-0.5" style={{ color: 'var(--color-text-muted)' }}>
            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ backgroundColor: 'var(--color-accent)' }} />
                <span className="relative inline-flex rounded-full h-2 w-2" style={{ backgroundColor: 'var(--color-accent)' }} />
              </span>
              <span className="font-bold">Event Stream:</span>
              <span className="opacity-75 hidden sm:inline text-[11px]">(Drag or click to select)</span>
            </div>

            <span className="text-[11px] px-2 py-0.5 rounded-md font-bold" style={{ background: 'var(--color-surface-2)', color: 'var(--color-accent)', border: '1px solid var(--color-border)' }}>
              {currentIndex + 1} / {filteredActivities.length} Selected
            </span>
          </div>

          <div className="relative w-full group/rail">
            <button
              type="button"
              onClick={() => scrollRail(-1)}
              aria-label="Scroll stream left"
              className="absolute left-0 sm:left-1 top-1/2 -translate-y-1/2 z-30 p-2 sm:p-2.5 rounded-2xl shadow-xl transition-transform duration-200 cursor-pointer flex items-center justify-center hover:scale-105 active:scale-95 border backdrop-blur-md hover:border-accent"
              style={{
                background: 'var(--glass-bg)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-accent)',
              }}
            >
              <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            <button
              type="button"
              onClick={() => scrollRail(1)}
              aria-label="Scroll stream right"
              className="absolute right-0 sm:right-1 top-1/2 -translate-y-1/2 z-30 p-2 sm:p-2.5 rounded-2xl shadow-xl transition-transform duration-200 cursor-pointer flex items-center justify-center hover:scale-105 active:scale-95 border backdrop-blur-md hover:border-accent"
              style={{
                background: 'var(--glass-bg)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-accent)',
              }}
            >
              <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            <div
              ref={railRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="flex items-stretch gap-3.5 overflow-x-auto pb-2.5 pt-1 px-9 sm:px-12 custom-scrollbar"
              style={{
                cursor: isDragging ? 'grabbing' : 'grab',
                scrollbarWidth: 'none',
                msOverflowStyle: 'none',
                touchAction: 'pan-y',
                userSelect: 'none'
              }}
            >
              {filteredActivities.map((act, idx) => {
                const isSelected = idx === currentIndex;
                const Icon = categoryIcons[act.category] || Award;

                return (
                  <button
                    key={act.id || idx}
                    type="button"
                    onClick={() => {
                      if (dragStartRef.current.moved) return;
                      setIsPlayingTour(false);
                      handleSelectIndex(idx);
                    }}
                    aria-pressed={isSelected}
                    className="w-44 sm:w-52 md:w-56 lg:w-60 xl:w-64 p-2.5 rounded-2xl text-left transition-all duration-200 flex-shrink-0 cursor-pointer shadow-sm relative flex flex-col justify-between group hover:-translate-y-1 select-none"
                    style={{
                      background: isSelected ? 'var(--color-surface-2)' : 'var(--color-surface)',
                      border: isSelected ? '2px solid var(--color-accent)' : '1px solid var(--color-border)',
                      boxShadow: isSelected
                        ? '0 0 22px var(--color-accent-glow), 0 8px 20px rgba(0,0,0,0.2)'
                        : '0 4px 12px rgba(0,0,0,0.08)'
                    }}
                  >
                    {isSelected && (
                      <div
                        className="absolute inset-x-0 top-0 h-[2.5px] z-30"
                        style={{ background: 'linear-gradient(to right, transparent, var(--color-accent), transparent)' }}
                      />
                    )}

                    <div className="w-full h-24 lg:h-28 rounded-xl overflow-hidden bg-black/40 relative shadow-inner mb-2 flex-shrink-0 pointer-events-none">
                      <img
                        src={sanitizeHref(act.img, '/tech2.JPG')}
                        alt={act.title}
                        loading="lazy"
                        decoding="async"
                        onError={(e) => { e.currentTarget.src = '/tech2.JPG'; }}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />

                      <div className="absolute top-1.5 left-1.5 text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-black/75 text-sky-400 border border-sky-400/30 flex items-center gap-1 backdrop-blur-sm">
                        <Icon className="w-2.5 h-2.5" />
                        <span className="truncate max-w-[70px]">{act.category?.replace(' Events', '') || 'Event'}</span>
                      </div>

                      <div className="absolute top-1.5 right-1.5 text-[9px] font-bold px-1.5 py-0.5 rounded bg-black/75 text-white border border-white/15 backdrop-blur-sm">
                        {act.year?.slice(0, 4) || '2023'}
                      </div>

                      <div className="absolute bottom-1.5 left-1.5 right-1.5 flex items-center justify-between z-10">
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-black/80 text-white font-mono border border-white/15">
                          PASS #{padNum(idx + 1)}
                        </span>

                        {!isSelected && (
                          <span className="text-[9px] font-mono text-zinc-300 opacity-90">
                            View &rarr;
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="space-y-0.5 flex-1 flex flex-col justify-between pointer-events-none w-full">
                      <div>
                        <h4
                          className="text-xs font-bold font-sans line-clamp-2 leading-tight tracking-tight min-h-[30px]"
                          style={{ color: 'var(--color-text)' }}
                        >
                          {act.title}
                        </h4>
                        <p className="text-[11px] font-semibold truncate pt-0.5" style={{ color: 'var(--color-accent)' }}>
                          {act.role}
                        </p>
                      </div>

                      {act.stat && (
                        <div className="pt-1 mt-1 border-t flex items-center justify-between text-[10px]" style={{ borderColor: 'var(--color-border)' }}>
                          <span className="uppercase tracking-wider" style={{ color: 'var(--color-text-muted)' }}>Impact:</span>
                          <span className="font-bold truncate max-w-[100px]" style={{ color: 'var(--color-accent)' }}>{act.stat}</span>
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Progress Scrub Bar (GPU transform scaleX) */}
          <div
            role="button"
            tabIndex={0}
            aria-label="Scrub through activities"
            className="w-full pt-1 cursor-pointer touch-target-exempt"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const clickX = e.clientX - rect.left;
              const ratio = Math.max(0, Math.min(1, clickX / rect.width));
              const targetIdx = Math.min(filteredActivities.length - 1, Math.floor(ratio * filteredActivities.length));
              handleSelectIndex(targetIdx);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') handleNext();
              if (e.key === 'ArrowLeft') handlePrev();
            }}
          >
            <div className="w-full h-2 rounded-full overflow-hidden relative shadow-inner" style={{ background: 'var(--color-surface-2)', border: '1px solid var(--color-border)' }}>
              <div
                className="w-full h-full rounded-full origin-left transition-transform duration-300"
                style={{
                  transform: `scaleX(${filteredActivities.length ? (currentIndex + 1) / filteredActivities.length : 1})`,
                  background: 'linear-gradient(to right, #0284c7, var(--color-accent))',
                  boxShadow: '0 0 10px var(--color-accent-glow)'
                }}
              />
            </div>
          </div>
        </div>

      </div>

      {/* Portal Modal outside SectionWrapper */}
      <ModalPortal
        isOpen={Boolean(inspectedAct)}
        onClose={() => setInspectedAct(null)}
        ariaLabel={inspectedAct ? `${inspectedAct.title} details` : 'Event details'}
      >
        {inspectedAct && (() => {
          const modalImages = getActImages(inspectedAct);
          const safePhotoIdx = modalPhotoIdx < modalImages.length ? modalPhotoIdx : 0;
          const activePhoto = modalImages[safePhotoIdx] || '/tech2.JPG';

          return (
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 18 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl rounded-3xl p-5 sm:p-6 space-y-4 relative overflow-y-auto font-mono shadow-2xl max-h-[90vh] custom-scrollbar"
              style={{
                border: '1px solid var(--color-border)',
                background: 'var(--color-surface)',
              }}
            >
              <div
                className="absolute inset-x-0 top-0 h-[2px]"
                style={{ background: 'linear-gradient(to right, transparent, var(--color-accent), transparent)' }}
              />

              <button
                type="button"
                onClick={() => setInspectedAct(null)}
                aria-label="Close event details"
                className="absolute top-4 right-4 p-2 rounded-full hover:opacity-85 transition-opacity cursor-pointer shadow-md z-30 touch-target-exempt"
                style={{
                  background: 'var(--color-surface-2)',
                  border: '1px solid var(--color-border)',
                  color: 'var(--color-text)',
                }}
              >
                <X className="w-4 h-4" />
              </button>

              <div className="space-y-2">
                <div className="relative w-full h-56 sm:h-64 rounded-2xl overflow-hidden bg-black/50 shadow-inner" style={{ border: '1px solid var(--color-border)' }}>
                  <img
                    src={activePhoto}
                    alt={`${inspectedAct.title} photo ${safePhotoIdx + 1}`}
                    loading="lazy"
                    decoding="async"
                    onError={(e) => { e.currentTarget.src = '/tech2.JPG'; }}
                    className="w-full h-full object-cover transition-all duration-300"
                  />

                  {modalImages.length > 1 && (
                    <>
                      <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-bold font-mono shadow-md backdrop-blur-md flex items-center gap-1.5" style={{ background: 'rgba(0,0,0,0.72)', color: '#38bdf8', border: '1px solid rgba(255,255,255,0.15)' }}>
                        <Images className="w-3.5 h-3.5" />
                        <span>{safePhotoIdx + 1} / {modalImages.length} Photos</span>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setModalPhotoIdx((prev) => (prev - 1 + modalImages.length) % modalImages.length);
                        }}
                        className="absolute left-2.5 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/70 hover:bg-black text-white border border-white/20 shadow-lg cursor-pointer transition-transform active:scale-90 touch-target-exempt"
                        aria-label="Previous photo"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setModalPhotoIdx((prev) => (prev + 1) % modalImages.length);
                        }}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/70 hover:bg-black text-white border border-white/20 shadow-lg cursor-pointer transition-transform active:scale-90 touch-target-exempt"
                        aria-label="Next photo"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>

                {modalImages.length > 1 && (
                  <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar">
                    {modalImages.map((imgUrl, i) => {
                      const isCurrentPhoto = i === safePhotoIdx;
                      return (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setModalPhotoIdx(i)}
                          aria-label={`Select photo ${i + 1}`}
                          className="relative w-16 h-12 rounded-xl overflow-hidden flex-shrink-0 transition-all duration-200 cursor-pointer shadow-sm touch-target-exempt"
                          style={{
                            border: isCurrentPhoto ? '2px solid var(--color-accent)' : '1px solid var(--color-border)',
                            opacity: isCurrentPhoto ? 1 : 0.65,
                          }}
                        >
                          <img
                            src={imgUrl}
                            alt={`Thumbnail ${i + 1}`}
                            loading="lazy"
                            decoding="async"
                            onError={(e) => { e.currentTarget.src = '/tech2.JPG'; }}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="space-y-3 pt-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs px-3 py-1 rounded-full font-bold shadow-sm" style={{ background: 'var(--color-surface-2)', color: 'var(--color-accent)', border: '1px solid var(--color-border)' }}>
                    {inspectedAct.category}
                  </span>
                  <span className="text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>
                    Tenure: {inspectedAct.year || '2023 - Present'}
                  </span>
                  {inspectedAct.tag && (
                    <span className="text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase" style={{ background: 'var(--color-surface-2)', color: 'var(--color-text-muted)', border: '1px solid var(--color-border)' }}>
                      {inspectedAct.tag}
                    </span>
                  )}
                </div>

                <div>
                  <h2 className="text-lg sm:text-xl font-bold leading-snug font-sans" style={{ color: 'var(--color-text)' }}>
                    {inspectedAct.title}
                  </h2>
                  <p className="text-xs font-semibold font-sans pt-0.5" style={{ color: 'var(--color-accent)' }}>
                    Role: {inspectedAct.role}
                  </p>
                </div>

                <div
                  className="p-4 rounded-2xl space-y-1 shadow-sm"
                  style={{
                    background: 'var(--color-surface-2)',
                    border: '1px solid var(--color-border)',
                    borderLeft: '4px solid var(--color-accent)',
                  }}
                >
                  <span className="text-xs font-bold block" style={{ color: 'var(--color-accent)' }}>FULL EVENT DETAILS & IMPACT:</span>
                  <p className="text-xs leading-relaxed font-sans" style={{ color: 'var(--color-text-muted)' }}>
                    {inspectedAct.desc || inspectedAct.description}
                  </p>
                </div>

                {inspectedAct.impact && (
                  <div className="p-3 rounded-xl text-xs flex items-center gap-2 shadow-inner" style={{ background: 'rgb(var(--color-accent-rgb) / 0.1)', color: 'var(--color-accent)', border: '1px solid var(--color-border-accent)' }}>
                    <TrendingUp className="w-4 h-4 flex-shrink-0" />
                    <span className="font-bold">{inspectedAct.impact}</span>
                  </div>
                )}
              </div>

              <div className="pt-3 flex justify-end gap-2" style={{ borderTop: '1px solid var(--color-border)' }}>
                <button
                  type="button"
                  onClick={() => setInspectedAct(null)}
                  className="px-5 py-2 rounded-xl font-bold text-xs hover:opacity-90 transition-opacity cursor-pointer shadow-md"
                  style={{
                    background: 'var(--color-accent)',
                    color: 'var(--color-accent-contrast)',
                  }}
                >
                  Close Inspection
                </button>
              </div>
            </motion.div>
          );
        })()}
      </ModalPortal>
    </SectionWrapper>
  );
}
