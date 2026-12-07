'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Mail, Hand } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from './SocialIcons';
import { useSyncedPortfolioData } from '@/context/PortfolioContext';
import { sanitizeHref, sanitizeEmail } from '@/lib/sanitize';

const SECTIONS = [
  { id: 'hero',       number: '01', label: 'Home',       subtitle: 'Overview & Introduction',   path: '/' },
  { id: 'about',      number: '02', label: 'About',      subtitle: 'Biography & Core Focus',     path: '/about' },
  { id: 'skills',     number: '03', label: 'Skills',     subtitle: 'Technologies & Stack',      path: '/skills' },
  { id: 'projects',   number: '04', label: 'Projects',   subtitle: 'Featured Showcase & Demos', path: '/projects' },
  { id: 'research',   number: '05', label: 'Research',   subtitle: 'Publications & AI Lab',     path: '/research' },
  { id: 'experience', number: '06', label: 'Experience', subtitle: 'Career & Leadership',       path: '/experience' },
  { id: 'activities', number: '07', label: 'Activities', subtitle: 'Extracurricular & Roles',   path: '/activities' },
  { id: 'contact',    number: '08', label: 'Contact',    subtitle: 'Get In Touch',              path: '/contact' },
];

const iconBtn = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 40,
  height: 40,
  borderRadius: '50%',
  border: '1px solid var(--color-border)',
  background: 'var(--glass-bg)',
  backdropFilter: 'blur(12px)',
  cursor: 'pointer',
  transition: 'transform 0.25s ease, border-color 0.25s ease, color 0.25s ease',
  color: 'var(--color-text-muted)',
};

function SectionPreviewTooltip({ sec, isActive, isHovered }) {
  return (
    <div
      className={`pointer-events-none absolute left-full ml-4 top-1/2 -translate-y-1/2 w-60 rounded-2xl p-3 text-xs font-mono transition-all duration-200 z-50 shadow-xl backdrop-blur-xl flex flex-col gap-1.5 ${
        isHovered ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-2'
      }`}
      style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border-accent)',
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="px-1.5 py-0.5 rounded text-[10px] font-bold"
            style={{
              background: 'var(--color-surface-2)',
              color: 'var(--color-accent)',
              border: '1px solid var(--color-border-accent)',
            }}
          >
            {sec.number}
          </span>
          <span className="font-bold text-xs uppercase tracking-wider truncate" style={{ color: 'var(--color-text)' }}>
            {sec.label}
          </span>
        </div>
        {isActive && (
          <span className="text-[9px] font-bold text-emerald-500 uppercase">Active</span>
        )}
      </div>
      <div className="text-[11px] font-sans truncate" style={{ color: 'var(--color-text-muted)' }}>
        {sec.subtitle}
      </div>
    </div>
  );
}

