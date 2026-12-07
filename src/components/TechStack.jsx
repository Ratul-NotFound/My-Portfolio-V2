'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  Layers,
  Code2,
  Server,
  Brain,
  Terminal,
  Cpu,
  Search,
  LayoutGrid,
  FolderGit2,
  ArrowUpRight,
  X
} from 'lucide-react';
import SectionWrapper from './SectionWrapper';
import SectionHeader from './SectionHeader';
import { GetTechLogo } from './TechLogos';
import { useSyncedPortfolioData } from '@/context/PortfolioContext';

const categoryIconMap = {
  all: Layers,
  frontend: Code2,
  backend: Server,
  ai: Brain,
  devops: Terminal,
  tools: Terminal
};

const getShortLabel = (label = '') => {
  const clean = label.split(' (')[0].trim();
  const low = clean.toLowerCase();
  if (low === 'all' || low.includes('all skills')) return 'All';
  if (low.includes('front')) return 'Frontend';
  if (low.includes('back')) return 'Backend';
  if (low === 'ai' || low.includes('ai ')) return 'AI & ML';
  if (low.includes('devops') || low.includes('tool')) return 'DevOps';
  return clean;
};

export function isProjectUsingTech(project, techName) {
  if (!project || !techName) return false;
  const target = techName.toLowerCase().trim();
  const techList = Array.isArray(project.tech)
    ? project.tech
    : typeof project.tech === 'string'
    ? project.tech.split(',').map((s) => s.trim())
    : [];

  return techList.some((t) => {
    const norm = t.toLowerCase().trim();
    if (norm === target) return true;
    if (target.length >= 3 && (norm.includes(target) || target.includes(norm))) return true;
    if (target === 'c++' && (norm.includes('c++') || norm.includes('cpp'))) return true;
    if (target.includes('next') && norm.includes('next')) return true;
    if (target.includes('react') && norm.includes('react')) return true;
    if (target === 'pytorch' && (norm.includes('pytorch') || norm.includes('tinyml'))) return true;
    if (target.includes('git') && norm.includes('git')) return true;
    return false;
  });
}

function doesSkillMatchCategory(skillCategory = '', catId = '') {
  const sCat = skillCategory.toLowerCase().trim();
  const cId = catId.toLowerCase().trim();
  if (cId === 'all') return true;
  if (sCat === cId) return true;
  if (cId.includes('devops') && (sCat === 'tools' || sCat === 'devops')) return true;
  if (cId === 'tools' && (sCat === 'tools' || sCat === 'devops')) return true;
  if (cId.includes('ai') && (sCat === 'ai' || sCat === 'ai & ml')) return true;
  return false;
}

