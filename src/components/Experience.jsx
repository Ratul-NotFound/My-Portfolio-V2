'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  CheckCircle2,
  Award,
  HeartHandshake,
  Briefcase,
  Zap,
  TrendingUp,
  ShieldCheck,
  MousePointerClick
} from 'lucide-react';
import SectionWrapper from './SectionWrapper';
import SectionHeader from './SectionHeader';
import { useSyncedPortfolioData } from '@/context/PortfolioContext';

const categories = ['All', 'Internship', 'Volunteering'];

const categoryIcons = {
  All: Briefcase,
  Internship: Award,
  Volunteering: HeartHandshake
};

const experienceSkills = {
  'exp-1': ['Next.js', 'Node.js', 'PostgreSQL', 'Cloud Architecture', 'Lighthouse 95+'],
  'exp-2': ['C++', 'ESP32-S3', 'TinyML', 'Signal Processing', 'Model Quantization'],
  'exp-3': ['Algorithms', 'Leadership', '500+ Mentored', 'Event Ops', 'DIU CPC'],
  'exp-4': ['ICPC Asia', 'BDOI', 'Arena Infrastructure', 'Team Leadership']
};

const experienceMetrics = {
  'exp-1': '15+ Production Apps Delivered',
  'exp-2': '32KB RAM Neural Quantization',
  'exp-3': '500+ Student Developers Mentored',
  'exp-4': '300+ University Teams Coordinated'
};

const padNum = (n) => String(n).padStart(2, '0');

