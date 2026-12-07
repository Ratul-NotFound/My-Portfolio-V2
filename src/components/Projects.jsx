'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, Layers, Globe, Cpu, Brain, Award, X, ChevronRight, Activity, Eye, Server } from 'lucide-react';
import SectionWrapper from './SectionWrapper';
import SectionHeader from './SectionHeader';
import ScrollStack, { ScrollStackItem } from './ScrollStack';
import { GithubIcon } from './SocialIcons';
import Magnetic from './ux/Magnetic';
import ModalPortal from './ui/ModalPortal';
import { useSyncedPortfolioData } from '@/context/PortfolioContext';
import { sanitizeHref } from '@/lib/sanitize';

const categoryIconMap = {
  all: Layers,
  'Full-Stack Web App': Globe,
  'AI & Embedded IoT': Cpu,
  'Interactive Canvas & Game': Brain,
  'Backend Microservice': Server,
};

const padNum = (n) => String(n).padStart(2, '0');

function StackableDeckCard({ project, index, total, onInspect }) {
  const mainImage = sanitizeHref(project.image, '/tech1.jpg');
  const githubLink = sanitizeHref(project.githubUrl, '');
  const liveLink = sanitizeHref(project.liveUrl, '');

  const projectTechTags = Array.isArray(project.tech)
    ? project.tech
    : (typeof project.tech === 'string' ? project.tech.split(',').map((s) => s.trim()).filter(Boolean) : ['Next.js', 'React']);

  return (
    <div className="w-full relative z-10 select-none group font-mono mt-3">
      {/* Top-Right Folder Tab */}
      <div className="flex items-center justify-end pr-4 sm:pr-6 relative z-20">
        <div
          className="px-3.5 py-1 sm:px-4 sm:py-1.5 rounded-t-xl sm:rounded-t-2xl text-[9px] sm:text-[11px] font-mono font-bold flex items-center gap-1.5 shadow-md border-t border-x relative -mb-[1px]"
          style={{
            background: 'var(--color-surface)',
            borderColor: 'var(--color-border)',
            color: 'var(--color-accent)',
          }}
        >
          <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: 'var(--color-accent)' }} />
          <span>PROJECT {padNum(index + 1)} / {padNum(total)}</span>
        </div>
      </div>

      {/* Main Folder Card Container */}
      <div
        className="w-full rounded-2xl sm:rounded-3xl rounded-tr-none transition-all duration-300 relative z-10 p-3 sm:p-5 shadow-xl hover:shadow-2xl hover:border-accent overflow-hidden border"
        style={{
          borderColor: 'var(--color-border)',
          background: 'var(--color-surface)',
        }}
      >
        <div
          className="absolute inset-x-0 top-0 h-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-30"
          style={{ background: 'linear-gradient(to right, transparent, var(--color-accent), transparent)' }}
        />

        {/* Top Bar Header */}
        <div className="flex items-center justify-between gap-2 pb-2 flex-shrink-0 z-20" style={{ borderBottom: '1px solid var(--color-border)' }}>
          <div className="flex items-center gap-1.5 min-w-0">
            <span
              className="text-[9px] sm:text-xs font-bold px-2 py-0.5 rounded-full uppercase tracking-wider truncate"
              style={{ background: 'var(--color-surface-2)', color: 'var(--color-accent)', border: '1px solid var(--color-border)' }}
            >
              {project.category || 'Featured'}
            </span>
            {project.featured && (
              <span
                className="text-[9px] px-2 py-0.5 rounded-full font-bold items-center gap-1 shadow-sm hidden sm:inline-flex"
                style={{
                  background: 'var(--color-surface-2)',
                  color: 'var(--color-accent)',
                  border: '1px solid var(--color-border)',
                }}
              >
                <Award className="w-3 h-3" style={{ color: 'var(--color-accent)' }} />
                <span>Flagship</span>
              </span>
            )}
          </div>

          {liveLink ? (
            <span
              className="inline-flex items-center gap-1 text-[9px] sm:text-[10px] px-2 py-0.5 rounded-full font-bold flex-shrink-0"
              style={{ background: 'rgba(34, 197, 94, 0.12)', color: '#22c55e', border: '1px solid rgba(34, 197, 94, 0.25)' }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              {project.status || 'LIVE DEMO'}
            </span>
          ) : (
            <span
              className="inline-flex items-center gap-1 text-[9px] sm:text-[10px] px-2 py-0.5 rounded-full font-bold flex-shrink-0"
              style={{ background: 'var(--color-surface-2)', color: 'var(--color-text-muted)', border: '1px solid var(--color-border)' }}
            >
              {project.status || 'CASE STUDY'}
            </span>
          )}
        </div>

        {/* 2-Column Body */}
        <div className="grid grid-cols-12 gap-2 sm:gap-4 md:gap-5 items-center my-1 sm:my-2">
          {/* LEFT COLUMN: Click-to-inspect Screenshot */}
          <button
            type="button"
            onClick={() => onInspect(project)}
            aria-label={`Inspect ${project.title} details`}
            className="col-span-6 relative rounded-lg sm:rounded-2xl overflow-hidden bg-black/40 h-28 sm:h-36 md:h-40 lg:h-44 xl:h-48 group/img shadow-inner cursor-pointer text-left block w-full"
            style={{ border: '1px solid var(--color-border)' }}
          >
            <img
              src={mainImage}
              alt={project.title}
              loading="lazy"
              decoding="async"
              onError={(e) => {
                if (!e.currentTarget.dataset.fallbackTried) {
                  e.currentTarget.dataset.fallbackTried = '1';
                  e.currentTarget.src = '/tech2.JPG';
                }
              }}
              className="w-full h-full object-cover group-hover/img:scale-105 transition-transform duration-500 ease-out"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent pointer-events-none" />

            <div className="absolute top-1.5 left-1.5 sm:top-2.5 sm:left-2.5 opacity-90 backdrop-blur-md px-1.5 py-0.5 sm:px-2 rounded-md text-[8px] sm:text-[10px] font-bold font-mono tracking-wider text-white bg-black/55 border border-white/10 pointer-events-none">
              {projectTechTags[0] || 'Web'}
            </div>

            <div
              className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 opacity-0 group-hover/img:opacity-100 transition-opacity duration-200 font-mono text-xs font-bold gap-2 pointer-events-none"
              style={{ color: '#38bdf8' }}
            >
              <span className="p-2 rounded-full bg-white/10 border border-white/20">
                <Eye className="w-4 h-4" />
              </span>
              <span className="tracking-wide uppercase text-[10px]">Inspect Spec</span>
            </div>
          </button>

          {/* RIGHT COLUMN: Content & Specs */}
          <div className="col-span-6 space-y-1 sm:space-y-2 lg:space-y-3">
            <div>
              <h3 className="text-xs sm:text-lg md:text-xl lg:text-2xl font-bold leading-snug font-sans tracking-tight line-clamp-2" style={{ color: 'var(--color-text)' }}>
                {project.title}
              </h3>
              <p className="text-[10px] sm:text-xs md:text-[13px] lg:text-sm leading-snug sm:leading-relaxed pt-0.5 line-clamp-2 font-sans" style={{ color: 'var(--color-text-muted)' }}>
                {project.longDesc || project.description}
              </p>
            </div>

            {project.metrics && (
              <div
                className="p-1.5 rounded-lg sm:rounded-xl flex items-center gap-1.5 sm:gap-2 text-[9px] sm:text-xs font-mono shadow-sm"
                style={{
                  background: 'var(--color-surface-2)',
                  border: '1px solid var(--color-border)',
                  color: 'var(--color-accent)',
                }}
              >
                <Activity className="w-3 h-3 sm:w-3.5 sm:h-3.5 flex-shrink-0" style={{ color: 'var(--color-accent)' }} />
                <span className="truncate font-bold tracking-wide">{project.metrics}</span>
              </div>
            )}

            <div className="flex flex-wrap gap-1 pt-0.5">
              {projectTechTags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="text-[8px] sm:text-[10px] font-mono px-1.5 sm:px-2 py-0.5 rounded-md sm:rounded-lg font-semibold"
                  style={{
                    background: 'var(--color-surface-3)',
                    color: 'var(--color-text-muted)',
                    border: '1px solid var(--color-border)',
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Action Footer Bar */}
        <div className="pt-2 flex items-center justify-between gap-1.5" style={{ borderTop: '1px solid var(--color-border)' }}>
          {githubLink ? (
            <Magnetic>
              <a
                href={githubLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[10px] sm:text-xs font-mono font-bold transition-colors px-2.5 py-1.5 rounded-lg border border-transparent hover:border-border hover:bg-surface-2"
                style={{ color: 'var(--color-text-muted)' }}
              >
                <GithubIcon className="w-3.5 h-3.5" style={{ color: 'var(--color-accent)' }} />
                <span>Code</span>
              </a>
            </Magnetic>
          ) : (
            <span className="text-[10px] font-mono" style={{ color: 'var(--color-text-faint)' }}>Private / Internal Repo</span>
          )}

          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onClick={() => onInspect(project)}
              className="px-2.5 py-1 sm:px-3.5 sm:py-1.5 rounded-lg sm:rounded-xl text-[10px] sm:text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer border hover:border-accent"
              style={{
                background: 'var(--color-surface-2)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text)',
              }}
            >
              <span>Inspect</span>
              <ChevronRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            </button>

            {liveLink && (
              <Magnetic>
                <a
                  href={liveLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1 sm:px-4 sm:py-1.5 rounded-lg sm:rounded-xl font-mono font-bold text-[10px] sm:text-xs transition-opacity flex items-center gap-1 cursor-pointer shadow-md hover:opacity-90"
                  style={{
                    background: 'var(--color-accent)',
                    color: 'var(--color-accent-contrast)',
                  }}
                >
                  <span>Live Demo</span>
                  <ExternalLink className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                </a>
              </Magnetic>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Projects({ projects: propProjects = [], techSkills: propTechSkills = [] }) {
  const syncedData = useSyncedPortfolioData();
  const projects = (syncedData?.projects && syncedData.projects.length > 0) ? syncedData.projects : propProjects;
  const techSkills = (syncedData?.techSkills && syncedData.techSkills.length > 0) ? syncedData.techSkills : propTechSkills;

  const [activeCategory, setActiveCategory] = useState('all');
  const [activeTechFilter, setActiveTechFilter] = useState('all');
  const [inspectedProject, setInspectedProject] = useState(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 640);
    handleResize();
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Read ?tech=... query param when navigated from /skills page
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const techParam = params.get('tech');
    if (techParam) {
      setActiveTechFilter(techParam);
      setActiveCategory('all');
    }
  }, []);

  useEffect(() => {
    const handleFilterTech = (e) => {
      if (e.detail) {
        setActiveTechFilter(e.detail);
        setActiveCategory('all');
      }
    };
    window.addEventListener('filter-project-tech', handleFilterTech);
    return () => window.removeEventListener('filter-project-tech', handleFilterTech);
  }, []);

  // Derive categories dynamically so all projects (including Backend Microservice / custom) appear in pills
  const categories = useMemo(() => {
    const uniqueCats = Array.from(new Set(projects.map((p) => p.category).filter(Boolean)));
    return [
      { id: 'all', label: 'All Projects', short: 'All', icon: Layers },
      ...uniqueCats.map((cat) => ({
        id: cat,
        label: cat,
        short: cat.split(' ')[0],
        icon: categoryIconMap[cat] || Layers,
      })),
    ];
  }, [projects]);

  const availableTechTags = useMemo(() => {
    return Array.from(new Set([
      ...(techSkills || []).map((s) => s.name).filter(Boolean),
      ...projects.flatMap((p) => {
        if (!p.tech) return [];
        return Array.isArray(p.tech) ? p.tech : String(p.tech).split(',').map((s) => s.trim());
      }).filter(Boolean),
    ])).sort();
  }, [techSkills, projects]);

  const matchesTech = (project, targetTech) => {
    const pTechs = Array.isArray(project.tech)
      ? project.tech
      : typeof project.tech === 'string'
      ? project.tech.split(',').map((s) => s.trim())
      : [];

    const target = targetTech.toLowerCase().trim();
    return pTechs.some((t) => {
      const norm = t.toLowerCase().trim();
      if (norm === target) return true;
      if (target.length >= 3 && (norm.includes(target) || target.includes(norm))) return true;
      if (target.includes('next') && norm.includes('next')) return true;
      if (target.includes('react') && norm.includes('react')) return true;
      if (target === 'c++' && (norm.includes('c++') || norm.includes('cpp'))) return true;
      if (target === 'pytorch' && (norm.includes('pytorch') || norm.includes('tinyml'))) return true;
      return false;
    });
  };

  const filteredProjects = projects.filter((p) => {
    const matchesCategory = activeCategory === 'all' || p.category === activeCategory;
    if (!matchesCategory) return false;
    if (!activeTechFilter || activeTechFilter === 'all') return true;
    return matchesTech(p, activeTechFilter);
  });

  return (
    <SectionWrapper id="projects" variant="zoom-portal">
      <div className="w-full relative z-10 perspective-1200 mx-auto" style={{ maxWidth: 'var(--container-inner)', display: 'flex', flexDirection: 'column', gap: 'var(--gap-md)' }}>

        <SectionHeader
          number="04"
          category="Featured Showcase"
          title="Featured Projects &"
          highlight="Works"
        />

        {/* CATEGORY & TECH FILTER BAR */}
        <div className="space-y-2 pb-2 w-full" style={{ borderBottom: '1px solid var(--color-border)' }}>
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              {categories.map((cat) => {
                const count = cat.id === 'all'
                  ? projects.length
                  : projects.filter((p) => p.category === cat.id).length;

                const Icon = cat.icon;
                const isActive = activeCategory === cat.id;

                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id)}
                    className="px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl text-[10px] sm:text-xs font-mono font-bold transition-all duration-200 flex items-center gap-1.5 cursor-pointer select-none shadow-sm hover:scale-105 active:scale-95 touch-target-exempt"
                    style={{
                      background: isActive ? 'var(--color-accent)' : 'var(--color-surface-2)',
                      color: isActive ? 'var(--color-accent-contrast)' : 'var(--color-text-muted)',
                      border: `1px solid ${isActive ? 'var(--color-accent)' : 'var(--color-border)'}`,
                      boxShadow: isActive ? '0 0 15px var(--color-accent-glow)' : 'none',
                    }}
                  >
                    <Icon className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                    <span className="hidden xs:inline">{cat.label}</span>
                    <span className="xs:hidden">{cat.short}</span>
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

            {/* Tech Stack Filter Dropdown */}
            <div className="flex items-center gap-2">
              <select
                aria-label="Filter projects by technology"
                value={activeTechFilter}
                onChange={(e) => setActiveTechFilter(e.target.value)}
                className="px-3 py-1.5 sm:py-2 rounded-xl text-xs font-mono font-bold outline-none cursor-pointer border shadow-sm transition-colors"
                style={{
                  background: activeTechFilter !== 'all' ? 'var(--color-accent)' : 'var(--color-surface-2)',
                  color: activeTechFilter !== 'all' ? 'var(--color-accent-contrast)' : 'var(--color-text)',
                  borderColor: activeTechFilter !== 'all' ? 'var(--color-accent)' : 'var(--color-border)',
                }}
              >
                <option value="all" style={{ background: 'var(--color-surface)', color: 'var(--color-text)' }}>
                  All Tech Stacks ({availableTechTags.length})
                </option>
                {availableTechTags.map((tech) => {
                  const matchCount = projects.filter((p) => matchesTech(p, tech)).length;
                  return (
                    <option key={tech} value={tech} style={{ background: 'var(--color-surface)', color: 'var(--color-text)' }}>
                      {tech} {matchCount > 0 ? `(${matchCount})` : ''}
                    </option>
                  );
                })}
              </select>

              {activeTechFilter !== 'all' && (
                <button
                  type="button"
                  onClick={() => setActiveTechFilter('all')}
                  className="px-2.5 py-1.5 rounded-xl text-[11px] font-mono font-bold flex items-center gap-1 border cursor-pointer hover:bg-red-500/15 text-red-500 border-red-500/30 touch-target-exempt"
                  title="Clear tech filter"
                >
                  <span>Reset</span>
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between text-xs font-mono pt-1">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: 'var(--color-accent)' }} />
              <span style={{ color: 'var(--color-text-muted)' }}>
                Showing <strong style={{ color: 'var(--color-accent)' }}>{filteredProjects.length}</strong> Project{filteredProjects.length === 1 ? '' : 's'}
                {activeTechFilter !== 'all' && (
                  <span
                    className="ml-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold"
                    style={{ background: 'rgb(var(--color-accent-rgb) / 0.14)', color: 'var(--color-accent)' }}
                  >
                    Stack: {activeTechFilter}
                  </span>
                )}
              </span>
            </div>

            {(activeCategory !== 'all' || activeTechFilter !== 'all') && (
              <button
                type="button"
                onClick={() => { setActiveCategory('all'); setActiveTechFilter('all'); }}
                className="underline hover:opacity-80 text-[11px] cursor-pointer touch-target-exempt"
                style={{ color: 'var(--color-accent)' }}
              >
                Clear all filters
              </button>
            )}
          </div>
        </div>

        {/* PROJECTS DECK OR EMPTY STATE */}
        {filteredProjects.length === 0 ? (
          <div
            className="rounded-3xl p-10 text-center font-mono space-y-3 border"
            style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}
          >
            <p className="text-sm font-bold" style={{ color: 'var(--color-text)' }}>No projects match this combination of filters.</p>
            <p className="text-xs">Try clearing the category or technology filter to see all showcased projects.</p>
            <button
              type="button"
              onClick={() => { setActiveCategory('all'); setActiveTechFilter('all'); }}
              className="px-4 py-2 rounded-xl font-bold text-xs cursor-pointer"
              style={{ background: 'var(--color-accent)', color: 'var(--color-accent-contrast)' }}
            >
              Show All Projects
            </button>
          </div>
        ) : (
          <div className="w-full h-[420px] sm:h-[500px] md:h-[540px] lg:h-[580px] relative pt-2 sm:pt-3 pb-4">
            <ScrollStack
              itemDistance={isMobile ? 130 : 200}
              itemScale={0.02}
              itemStackDistance={isMobile ? 6 : 8}
              stackPosition="1%"
              scaleEndPosition="0%"
              baseScale={0.96}
              blurAmount={0}
              useWindowScroll={false}
              duration={0.5}
              wheelMultiplier={1.2}
              touchMultiplier={1.6}
              className="w-full h-full pr-2 custom-scrollbar"
            >
              {filteredProjects.map((project, index) => (
                <ScrollStackItem key={project.id || index}>
                  <StackableDeckCard
                    project={project}
                    index={index}
                    total={filteredProjects.length}
                    onInspect={setInspectedProject}
                  />
                </ScrollStackItem>
              ))}
            </ScrollStack>
          </div>
        )}

      </div>

      {/* Portal Modal outside SectionWrapper containing block */}
      <ModalPortal
        isOpen={Boolean(inspectedProject)}
        onClose={() => setInspectedProject(null)}
        ariaLabel={inspectedProject ? `${inspectedProject.title} specification` : 'Project details'}
        className="items-end sm:items-center justify-center p-0 sm:p-4"
      >
        {inspectedProject && (
          <ProjectInspectModal
            inspectedProject={inspectedProject}
            onClose={() => setInspectedProject(null)}
          />
        )}
      </ModalPortal>
    </SectionWrapper>
  );
}

function ProjectInspectModal({ inspectedProject, onClose }) {
  const gallery = useMemo(() => (
    Array.isArray(inspectedProject.gallery) && inspectedProject.gallery.length > 0
      ? inspectedProject.gallery.map((u) => sanitizeHref(u, '/tech1.jpg'))
      : [sanitizeHref(inspectedProject.image, '/tech1.jpg')]
  ), [inspectedProject]);

  const [activeImg, setActiveImg] = useState(gallery[0]);

  useEffect(() => {
    setActiveImg(gallery[0]);
  }, [gallery]);

  const githubLink = sanitizeHref(inspectedProject.githubUrl, '');
  const liveLink = sanitizeHref(inspectedProject.liveUrl, '');

  const techTags = Array.isArray(inspectedProject.tech)
    ? inspectedProject.tech
    : (typeof inspectedProject.tech === 'string' ? inspectedProject.tech.split(',').map((s) => s.trim()).filter(Boolean) : ['Next.js', 'React']);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, y: 28 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, y: 28 }}
      onClick={(e) => e.stopPropagation()}
      className="w-full sm:max-w-2xl rounded-t-3xl sm:rounded-3xl p-4 sm:p-6 space-y-4 relative overflow-hidden font-mono shadow-2xl max-h-[90vh] overflow-y-auto custom-scrollbar"
      style={{
        border: '1px solid var(--color-border)',
        background: 'var(--color-surface)',
      }}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close project details"
        className="absolute top-4 right-4 z-10 p-2 rounded-full hover:opacity-85 transition-opacity cursor-pointer shadow-md touch-target-exempt"
        style={{
          background: 'var(--color-surface-2)',
          border: '1px solid var(--color-border)',
          color: 'var(--color-text)',
        }}
      >
        <X className="w-4 h-4" />
      </button>

      {/* Main Image Display */}
      <div className="relative w-full h-56 sm:h-72 rounded-2xl overflow-hidden bg-black/40 shadow-inner" style={{ border: '1px solid var(--color-border)' }}>
        <img
          src={activeImg}
          alt={inspectedProject.title}
          loading="lazy"
          decoding="async"
          onError={(e) => {
            if (!e.currentTarget.dataset.fallbackTried) {
              e.currentTarget.dataset.fallbackTried = '1';
              e.currentTarget.src = '/tech2.JPG';
            }
          }}
          className="w-full h-full object-cover transition-all duration-300"
        />
      </div>

      {/* Gallery Thumbnails */}
      {gallery.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar">
          {gallery.map((imgUrl, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActiveImg(imgUrl)}
              aria-label={`View screenshot ${i + 1}`}
              className="w-16 h-12 rounded-lg overflow-hidden flex-shrink-0 cursor-pointer transition-all border-2 touch-target-exempt"
              style={{
                borderColor: activeImg === imgUrl ? 'var(--color-accent)' : 'var(--color-border)',
                opacity: activeImg === imgUrl ? 1 : 0.65,
              }}
            >
              <img
                src={imgUrl}
                alt={`Gallery ${i + 1}`}
                loading="lazy"
                decoding="async"
                onError={(e) => { e.currentTarget.src = '/tech2.JPG'; }}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      <div className="space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <span
            className="text-xs px-3 py-1 rounded-full font-bold uppercase tracking-wider"
            style={{
              background: 'var(--color-surface-2)',
              color: 'var(--color-accent)',
              border: '1px solid var(--color-border)',
            }}
          >
            {inspectedProject.category}
          </span>

          {inspectedProject.featured && (
            <span
              className="text-xs px-3 py-1 rounded-full font-bold flex items-center gap-1"
              style={{
                background: 'var(--color-surface-2)',
                color: 'var(--color-accent)',
                border: '1px solid var(--color-border)',
              }}
            >
              <Award className="w-3.5 h-3.5" style={{ color: 'var(--color-accent)' }} />
              <span>Flagship Project</span>
            </span>
          )}
        </div>

        <h2 className="text-xl sm:text-2xl font-bold leading-snug font-sans" style={{ color: 'var(--color-text)' }}>
          {inspectedProject.title}
        </h2>
        <p className="text-xs sm:text-sm leading-relaxed font-sans" style={{ color: 'var(--color-text-muted)' }}>
          {inspectedProject.longDesc || inspectedProject.description}
        </p>

        <div className="flex flex-wrap gap-1.5 pt-1">
          {techTags.map((tag) => (
            <span
              key={tag}
              className="text-xs font-mono px-3 py-1 rounded-lg font-semibold"
              style={{
                background: 'var(--color-surface-3)',
                color: 'var(--color-text)',
                border: '1px solid var(--color-border)',
              }}
            >
              {tag}
            </span>
          ))}
        </div>

        {inspectedProject.metrics && (
          <div
            className="p-3 rounded-xl text-xs flex items-center gap-2.5 font-mono shadow-sm"
            style={{
              background: 'var(--color-surface-2)',
              border: '1px solid var(--color-border)',
              color: 'var(--color-accent)',
            }}
          >
            <Activity className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--color-accent)' }} />
            <span className="font-bold">Telemetry: {inspectedProject.metrics}</span>
          </div>
        )}
      </div>

      {/* Modal Action Footer */}
      <div className="pt-4 flex items-center justify-between flex-wrap gap-3" style={{ borderTop: '1px solid var(--color-border)' }}>
        {githubLink ? (
          <a
            href={githubLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-xs font-mono font-bold px-4 py-2 rounded-xl transition-all border hover:border-accent"
            style={{
              background: 'var(--color-surface-2)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text)',
            }}
          >
            <GithubIcon className="w-4 h-4" style={{ color: 'var(--color-accent)' }} />
            <span>Repository</span>
          </a>
        ) : <div />}

        <div className="flex items-center gap-2.5">
          {liveLink && (
            <a
              href={liveLink}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2 rounded-xl font-mono font-bold text-xs flex items-center gap-1.5 transition-opacity shadow-md hover:opacity-90"
              style={{
                background: 'var(--color-accent)',
                color: 'var(--color-accent-contrast)',
              }}
            >
              <span>Launch App</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl font-bold text-xs cursor-pointer transition-colors"
            style={{
              background: 'var(--color-surface-3)',
              color: 'var(--color-text)',
              border: '1px solid var(--color-border)',
            }}
          >
            Close
          </button>
        </div>
      </div>
    </motion.div>
  );
}