function SkillCard({ skill, isSelected, linkedCount, onClick }) {
  const cardRef = useRef(null);
  const rafRef = useRef(null);

  const handleMouseMove = (e) => {
    const card = cardRef.current;
    if (!card || (typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches)) return;
    const clientX = e.clientX;
    const clientY = e.clientY;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const rect = card.getBoundingClientRect();
      const x = (clientX - rect.left) / rect.width - 0.5;
      const y = (clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${(-y * 8).toFixed(1)}deg) rotateY(${(x * 8).toFixed(1)}deg)`;
    });
  };

  const handleMouseLeave = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (cardRef.current) {
      cardRef.current.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)';
    }
  };

  return (
    <button
      ref={cardRef}
      type="button"
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      aria-pressed={isSelected}
      style={{
        transformStyle: 'preserve-3d',
        transition: 'transform 0.18s ease-out, border-color 0.2s, box-shadow 0.2s',
        background: isSelected ? 'var(--color-surface-2)' : 'var(--color-surface)',
        borderColor: isSelected ? 'var(--color-accent)' : 'var(--color-border)',
        padding: 'var(--card-p-sm)',
        gap: 'clamp(0.5rem, 1.2vw, 0.875rem)',
        boxShadow: isSelected ? '0 0 20px var(--color-accent-glow)' : undefined,
      }}
      className="rounded-2xl border flex items-center text-left relative cursor-pointer select-none shadow-sm hover:shadow-md hover:border-accent group w-full"
    >
      <div
        className="rounded-xl flex-shrink-0 flex items-center justify-center border shadow-inner transition-transform duration-300 group-hover:scale-105"
        style={{
          width: 'clamp(1.85rem, 2.5vw, 2.5rem)',
          height: 'clamp(1.85rem, 2.5vw, 2.5rem)',
          background: 'var(--color-surface-2)',
          borderColor: 'var(--color-border)',
          color: 'var(--color-text)',
        }}
      >
        <GetTechLogo
          name={skill.name}
          className="object-contain"
          style={{ width: 'clamp(1rem, 1.4vw, 1.35rem)', height: 'clamp(1rem, 1.4vw, 1.35rem)' }}
        />
      </div>

      <div className="flex-1 min-w-0 overflow-hidden">
        <div className="flex items-center justify-between gap-1">
          <h3
            className="font-mono font-bold truncate leading-tight tracking-tight"
            style={{ color: 'var(--color-text)', fontSize: 'var(--text-sm)' }}
          >
            {skill.name}
          </h3>
          {linkedCount > 0 && (
            <span
              className="px-1.5 py-0.5 rounded font-mono font-bold flex-shrink-0"
              style={{
                fontSize: 'var(--text-xs)',
                background: 'rgb(var(--color-accent-rgb) / 0.14)',
                color: 'var(--color-accent)',
              }}
            >
              {linkedCount}P
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 pt-0.5">
          <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: 'var(--color-accent)' }} />
          <span
            className="font-mono font-semibold uppercase tracking-wider truncate"
            style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-xs)' }}
          >
            {skill.level || skill.category}
          </span>
        </div>
      </div>
    </button>
  );
}

export default function TechStack({ categories: propCategories = [], skills: propSkills = [], projects: propProjects = [] }) {
  const syncedData = useSyncedPortfolioData();
  const categories = (syncedData?.techCategories && syncedData.techCategories.length > 0) ? syncedData.techCategories : propCategories;
  const skills = (syncedData?.techSkills && syncedData.techSkills.length > 0) ? syncedData.techSkills : propSkills;
  const projects = (syncedData?.projects && syncedData.projects.length > 0) ? syncedData.projects : propProjects;

  const router = useRouter();
  const defaultCategories = [
    { id: 'all', label: 'All' },
    { id: 'frontend', label: 'Frontend' },
    { id: 'backend', label: 'Backend' },
    { id: 'ai', label: 'AI & ML' },
    { id: 'tools', label: 'DevOps' }
  ];

  const normalizedCategories = (categories && categories.length > 0)
    ? categories.map((cat) => {
        if (typeof cat === 'string') return { id: cat, label: cat };
        return { id: cat.id || cat.name || cat.label || 'all', label: cat.label || cat.name || cat.id || 'Category' };
      })
    : defaultCategories;

  const [activeTab, setActiveTab] = useState('all');
  const [activeViewMode, setActiveViewMode] = useState('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSkill, setSelectedSkill] = useState(null);

  const filterProjectsWithTech = (techName) => {
    if (typeof window === 'undefined') return;
    const projSec = document.getElementById('projects');
    if (projSec) {
      window.dispatchEvent(new CustomEvent('filter-project-tech', { detail: techName }));
      projSec.scrollIntoView({ behavior: 'smooth' });
    } else {
      router.push(`/projects?tech=${encodeURIComponent(techName)}`);
    }
  };

  const filteredSkills = skills.filter((skill) => {
    const matchesTab = doesSkillMatchCategory(skill.category, activeTab);
    const matchesSearch = searchQuery.trim() === '' ||
      skill.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      skill.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const activeSkillData = selectedSkill || filteredSkills[0] || null;
  const linkedToSelected = activeSkillData
    ? projects.filter((p) => isProjectUsingTech(p, activeSkillData.name))
    : [];

  return (
    <SectionWrapper id="skills" variant="tilt-forward">
      <div className="w-full" style={{ maxWidth: 'var(--container-inner)', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 'var(--gap-md)' }}>

        <SectionHeader
          number="03"
          category="Technical Skills"
          title="Core Tech &"
          highlight="Stack"
        />

        {/* CONTROLS & FILTER BAR */}
        <div className="space-y-2.5 sm:space-y-3">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 sm:gap-4">

            {/* View Switcher */}
            <div
              className="p-1 rounded-xl flex items-center gap-1 border shadow-inner"
              style={{ background: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
            >
              {[
                { mode: 'grid', label: 'Glass Deck', icon: LayoutGrid },
                { mode: 'cli', label: 'CLI Terminal', icon: Terminal }
              ].map(({ mode, label, icon: IconComp }) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setActiveViewMode(mode)}
                  className="px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg text-xs md:text-sm font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-95"
                  style={{
                    background: activeViewMode === mode ? 'var(--color-accent)' : 'transparent',
                    color: activeViewMode === mode ? 'var(--color-accent-contrast)' : 'var(--color-text-muted)',
                  }}
                >
                  <IconComp className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            {/* Search Bar */}
            <div className="relative w-full sm:w-64 md:w-72 flex-shrink-0">
              <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--color-accent)' }} />
              <input
                type="text"
                aria-label="Search technologies"
                placeholder="Search technologies..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl pl-8 sm:pl-9 pr-8 py-1.5 sm:py-2 text-xs md:text-sm font-mono outline-none transition-colors focus:border-accent"
                style={{
                  background: 'var(--color-surface)',
                  border: '1px solid var(--color-border)',
                  color: 'var(--color-text)',
                }}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear technology search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded hover:opacity-80 cursor-pointer touch-target-exempt"
                  style={{ color: 'var(--color-text-muted)' }}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Category Tabs */}
          <div
            className="w-full flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-1 sm:pb-0 custom-scrollbar select-none"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {normalizedCategories.map((cat) => {
              const catId = cat.id;
              const catLabel = cat.label || cat.id || 'Category';
              const shortLabel = getShortLabel(catLabel);
              const isActive = activeTab.toLowerCase() === catId.toLowerCase();
              const iconKey = catId.toLowerCase().includes('front') ? 'frontend'
                : catId.toLowerCase().includes('back') ? 'backend'
                : (catId.toLowerCase() === 'ai' || catId.toLowerCase().includes('ai ')) ? 'ai'
                : (catId.toLowerCase().includes('devops') || catId.toLowerCase().includes('tool')) ? 'devops' : 'all';
              const IconComp = categoryIconMap[iconKey] || Cpu;
              const skillCount = skills.filter((s) => doesSkillMatchCategory(s.category, catId)).length;

              return (
                <button
                  key={catId}
                  type="button"
                  onClick={() => setActiveTab(catId)}
                  className="px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-xl text-xs md:text-sm font-mono font-bold transition-all duration-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap flex-shrink-0 shadow-sm hover:scale-105 active:scale-95"
                  style={{
                    background: isActive ? 'var(--color-accent)' : 'var(--color-surface-2)',
                    color: isActive ? 'var(--color-accent-contrast)' : 'var(--color-text-muted)',
                    border: `1px solid ${isActive ? 'var(--color-accent)' : 'var(--color-border)'}`,
                    boxShadow: isActive ? '0 0 16px var(--color-accent-glow)' : 'none',
                  }}
                >
                  <IconComp className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
                  <span>{shortLabel}</span>
                  <span
                    className="text-[10px] sm:text-xs px-1.5 py-0.5 rounded-full font-bold flex-shrink-0"
                    style={{
                      background: isActive ? 'rgba(0,0,0,0.2)' : 'var(--color-surface)',
                      color: isActive ? 'var(--color-accent-contrast)' : 'var(--color-accent)',
                      border: isActive ? 'none' : '1px solid var(--color-border)',
                    }}
                  >
                    {skillCount}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* SKILLS CONTAINER */}
        {filteredSkills.length === 0 ? (
          <div
            className="rounded-2xl p-8 text-center font-mono text-xs space-y-3 border"
            style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}
          >
            <p>No technologies matched &ldquo;{searchQuery}&rdquo;.</p>
            <button
              type="button"
              onClick={() => { setSearchQuery(''); setActiveTab('all'); }}
              className="px-4 py-2 rounded-xl font-bold cursor-pointer"
              style={{ background: 'var(--color-accent)', color: 'var(--color-accent-contrast)' }}
            >
              Reset Skill Filters
            </button>
          </div>
        ) : activeViewMode === 'grid' ? (
          <div className="space-y-4">
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(clamp(140px, 14vw, 220px), 1fr))',
                gap: 'var(--gap-sm)',
                alignItems: 'start',
                width: '100%',
              }}
            >
              {filteredSkills.map((skill, index) => {
                const linkedCount = projects.filter((p) => isProjectUsingTech(p, skill.name)).length;
                const isSelected = activeSkillData?.name === skill.name && Boolean(selectedSkill);
                return (
                  <SkillCard
                    key={skill.id || `${skill.name}-${index}`}
                    skill={skill}
                    isSelected={isSelected}
                    linkedCount={linkedCount}
                    onClick={() => setSelectedSkill(isSelected ? null : skill)}
                  />
                );
              })}
            </div>

            {/* Clean Inline Selected Skill & Linked Projects Inspector Bar */}
            {selectedSkill && (
              <div
                className="rounded-2xl p-4 border shadow-lg animate-fade-in space-y-3"
                style={{
                  background: 'var(--color-surface)',
                  borderColor: 'var(--color-border-accent)',
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b" style={{ borderColor: 'var(--color-border)' }}>
                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center border"
                      style={{ background: 'var(--color-surface-2)', borderColor: 'var(--color-border)', color: 'var(--color-text)' }}
                    >
                      <GetTechLogo name={selectedSkill.name} className="w-4 h-4 object-contain" />
                    </div>
                    <div>
                      <h4 className="text-sm font-mono font-bold" style={{ color: 'var(--color-text)' }}>
                        {selectedSkill.name}
                      </h4>
                      <span className="text-[11px] font-mono uppercase" style={{ color: 'var(--color-text-muted)' }}>
                        {selectedSkill.category} &bull; {selectedSkill.level || 'Expert'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => filterProjectsWithTech(selectedSkill.name)}
                      className="px-3 py-1.5 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer hover:opacity-90"
                      style={{ background: 'var(--color-accent)', color: 'var(--color-accent-contrast)' }}
                    >
                      <span>{linkedToSelected.length > 0 ? `Filter Projects (${linkedToSelected.length})` : 'Explore Projects'}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedSkill(null)}
                      aria-label="Close skill details"
                      className="p-1.5 rounded-lg border cursor-pointer touch-target-exempt"
                      style={{ background: 'var(--color-surface-2)', borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {linkedToSelected.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {linkedToSelected.map((p, idx) => (
                      <button
                        key={p.id || idx}
                        type="button"
                        onClick={() => filterProjectsWithTech(selectedSkill.name)}
                        className="p-2.5 rounded-xl border flex items-center justify-between gap-2 text-left transition-colors hover:border-accent cursor-pointer"
                        style={{ background: 'var(--color-surface-2)', borderColor: 'var(--color-border)' }}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <img
                            src={p.image || '/tech1.jpg'}
                            alt={p.title}
                            loading="lazy"
                            decoding="async"
                            onError={(e) => { e.currentTarget.src = '/tech1.jpg'; }}
                            className="w-8 h-8 rounded-lg object-cover flex-shrink-0 border"
                            style={{ borderColor: 'var(--color-border)' }}
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-sans font-bold truncate" style={{ color: 'var(--color-text)' }}>
                              {p.title}
                            </p>
                            <p className="text-[10px] font-mono truncate" style={{ color: 'var(--color-text-muted)' }}>
                              {p.category}
                            </p>
                          </div>
                        </div>
                        <FolderGit2 className="w-3.5 h-3.5 flex-shrink-0" style={{ color: 'var(--color-accent)' }} />
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>
                    Core engineering competency applied across production systems, algorithms, and backend services.
                  </p>
                )}
              </div>
            )}
          </div>
        ) : (
          /* CLI TERMINAL VIEW */
          <div
            className="rounded-2xl p-4 font-mono text-xs space-y-1.5 overflow-x-auto border"
            style={{ background: '#0d0d12', borderColor: 'var(--color-border)', color: 'var(--color-accent)' }}
          >
            <div className="flex items-center gap-2 pb-2" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
              <span className="w-3 h-3 rounded-full bg-red-500/80 inline-block" />
              <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
              <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
              <span className="text-[10px] ml-2 text-zinc-400">ratul@dev: ~/skills --list</span>
            </div>
            {filteredSkills.map((skill, idx) => {
              const matchedProjects = projects.filter((p) => isProjectUsingTech(p, skill.name));
              const numLabel = String(idx + 1).padStart(2, '0');
              return (
                <button
                  key={skill.id || `${skill.name}-${idx}`}
                  type="button"
                  onClick={() => filterProjectsWithTech(skill.name)}
                  className="w-full flex items-center justify-between gap-2 p-2 rounded hover:bg-white/5 cursor-pointer transition-colors text-left"
                >
                  <span className="text-zinc-200 font-bold">[{numLabel}] {skill.name}</span>
                  <span className="text-zinc-400 uppercase text-[10px]">{skill.category}</span>
                  <div className="flex items-center gap-2">
                    {matchedProjects.length > 0 && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-400 font-bold">
                        {matchedProjects.length} Projects
                      </span>
                    )}
                    <span className="text-sky-400 font-bold">{skill.level || 'Expert'}</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}

      </div>
    </SectionWrapper>
  );
}