export default function Experience({ experiences: propExperiences = [] }) {
  const syncedData = useSyncedPortfolioData();
  const experiences = (syncedData?.experiences && syncedData.experiences.length > 0)
    ? syncedData.experiences
    : propExperiences;

  const [activeCategory, setActiveCategory] = useState('All');
  const [activeExpId, setActiveExpId] = useState(experiences[0]?.id || 'exp-1');

  const filteredExperiences = activeCategory === 'All'
    ? experiences
    : experiences.filter((exp) => {
        const cat = (exp.category || exp.type || '').toLowerCase().trim();
        return cat === activeCategory.toLowerCase();
      });

  useEffect(() => {
    if (filteredExperiences.length > 0) {
      const exists = filteredExperiences.some((e) => e.id === activeExpId);
      if (!exists) {
        setActiveExpId(filteredExperiences[0].id);
      }
    }
  }, [filteredExperiences, activeExpId]);

  const activeIndex = filteredExperiences.findIndex((e) => e.id === activeExpId);
  const safeActiveIndex = activeIndex >= 0 ? activeIndex : 0;
  const activeExp = filteredExperiences[safeActiveIndex] || experiences[0];
  const activeSkills = (Array.isArray(activeExp?.skills) && activeExp.skills.length > 0)
    ? activeExp.skills
    : (experienceSkills[activeExp?.id] || ['Full-Stack', 'Leadership', 'Engineering']);
  const activeMetric = activeExp?.metric || experienceMetrics[activeExp?.id];

  const totalItems = filteredExperiences.length || 1;
  const arrowPositionPercent = ((safeActiveIndex + 0.5) / totalItems) * 100;

  return (
    <SectionWrapper id="experience" variant="deck-rise">
      <div className="w-full relative z-10" style={{ maxWidth: 'var(--container-inner)', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 'var(--gap-md)' }}>

        <SectionHeader
          number="06"
          category="Career & Leadership"
          title="Experience &"
          highlight="Timeline"
        />

        {/* CATEGORY TRACK FILTER PILLS */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 w-full" style={{ borderBottom: '1px solid var(--color-border)' }}>
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => {
              const count = cat === 'All'
                ? experiences.length
                : experiences.filter((e) => (e.category || e.type || '').toLowerCase().trim() === cat.toLowerCase()).length;

              const Icon = categoryIcons[cat] || Briefcase;
              const isActive = activeCategory === cat;

              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold transition-all duration-200 flex items-center gap-2 cursor-pointer select-none shadow-sm hover:scale-105 active:scale-95"
                  style={{
                    background: isActive ? 'var(--color-accent)' : 'var(--color-surface-2)',
                    color: isActive ? 'var(--color-accent-contrast)' : 'var(--color-text-muted)',
                    border: `1px solid ${isActive ? 'var(--color-accent)' : 'var(--color-border)'}`,
                    boxShadow: isActive ? '0 0 15px var(--color-accent-glow)' : 'none',
                  }}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{cat === 'All' ? 'All Roles' : cat}</span>
                  <span
                    className="text-[10px] px-1.5 py-0.5 rounded-full font-bold"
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

          <div className="flex items-center gap-1.5 text-xs font-mono opacity-80" style={{ color: 'var(--color-text-muted)' }}>
            <MousePointerClick className="w-3.5 h-3.5" style={{ color: 'var(--color-accent)' }} />
            <span>Select a milestone to inspect details</span>
          </div>
        </div>

        {/* CIRCULAR TIMELINE RAIL */}
        <div className="relative py-2 sm:py-6 px-2 select-none font-mono">
          <div
            className="absolute left-8 right-8 top-12 sm:top-14 h-[3px] pointer-events-none hidden md:block rounded-full z-0"
            style={{
              background: 'linear-gradient(90deg, var(--color-accent) 0%, rgb(var(--color-accent-rgb) / 0.4) 55%, var(--color-border) 100%)'
            }}
          />

          <div className={`grid grid-cols-2 ${totalItems <= 4 ? 'md:grid-flow-col md:auto-cols-fr' : 'md:grid-cols-4'} gap-3 sm:gap-4 md:gap-6 relative z-10`}>
            {filteredExperiences.map((exp, idx) => {
              const isActive = exp.id === activeExp?.id;
              const isPresent = exp.period?.toLowerCase().includes('present');
              const logoPath = exp.logo || exp.image || exp.img || '/cpc1.jpg';

              return (
                <button
                  key={exp.id || idx}
                  type="button"
                  onClick={() => setActiveExpId(exp.id)}
                  aria-pressed={isActive}
                  className="flex flex-col items-center text-center group cursor-pointer relative bg-transparent border-0 p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-2xl"
                >
                  <motion.div
                    animate={{
                      scale: isActive ? 1.2 : 1,
                      y: isActive ? -6 : 0,
                    }}
                    whileHover={{ scale: isActive ? 1.24 : 1.1, y: -4 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 24 }}
                    className="w-14 h-14 sm:w-16 sm:h-16 rounded-full relative p-1 flex items-center justify-center"
                    style={{
                      background: isActive ? 'var(--color-surface-2)' : 'var(--color-surface)',
                      border: isActive ? '3px solid var(--color-accent)' : '1.5px solid var(--color-border)',
                      boxShadow: isActive
                        ? '0 0 24px var(--color-accent-glow), 0 8px 18px rgba(0,0,0,0.3)'
                        : '0 4px 10px rgba(0,0,0,0.15)'
                    }}
                  >
                    <div
                      className="absolute -top-1 -right-1 w-5 h-5 sm:w-6 sm:h-6 rounded-full font-bold text-[9px] sm:text-[10px] flex items-center justify-center shadow-md z-20"
                      style={{
                        background: isActive ? 'var(--color-accent)' : 'var(--color-surface-2)',
                        color: isActive ? 'var(--color-accent-contrast)' : 'var(--color-text)',
                        border: '1px solid var(--color-border)',
                      }}
                    >
                      {padNum(idx + 1)}
                    </div>

                    <div className="w-full h-full rounded-full overflow-hidden flex items-center justify-center p-0.5 bg-surface shadow-inner">
                      <img
                        src={logoPath}
                        alt={exp.organization}
                        loading="lazy"
                        decoding="async"
                        onError={(e) => {
                          if (!e.currentTarget.dataset.fallbackTried) {
                            e.currentTarget.dataset.fallbackTried = '1';
                            e.currentTarget.src = '/cpc1.jpg';
                          }
                        }}
                        className="w-full h-full object-cover rounded-full"
                      />
                    </div>
                  </motion.div>

                  <div className="mt-2 sm:mt-2.5 space-y-0.5 max-w-[140px]">
                    <div className="flex items-center justify-center gap-1">
                      <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider" style={{ color: isActive ? 'var(--color-accent)' : 'var(--color-text-muted)' }}>
                        {exp.category || 'Role'}
                      </span>
                      {isPresent && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />}
                    </div>

                    <h4 className="text-[11px] sm:text-xs font-bold font-sans line-clamp-1 transition-colors" style={{ color: isActive ? 'var(--color-accent)' : 'var(--color-text)' }}>
                      {exp.role}
                    </h4>

                    <p className="text-[9px] sm:text-[10px] font-mono opacity-80" style={{ color: 'var(--color-text-muted)' }}>
                      {exp.period}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* DETAIL CARD */}
        <div className="w-full font-mono relative">
          {totalItems <= 4 && (
            <motion.div
              className="hidden md:block absolute -top-2.5 w-5 h-2.5 pointer-events-none z-30"
              animate={{ left: `calc(${arrowPositionPercent}% - 10px)` }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            >
              <div
                className="w-0 h-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-b-[8px]"
                style={{ borderBottomColor: 'var(--color-accent)' }}
              />
            </motion.div>
          )}

          <AnimatePresence mode="wait">
            {activeExp && (
              <motion.div
                key={activeExp.id}
                initial={{ opacity: 0, y: 12, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.985 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="w-full p-5 sm:p-6 rounded-2xl sm:rounded-3xl relative overflow-hidden shadow-xl space-y-4 select-none border"
                style={{
                  background: 'var(--color-surface)',
                  borderColor: 'var(--color-border)',
                }}
              >
                <div
                  className="absolute inset-x-0 top-0 h-[2px]"
                  style={{ background: 'linear-gradient(to right, transparent, var(--color-accent), transparent)' }}
                />

                {/* Header Row */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3" style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-12 h-12 rounded-2xl overflow-hidden shadow-md p-1 flex items-center justify-center flex-shrink-0"
                      style={{
                        background: 'var(--color-surface-2)',
                        border: '1.5px solid var(--color-accent)',
                      }}
                    >
                      <img
                        src={activeExp.logo || activeExp.image || activeExp.img || '/cpc1.jpg'}
                        alt={activeExp.organization}
                        loading="lazy"
                        decoding="async"
                        onError={(e) => { e.currentTarget.src = '/cpc1.jpg'; }}
                        className="w-full h-full object-cover rounded-xl"
                      />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className="text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-sm"
                          style={{
                            background: 'var(--color-surface-2)',
                            color: 'var(--color-accent)',
                            border: '1px solid var(--color-border)',
                          }}
                        >
                          {activeExp.category || 'Role'}
                        </span>

                        <span
                          className="text-[10px] px-2 py-0.5 rounded-full font-bold inline-flex items-center gap-1"
                          style={{ background: 'rgba(34, 197, 94, 0.12)', color: '#22c55e', border: '1px solid rgba(34, 197, 94, 0.25)' }}
                        >
                          <ShieldCheck className="w-3 h-3" />
                          <span>Milestone</span>
                        </span>
                      </div>

                      <h3 className="text-base sm:text-xl font-bold font-sans leading-snug tracking-tight pt-0.5" style={{ color: 'var(--color-text)' }}>
                        {activeExp.role}
                      </h3>
                      <p className="text-xs font-semibold font-sans" style={{ color: 'var(--color-accent)' }}>
                        {activeExp.organization}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap self-start sm:self-auto">
                    <span
                      className="flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-mono font-bold shadow-sm"
                      style={{
                        background: 'var(--color-surface-2)',
                        border: '1px solid var(--color-border)',
                        color: 'var(--color-accent)',
                      }}
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{activeExp.period}</span>
                    </span>
                  </div>
                </div>

                {/* 2-Column Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
                  <div className="lg:col-span-5 space-y-2.5">
                    {activeExp.description && (
                      <div
                        className="p-3 rounded-xl space-y-1"
                        style={{
                          background: 'var(--color-surface-2)',
                          border: '1px solid var(--color-border)',
                          borderLeft: '3px solid var(--color-accent)',
                        }}
                      >
                        <span className="text-[9px] font-bold uppercase tracking-widest block" style={{ color: 'var(--color-accent)' }}>
                          [ROLE OVERVIEW]
                        </span>
                        <p className="text-xs leading-relaxed font-sans" style={{ color: 'var(--color-text-muted)' }}>
                          {activeExp.description}
                        </p>
                      </div>
                    )}

                    {activeMetric && (
                      <div
                        className="p-2.5 rounded-xl text-xs font-mono font-bold flex items-center gap-2 shadow-inner"
                        style={{
                          background: 'rgb(var(--color-accent-rgb) / 0.1)',
                          color: 'var(--color-accent)',
                          border: '1px solid var(--color-border-accent)',
                        }}
                      >
                        <TrendingUp className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--color-accent)' }} />
                        <span className="truncate">{activeMetric}</span>
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-7 space-y-1.5">
                    <span className="text-[9px] font-bold uppercase tracking-widest block" style={{ color: 'var(--color-accent)' }}>
                      [KEY ACCOMPLISHMENTS & DELIVERABLES]
                    </span>

                    <div className="space-y-1.5">
                      {(Array.isArray(activeExp?.bullets)
                        ? activeExp.bullets
                        : typeof activeExp?.bullets === 'string'
                        ? activeExp.bullets.split('\n').filter(Boolean)
                        : []
                      ).map((bullet, i) => (
                        <div
                          key={i}
                          className="flex items-start gap-2 p-2.5 rounded-xl"
                          style={{ background: 'var(--color-surface-2)', border: '1px solid var(--color-border)' }}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0 mt-0.5" />
                          <span className="text-xs font-sans leading-relaxed" style={{ color: 'var(--color-text)' }}>
                            {bullet}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Tech Stack Footer */}
                <div className="pt-2.5 flex flex-wrap items-center justify-between gap-2" style={{ borderTop: '1px solid var(--color-border)' }}>
                  <div className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--color-text-muted)' }}>
                    <Zap className="w-3.5 h-3.5" style={{ color: 'var(--color-accent)' }} />
                    <span className="text-[11px] font-bold uppercase tracking-wider">Tech Stack:</span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {activeSkills.map((skill, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-0.5 rounded-lg text-[11px] font-bold font-mono shadow-sm"
                        style={{
                          background: 'var(--color-surface-2)',
                          color: 'var(--color-accent)',
                          border: '1px solid var(--color-border)'
                        }}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </SectionWrapper>
  );
}
