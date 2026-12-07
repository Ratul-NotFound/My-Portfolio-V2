'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Copy,
  Check,
  Cpu,
  Award,
  ChevronRight,
  ChevronLeft,
  X,
  BookOpen,
  ArrowUpRight,
  Radio,
  TrendingUp,
  ExternalLink,
  FileText
} from 'lucide-react';
import SectionWrapper from './SectionWrapper';
import SectionHeader from './SectionHeader';
import ModalPortal from './ui/ModalPortal';
import { useSyncedPortfolioData } from '@/context/PortfolioContext';
import { sanitizeHref } from '@/lib/sanitize';

const padNum = (n) => String(n).padStart(2, '0');

export default function Research({ researchPapers: propPapers = [] }) {
  const syncedData = useSyncedPortfolioData();
  const researchPapers = (syncedData?.researchPapers && syncedData.researchPapers.length > 0)
    ? syncedData.researchPapers
    : propPapers;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [copiedFormat, setCopiedFormat] = useState(null);
  const [inspectedPaper, setInspectedPaper] = useState(null);

  const total = researchPapers.length;
  const currentPaper = researchPapers[currentIndex] || researchPapers[0];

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

  const handleSelectIndex = (idx) => {
    if (idx === currentIndex) return;
    setDirection(idx > currentIndex ? 1 : -1);
    setCurrentIndex(idx);
  };

  // Scope Arrow key navigation so it never interrupts typing in inputs or open modals
  useEffect(() => {
    if (total <= 1) return;
    const handleKeyDown = (e) => {
      if (inspectedPaper) return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || document.activeElement?.isContentEditable) {
        return;
      }
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNext, handlePrev, total, inspectedPaper]);

  const generateCitation = (paper) => {
    const year = paper?.year || '2024';
    const cleanId = String(paper?.id || 'research').replace(/[^a-zA-Z0-9]/g, '');
    const doiNumber = paper?.doi || '10.1109/IEEE.2024.1042';
    return `@article{ratul${year}${cleanId},\n  title={${paper?.title || ''}},\n  author={Ratul, Mahmud Hasan},\n  journal={${paper?.venue || ''}},\n  year={${year}},\n  doi={${doiNumber}}\n}`;
  };

  const handleCopyBibTeX = async (paper, e) => {
    if (e) e.stopPropagation();
    const bib = generateCitation(paper);
    try {
      await navigator.clipboard.writeText(bib);
      setCopiedFormat('BibTeX');
      setTimeout(() => setCopiedFormat(null), 2000);
    } catch {
      // Fallback if clipboard API restricted
      setCopiedFormat('Unavailable');
      setTimeout(() => setCopiedFormat(null), 2000);
    }
  };

  const slideVariants = {
    enter: (dir) => ({
      x: dir > 0 ? '40%' : '-40%',
      scale: 0.96,
      opacity: 0,
    }),
    center: {
      x: '0%',
      scale: 1,
      opacity: 1,
      transition: {
        x: { type: 'spring', stiffness: 280, damping: 26 },
        scale: { duration: 0.35, ease: [0.16, 1, 0.3, 1] },
        opacity: { duration: 0.22 }
      }
    },
    exit: (dir) => ({
      x: dir > 0 ? '-40%' : '40%',
      scale: 0.96,
      opacity: 0,
      transition: { duration: 0.22, ease: [0.16, 1, 0.3, 1] }
    })
  };

  const getCleanVenue = (venue) => {
    if (!venue) return 'Research Publication';
    const v = venue
      .replace(/International Conference on/i, 'Conf.')
      .replace(/Journal of Biomedical Informatics/i, 'Journal')
      .replace(/Workshop on Agricultural Vision/i, 'CVPR Workshop')
      .replace(/\(\d{4}\)/g, '')
      .trim();
    const words = v.split(/\s+/);
    return words.filter((w, i) => i === 0 || w.toLowerCase() !== words[i - 1].toLowerCase()).join(' ');
  };

  const shortVenue = getCleanVenue(currentPaper?.venue);
  const doiUrl = currentPaper?.doi ? `https://doi.org/${encodeURIComponent(currentPaper.doi)}` : '';
  const pdfHref = sanitizeHref(currentPaper?.pdfUrl, '');

  return (
    <SectionWrapper id="research" variant="slide-right">
      <div
        className="w-full relative z-10"
        style={{ maxWidth: 'var(--container-inner)', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 'var(--gap-md)' }}
      >
        <SectionHeader
          number="05"
          category="AI Research"
          title="Research &"
          highlight="Publications"
        />

        {/* MAIN SLIDE PRESENTATION */}
        <div className="w-full relative flex items-center justify-center py-1 overflow-hidden">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous Publication"
            className="absolute left-0 sm:left-1 z-40 p-2.5 sm:p-3 rounded-2xl shadow-xl transition-transform duration-200 cursor-pointer flex items-center justify-center hover:scale-105 active:scale-95 border hover:border-accent"
            style={{
              background: 'var(--color-surface-2)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text)',
            }}
          >
            <ChevronLeft className="w-5 h-5" style={{ color: 'var(--color-accent)' }} />
          </button>

          <div className="w-full z-20" style={{ maxWidth: 'clamp(18rem, 80vw, 56rem)', paddingLeft: 'clamp(2.75rem, 5vw, 3.5rem)', paddingRight: 'clamp(2.75rem, 5vw, 3.5rem)' }}>
            <AnimatePresence custom={direction} mode="wait">
              {currentPaper && (
                <motion.div
                  key={currentPaper.id || currentIndex}
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="w-full p-4 sm:p-6 md:p-7 rounded-2xl sm:rounded-3xl relative overflow-hidden font-mono shadow-xl group space-y-3 sm:space-y-4 border"
                  style={{
                    background: 'var(--color-surface)',
                    borderColor: 'var(--color-border)',
                  }}
                >
                  <div
                    className="absolute inset-x-0 top-0 h-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-30"
                    style={{ background: 'linear-gradient(to right, transparent, var(--color-accent), transparent)' }}
                  />

                  {/* Header Bar */}
                  <div className="flex items-center justify-between gap-2 pb-2 sm:pb-3" style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <div className="flex items-center gap-2 flex-wrap min-w-0">
                      <span
                        className="text-[10px] sm:text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center gap-1.5 shadow-sm truncate max-w-[220px] sm:max-w-xs"
                        style={{
                          background: 'var(--color-surface-2)',
                          color: 'var(--color-accent)',
                          border: '1px solid var(--color-border)',
                        }}
                      >
                        <BookOpen className="w-3.5 h-3.5 flex-shrink-0" />
                        <span className="truncate">{shortVenue}</span>
                      </span>
                    </div>

                    <span
                      className="text-[11px] sm:text-xs font-mono font-bold px-2.5 py-1 rounded-full flex items-center gap-1.5 flex-shrink-0"
                      style={{ background: 'var(--color-surface-2)', color: 'var(--color-accent)', border: '1px solid var(--color-border)' }}
                    >
                      <Radio className="w-3 h-3 sm:w-3.5 sm:h-3.5" style={{ color: 'var(--color-accent)' }} />
                      <span>{padNum(currentIndex + 1)} / {padNum(total)}</span>
                    </span>
                  </div>

                  {/* Paper Title & Metadata */}
                  <div className="space-y-1 sm:space-y-1.5">
                    <h3 className="text-sm sm:text-lg md:text-xl lg:text-2xl font-bold font-sans leading-snug tracking-tight transition-colors line-clamp-2" style={{ color: 'var(--color-text)' }}>
                      {currentPaper.title}
                    </h3>

                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] sm:text-xs md:text-sm" style={{ color: 'var(--color-text-muted)' }}>
                      <span className="font-semibold" style={{ color: 'var(--color-text)' }}>Mahmud Hasan Ratul et al.</span>
                      <span>&bull;</span>
                      <span style={{ color: 'var(--color-accent)' }}>{currentPaper.year || '2024'}</span>
                      {currentPaper.hardware && (
                        <>
                          <span>&bull;</span>
                          <span className="font-mono" style={{ color: 'var(--color-accent)' }}>Target: {currentPaper.hardware}</span>
                        </>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {currentPaper.domain && (
                        <span
                          className="text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded-lg flex items-center gap-1 shadow-sm"
                          style={{ background: 'var(--color-surface-2)', color: 'var(--color-accent)', border: '1px solid var(--color-border)' }}
                        >
                          <BookOpen className="w-3 h-3" />
                          <span>{currentPaper.domain}</span>
                        </span>
                      )}
                      {currentPaper.mlTech && (
                        <span
                          className="text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded-lg flex items-center gap-1 shadow-sm"
                          style={{ background: 'var(--color-surface-2)', color: 'var(--color-accent)', border: '1px solid var(--color-border)' }}
                        >
                          <Cpu className="w-3 h-3" />
                          <span>{currentPaper.mlTech}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Abstract Excerpt Box */}
                  <div
                    className="p-2.5 sm:p-3 rounded-xl space-y-0.5"
                    style={{
                      background: 'var(--color-surface-2)',
                      border: '1px solid var(--color-border)',
                      borderLeft: '3px solid var(--color-accent)',
                    }}
                  >
                    <span className="text-[9px] font-bold uppercase tracking-widest block" style={{ color: 'var(--color-accent)' }}>
                      [ABSTRACT]
                    </span>
                    <p className="text-[11px] sm:text-xs leading-relaxed font-sans line-clamp-2" style={{ color: 'var(--color-text-muted)' }}>
                      {currentPaper.abstract}
                    </p>
                  </div>

                  {/* Benchmark Telemetry */}
                  {currentPaper.metrics && (
                    <div
                      className="p-2.5 rounded-xl flex items-center justify-between gap-2 shadow-inner border"
                      style={{ background: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Award className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--color-accent)' }} />
                        <span className="text-xs font-bold truncate" style={{ color: 'var(--color-text)' }}>
                          {currentPaper.metrics}
                        </span>
                      </div>
                      {currentPaper.doi && (
                        <span className="text-[10px] font-mono hidden sm:inline flex-shrink-0" style={{ color: 'var(--color-text-muted)' }}>
                          DOI: {currentPaper.doi}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Footer Action Bar */}
                  <div className="pt-2 flex flex-wrap items-center justify-between gap-2.5" style={{ borderTop: '1px solid var(--color-border)' }}>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => handleCopyBibTeX(currentPaper, e)}
                        className="px-3.5 py-1.5 rounded-xl text-xs font-bold transition-opacity flex items-center gap-1.5 cursor-pointer shadow-sm hover:opacity-90 active:scale-95"
                        style={{
                          background: 'var(--color-surface-2)',
                          border: '1px solid var(--color-border)',
                          color: 'var(--color-text)',
                        }}
                      >
                        {copiedFormat === 'BibTeX' ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                            <span className="text-emerald-500 font-bold">BibTeX Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" style={{ color: 'var(--color-accent)' }} />
                            <span>{copiedFormat || 'BibTeX Citation'}</span>
                          </>
                        )}
                      </button>

                      {doiUrl && (
                        <a
                          href={doiUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hidden sm:inline-flex px-3 py-1.5 rounded-xl text-xs font-bold items-center gap-1 border hover:border-accent"
                          style={{ background: 'var(--color-surface-2)', borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}
                        >
                          <span>DOI</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setInspectedPaper(currentPaper)}
                      className="px-4 py-1.5 rounded-xl text-xs font-bold transition-transform flex items-center gap-1.5 shadow-md cursor-pointer hover:scale-105 active:scale-95"
                      style={{
                        background: 'var(--color-accent)',
                        color: 'var(--color-accent-contrast)',
                      }}
                    >
                      <span>Inspect Spec</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Next Publication"
            className="absolute right-0 sm:right-1 z-40 p-2.5 sm:p-3 rounded-2xl shadow-xl transition-transform duration-200 cursor-pointer flex items-center justify-center hover:scale-105 active:scale-95 border hover:border-accent"
            style={{
              background: 'var(--color-surface-2)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text)',
            }}
          >
            <ChevronRight className="w-5 h-5" style={{ color: 'var(--color-accent)' }} />
          </button>
        </div>

        {/* PAGINATION PILLS */}
        <div className="flex flex-col items-center justify-center gap-2 pt-1">
          <div className="flex items-center justify-center gap-2">
            {researchPapers.map((p, idx) => {
              const isActive = idx === currentIndex;
              return (
                <button
                  key={p.id || idx}
                  type="button"
                  onClick={() => handleSelectIndex(idx)}
                  aria-label={`Go to publication ${idx + 1}`}
                  className={`transition-all duration-300 rounded-full cursor-pointer relative touch-target-exempt ${
                    isActive ? 'w-8 h-3' : 'w-2.5 h-2.5 hover:opacity-80'
                  }`}
                  style={{
                    backgroundColor: isActive ? 'var(--color-accent)' : 'var(--color-border-strong)',
                    boxShadow: isActive ? '0 0 10px var(--color-accent-glow)' : 'none',
                  }}
                >
                  {isActive && (
                    <span
                      className="absolute inset-0 flex items-center justify-center text-[8px] font-bold font-mono"
                      style={{ color: 'var(--color-accent-contrast)' }}
                    >
                      {padNum(idx + 1)}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <p className="text-[11px] font-mono opacity-75" style={{ color: 'var(--color-text-muted)' }}>
            Use arrows or pagination dots to browse publications
          </p>
        </div>

      </div>

      {/* Portal Modal outside SectionWrapper containing block */}
      <ModalPortal
        isOpen={Boolean(inspectedPaper)}
        onClose={() => setInspectedPaper(null)}
        ariaLabel={inspectedPaper ? `${inspectedPaper.title} details` : 'Research paper details'}
      >
        {inspectedPaper && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 18 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-3xl p-5 sm:p-6 space-y-4 relative overflow-y-auto max-h-[90vh] custom-scrollbar font-mono shadow-2xl"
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
              onClick={() => setInspectedPaper(null)}
              aria-label="Close publication details"
              className="absolute top-4 right-4 p-2 rounded-full hover:opacity-85 transition-opacity cursor-pointer shadow-md touch-target-exempt"
              style={{
                background: 'var(--color-surface-2)',
                border: '1px solid var(--color-border)',
                color: 'var(--color-text)',
              }}
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-wrap items-center gap-2 pr-10">
              <span className="text-xs px-3 py-1 rounded-full font-bold shadow-sm" style={{ background: 'var(--color-surface-2)', color: 'var(--color-accent)', border: '1px solid var(--color-border)' }}>
                Track: {inspectedPaper.domain || 'AI Research'}
              </span>
              <span className="text-xs px-3 py-1 rounded-full font-bold shadow-sm" style={{ background: 'var(--color-surface-2)', color: 'var(--color-accent)', border: '1px solid var(--color-border)' }}>
                ML Tech: {inspectedPaper.mlTech || 'Deep Learning'}
              </span>
              {inspectedPaper.hardware && (
                <span className="text-xs font-mono px-2 py-0.5" style={{ color: 'var(--color-text-muted)' }}>
                  Target: {inspectedPaper.hardware}
                </span>
              )}
            </div>

            <h2 className="text-xl font-bold leading-snug font-sans pt-1" style={{ color: 'var(--color-text)' }}>
              {inspectedPaper.title}
            </h2>

            <div className="p-3.5 rounded-xl space-y-1 shadow-sm" style={{ background: 'var(--color-surface-2)', border: '1px solid var(--color-border)' }}>
              <span className="text-xs font-bold block" style={{ color: 'var(--color-accent)' }}>PUBLISHED VENUE:</span>
              <p className="text-xs font-bold font-sans" style={{ color: 'var(--color-text)' }}>
                {inspectedPaper.venue} ({inspectedPaper.year || '2024'})
              </p>
            </div>

            <div
              className="p-4 rounded-2xl space-y-2 shadow-sm"
              style={{
                background: 'var(--color-surface-2)',
                border: '1px solid var(--color-border)',
                borderLeft: '4px solid var(--color-accent)',
              }}
            >
              <span className="text-xs font-bold block" style={{ color: 'var(--color-accent)' }}>COMPLETE ABSTRACT:</span>
              <p className="text-xs leading-relaxed font-sans" style={{ color: 'var(--color-text-muted)' }}>
                {inspectedPaper.abstract}
              </p>
            </div>

            {inspectedPaper.metrics && (
              <div className="p-3 rounded-xl text-xs flex items-center justify-between gap-2 shadow-inner" style={{ background: 'var(--color-surface-2)', border: '1px solid var(--color-border)' }}>
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--color-accent)' }} />
                  <span className="font-bold" style={{ color: 'var(--color-accent)' }}>{inspectedPaper.metrics}</span>
                </div>
                {inspectedPaper.doi && (
                  <span className="text-[10px] font-mono" style={{ color: 'var(--color-text-muted)' }}>
                    DOI: {inspectedPaper.doi}
                  </span>
                )}
              </div>
            )}

            <div className="pt-3 flex flex-wrap justify-between items-center gap-2" style={{ borderTop: '1px solid var(--color-border)' }}>
              <div className="flex items-center gap-2">
                {inspectedPaper.doi && (
                  <a
                    href={`https://doi.org/${encodeURIComponent(inspectedPaper.doi)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-xl font-bold text-xs inline-flex items-center gap-1.5 border"
                    style={{ background: 'var(--color-surface-2)', borderColor: 'var(--color-border)', color: 'var(--color-text)' }}
                  >
                    <span>View DOI</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                {pdfHref && (
                  <a
                    href={pdfHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-xl font-bold text-xs inline-flex items-center gap-1.5 border"
                    style={{ background: 'var(--color-surface-2)', borderColor: 'var(--color-border)', color: 'var(--color-text)' }}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>PDF</span>
                  </a>
                )}
              </div>

              <button
                type="button"
                onClick={() => setInspectedPaper(null)}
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
        )}
      </ModalPortal>
    </SectionWrapper>
  );
}