export default function FloatingSideControls({ personInfo: propPersonInfo = {} }) {
  const syncedData = useSyncedPortfolioData();
  const personInfo = (syncedData?.personInfo && Object.keys(syncedData.personInfo).length > 0)
    ? syncedData.personInfo
    : propPersonInfo;

  const router = useRouter();
  const [active, setActive] = useState(0);
  const [hoveredId, setHoveredId] = useState(null);

  useEffect(() => {
    let rafId = null;
    let cachedOffsets = [];

    const measure = () => {
      cachedOffsets = SECTIONS.map((sec, idx) => {
        const el = document.getElementById(sec.id);
        return { idx, top: el ? el.offsetTop : -1 };
      });
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        if (!cachedOffsets.length || cachedOffsets.some((s) => s.top === -1)) {
          measure();
        }
        const mid = window.scrollY + window.innerHeight * 0.4;
        let cur = 0;
        for (const item of cachedOffsets) {
          if (item.top >= 0 && mid >= item.top) cur = item.idx;
        }
        setActive(cur);
        rafId = null;
      });
    };

    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure, { passive: true });
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    ro?.observe(document.body);
    onScroll();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
      ro?.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const scrollTo = (secOrId) => {
    const target = typeof secOrId === 'string'
      ? SECTIONS.find((s) => s.id === secOrId) || { id: secOrId, path: `/${secOrId}` }
      : secOrId;

    const el = target?.id ? document.getElementById(target.id) : null;
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else if (target?.path) {
      router.push(target.path);
    }
  };

  const githubUrl = sanitizeHref(personInfo?.github, 'https://github.com/Ratul-NotFound');
  const linkedinUrl = sanitizeHref(personInfo?.linkedin, 'https://www.linkedin.com/in/mahmud-hasan-ratul');
  const emailAddr = sanitizeEmail(personInfo?.email, 'mhratul.dev@gmail.com');

  return (
    <>
      {/* Left section nav bar (2xl+ screens only) */}
      <nav
        aria-label="Section Navigation"
        className="fixed left-6 top-1/2 -translate-y-1/2 z-40 hidden 2xl:flex flex-col items-start gap-3 pointer-events-auto"
      >
        {SECTIONS.map((sec, idx) => (
          <button
            key={sec.id}
            type="button"
            onClick={() => scrollTo(sec)}
            onMouseEnter={() => setHoveredId(sec.id)}
            onMouseLeave={() => setHoveredId(null)}
            className="group relative flex items-center cursor-pointer py-1.5 px-1 touch-target-exempt"
            aria-label={`Scroll to ${sec.label}`}
          >
            <span
              className="h-[3px] transition-all duration-300 rounded-full group-hover:w-9"
              style={{
                width: active === idx ? '2.25rem' : '1.25rem',
                backgroundColor: active === idx ? 'var(--color-accent)' : 'var(--color-border-strong)',
                boxShadow: active === idx ? '0 0 10px var(--color-accent-glow)' : 'none',
              }}
            />
            <SectionPreviewTooltip
              sec={sec}
              isActive={active === idx}
              isHovered={hoveredId === sec.id}
            />
          </button>
        ))}
      </nav>

      {/* Left social dock (2xl+ screens only) */}
      <aside
        aria-label="Social Profiles"
        className="fixed left-6 bottom-10 z-40 hidden 2xl:flex flex-col items-start gap-3.5 pointer-events-auto"
      >
        <button
          type="button"
          onClick={() => scrollTo(SECTIONS[7])}
          className="group relative flex items-center cursor-pointer"
          aria-label="Get in Touch"
        >
          <span
            className="flex h-11 w-11 items-center justify-center rounded-full transition-transform duration-300 group-hover:scale-110"
            style={{ ...iconBtn, width: 44, height: 44, color: 'var(--color-accent)', borderColor: 'var(--color-border-accent)' }}
          >
            <Hand className="h-5 w-5" />
          </span>
          <span
            className="pointer-events-none absolute left-full ml-3 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-mono font-bold opacity-0 group-hover:opacity-100 group-hover:translate-x-0 -translate-x-2 transition-all duration-200 flex items-center gap-1.5 shadow-xl"
            style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border-accent)', color: 'var(--color-accent)' }}
          >
            Get in Touch <Hand className="w-3.5 h-3.5" />
          </span>
        </button>

        {[
          { href: githubUrl, label: 'GitHub Profile', icon: <GithubIcon className="h-4 w-4" />, external: true },
          { href: linkedinUrl, label: 'LinkedIn', icon: <LinkedinIcon className="h-4 w-4" />, external: true },
          { href: `mailto:${emailAddr}`, label: emailAddr, icon: <Mail className="h-4 w-4" />, external: false },
        ].map(({ href, label, icon, external }) => (
          <a
            key={label}
            href={href}
            target={external ? '_blank' : undefined}
            rel={external ? 'noopener noreferrer' : undefined}
            className="group relative flex items-center"
            aria-label={label}
          >
            <span
              className="transition-all duration-200 group-hover:translate-x-1 group-hover:scale-110"
              style={iconBtn}
            >
              {icon}
            </span>
            <span
              className="pointer-events-none absolute left-full ml-3 whitespace-nowrap rounded-lg px-3 py-1 text-[11px] font-mono opacity-0 group-hover:opacity-100 group-hover:translate-x-0 -translate-x-2 transition-all duration-200 shadow-xl"
              style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
            >
              {label}
            </span>
          </a>
        ))}
      </aside>
    </>
  );
}
