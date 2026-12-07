'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowUp, Terminal, Clock } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from './SocialIcons';
import Magnetic from './ux/Magnetic';
import { useSyncedPortfolioData } from '@/context/PortfolioContext';
import { sanitizeHref } from '@/lib/sanitize';

const NAV_LINKS = [
  { id: 'hero',       path: '/',           label: 'Home' },
  { id: 'about',      path: '/about',      label: 'About' },
  { id: 'skills',     path: '/skills',     label: 'Skills' },
  { id: 'projects',   path: '/projects',   label: 'Projects' },
  { id: 'research',   path: '/research',   label: 'Research' },
  { id: 'experience', path: '/experience', label: 'Experience' },
  { id: 'activities', path: '/activities', label: 'Activities' },
  { id: 'contact',    path: '/contact',    label: 'Contact' },
];

export default function Footer({ personInfo: propPersonInfo = {} }) {
  const syncedData = useSyncedPortfolioData();
  const personInfo = (syncedData?.personInfo && Object.keys(syncedData.personInfo).length > 0)
    ? syncedData.personInfo
    : propPersonInfo;

  const [time, setTime] = useState('--:--:--');
  const [year, setYear] = useState(2026);

  useEffect(() => {
    setYear(new Date().getFullYear());
    const tick = () => setTime(
      new Date().toLocaleTimeString('en-US', { timeZone: 'Asia/Dhaka', hour: '2-digit', minute: '2-digit', second: '2-digit' })
    );
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const handleNavClick = (e, link) => {
    const el = document.getElementById(link.id);
    if (el) {
      e.preventDefault();
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const name = personInfo.name || 'Mahmud Hasan Ratul';
  const title = personInfo.title || personInfo.role || 'Full-Stack Developer & AI Automation Engineer';
  const tagline = personInfo.tagline || 'Architecting high-throughput full-stack web platforms, intelligent AI automation pipelines, and enterprise RAG search engines.';
  const status = personInfo.status || personInfo.availability || 'Available for Technical Roles & AI Research';
  const githubUrl = sanitizeHref(personInfo.github, 'https://github.com/Ratul-NotFound');
  const linkedinUrl = sanitizeHref(personInfo.linkedin, 'https://www.linkedin.com/in/mahmud-hasan-ratul');

  return (
    <footer
      className="pt-8 pb-24 sm:pb-16 md:py-12 relative z-10 text-xs font-mono"
      style={{ borderTop: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface-3)' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">

        {/* TOP: 3-column */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-6 items-start pb-6" style={{ borderBottom: '1px solid var(--color-border)' }}>

          {/* Brand & Tagline */}
          <div className="sm:col-span-2 md:col-span-5 space-y-3">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 border"
                style={{ background: 'var(--color-surface-2)', borderColor: 'var(--color-border-strong)' }}
              >
                <Terminal className="w-5 h-5" style={{ color: 'var(--color-accent)' }} />
              </div>
              <div className="min-w-0">
                <span className="text-base font-bold font-sans block truncate" style={{ color: 'var(--color-text)' }}>
                  {name}
                </span>
                <span className="text-xs font-semibold block truncate" style={{ color: 'var(--color-accent)' }}>
                  {title}
                </span>
              </div>
            </div>
            <p className="text-xs leading-relaxed font-sans max-w-sm" style={{ color: 'var(--color-text-muted)' }}>
              {tagline}
            </p>
            <div
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap max-w-full"
              style={{ background: 'var(--color-surface-2)', border: '1px solid var(--color-border-accent)', color: 'var(--color-accent)' }}
            >
              <span className="w-2 h-2 rounded-full animate-pulse flex-shrink-0" style={{ backgroundColor: 'var(--color-accent)' }} />
              <span className="truncate">{status}</span>
            </div>
          </div>

          {/* Quick Nav */}
          <div className="md:col-span-4 space-y-2.5">
            <span className="text-xs font-bold uppercase tracking-wider font-sans block" style={{ color: 'var(--color-text)' }}>
              Quick Navigation
            </span>
            <div className="grid grid-cols-2 gap-2">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.id}
                  href={link.path}
                  onClick={(e) => handleNavClick(e, link)}
                  className="text-xs font-semibold text-left py-1 transition-colors hover:text-accent text-text-muted"
                >
                  &rarr; {link.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Clock + Top */}
          <div className="md:col-span-3 flex flex-row sm:flex-col md:flex-col items-start md:items-end gap-4">
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider block" style={{ color: 'var(--color-text-muted)' }}>
                LOCAL TIME (DHAKA, BST)
              </span>
              <div
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold"
                style={{ background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
              >
                <Clock className="w-3.5 h-3.5" style={{ color: 'var(--color-accent)' }} />
                <span>{time}</span>
              </div>
            </div>
            <Magnetic>
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-transform hover:scale-105 cursor-pointer"
                style={{ background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
                aria-label="Back to top"
              >
                <span>Back to Top</span>
                <ArrowUp className="w-3.5 h-3.5" style={{ color: 'var(--color-accent)' }} />
              </button>
            </Magnetic>
          </div>
        </div>

        {/* BOTTOM: Credits (padded right on small/medium screens to clear AI Assistant launcher) */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] sm:pr-16" style={{ color: 'var(--color-text-muted)' }}>
          <div>
            &copy; {year} {name}. All rights reserved.
          </div>
          <div className="flex items-center gap-3">
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Visit GitHub profile"
              className="px-3 py-1.5 rounded-xl border flex items-center gap-1.5 transition-colors hover:border-accent hover:text-accent"
              style={{ background: 'var(--color-surface-2)', borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}
            >
              <GithubIcon className="w-3.5 h-3.5 fill-current" />
              <span>GitHub</span>
            </a>
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Visit LinkedIn profile"
              className="px-3 py-1.5 rounded-xl border flex items-center gap-1.5 transition-colors hover:border-accent hover:text-accent"
              style={{ background: 'var(--color-surface-2)', borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}
            >
              <LinkedinIcon className="w-3.5 h-3.5 fill-current" />
              <span>LinkedIn</span>
            </a>
          </div>
        </div>

      </div>
    </footer>
  );
}
