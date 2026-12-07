'use client';
import {
  GraduationCap,
  MapPin,
} from 'lucide-react';
import SectionWrapper from './SectionWrapper';
import SectionHeader from './SectionHeader';
import { useReveal } from '@/hooks/useReveal';
import { useSyncedPortfolioData } from '@/context/PortfolioContext';
import { sanitizeHref } from '@/lib/sanitize';

const DEFAULT_AVATAR = '/images/profile/Profile Pic Without BG.png';

export default function About({ personInfo: propPersonInfo = {}, stats: propStats = [], education: propEducation = [], headingAs = 'h2' }) {
  const syncedData = useSyncedPortfolioData();
  const personInfo = (syncedData?.personInfo && Object.keys(syncedData.personInfo).length > 0)
    ? syncedData.personInfo
    : propPersonInfo;
  const stats = (syncedData?.stats && syncedData.stats.length > 0) ? syncedData.stats : propStats;
  const education = (syncedData?.education && syncedData.education.length > 0) ? syncedData.education : propEducation;

  const [imageRef, imageInView] = useReveal({ threshold: 0.05 });
  const [contentRef, contentInView] = useReveal({ threshold: 0.05 });

  const edu = (education && education.length > 0) ? education[0] : {
    degree: 'B.Sc. in Computer Science & Engineering',
    institution: 'Daffodil International University (DIU)',
    period: '2021 - Present',
    cgpa: '3.85 / 4.00',
  };

  const name = personInfo.name || 'Mahmud Hasan Ratul';
  const role = personInfo.title || personInfo.role || 'Full-Stack Developer & AI Automation Engineer';
  const location = personInfo.location || 'Savar, Dhaka, BD';
  const status = personInfo.status || personInfo.availability || 'Available for Roles';
  const rawAvatar = personInfo.avatar || personInfo.avatar_url || DEFAULT_AVATAR;
  const avatar = rawAvatar === '/images/profile/pp2.png' ? DEFAULT_AVATAR : sanitizeHref(rawAvatar, DEFAULT_AVATAR);

  const bioText = personInfo.about || personInfo.bio ||
    'B.Sc in CSE at Daffodil International University. Specializing in Next.js production platforms, RAG document search engines, and embedded Edge AI deployments.';

  const headline = personInfo.aboutHeadline ||
    'Architecting high-performance web systems and autonomous AI workflows.';

  const displayStats = (stats && stats.length > 0)
    ? stats.slice(0, 4).map((s) => ({
        num: s.value || '—',
        label: s.label || 'Metric',
        sub: s.description || '',
      }))
    : [
        { num: '15+', label: 'Production Apps', sub: 'Full-Stack Web Systems' },
        { num: '04', label: 'Research Papers', sub: 'Edge AI & RAG' },
        { num: '08', label: 'Competitions Won', sub: 'National & Hackathons' },
        { num: '1,400+', label: 'Code Commits', sub: 'Production Repositories' },
      ];

  const coreStack = Array.isArray(personInfo.skills) && personInfo.skills.length > 0
    ? personInfo.skills
    : ['Next.js 14', 'React', 'TypeScript', 'Python', 'LangChain & RAG', 'Edge AI / TinyML', 'Tailwind CSS'];

  return (
    <SectionWrapper id="about" variant="flip-left">
      <div className="w-full relative z-10" style={{ maxWidth: 'var(--container-inner)', margin: '0 auto' }}>

        <SectionHeader
          number="02"
          category="Biography & Profile"
          title="Background &"
          highlight="Engineering Roots"
          headingAs={headingAs}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end mt-2">

          {/* LEFT: Portrait */}
          <div
            ref={imageRef}
            className={`lg:col-span-5 relative flex flex-col items-center justify-end select-none reveal-left ${imageInView ? 'in-view' : ''}`}
          >
            <div
              className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[300px] h-[350px] rounded-full blur-[100px] pointer-events-none opacity-30"
              style={{
                background: 'radial-gradient(circle, var(--color-accent) 0%, rgba(168,85,247,0.35) 60%, transparent 80%)',
              }}
            />

            <div className="relative z-10 w-full max-w-[340px] sm:max-w-[400px] h-[380px] sm:h-[460px] flex items-end justify-center animate-float-slow">
              <img
                src={avatar}
                alt={name}
                draggable={false}
                onError={(e) => {
                  if (!e.currentTarget.dataset.fallbackTried) {
                    e.currentTarget.dataset.fallbackTried = '1';
                    e.currentTarget.src = '/pp2.png';
                  }
                }}
                className="relative z-10 object-contain object-bottom w-full h-full pointer-events-none"
                style={{
                  filter: 'drop-shadow(0 18px 32px rgba(0,0,0,0.45)) drop-shadow(0 0 28px var(--color-accent-glow))',
                }}
              />
            </div>

            <div
              className={`w-full pt-2.5 flex items-center justify-between gap-2 font-mono text-[11px] border-t reveal ${imageInView ? 'in-view' : ''}`}
              style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-muted)', transitionDelay: '0.15s' }}
            >
              <span className="flex items-center gap-1.5 text-emerald-500 font-bold uppercase tracking-wider truncate">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0" />
                <span className="truncate">{status}</span>
              </span>
              <span className="flex items-center gap-1 flex-shrink-0">
                <MapPin className="w-3.5 h-3.5" style={{ color: 'var(--color-accent)' }} />
                <span>{location}</span>
              </span>
            </div>
          </div>

          {/* RIGHT: Editorial Typography, Education & Metrics */}
          <div
            ref={contentRef}
            className={`lg:col-span-7 flex flex-col justify-center space-y-5 stagger-parent ${contentInView ? 'inview-trigger' : ''}`}
          >
            <div className="space-y-2.5">
              <div
                className="reveal text-[11px] sm:text-xs font-mono font-bold uppercase tracking-[0.18em]"
                style={{ color: 'var(--color-accent)' }}
              >
                {role}
              </div>

              <h3
                className="reveal font-sans font-black text-2xl sm:text-3xl lg:text-4xl leading-tight tracking-tight"
                style={{ color: 'var(--color-text)' }}
              >
                {headline}
              </h3>

              <p
                className="reveal font-sans text-sm sm:text-base leading-relaxed max-w-xl"
                style={{ color: 'var(--color-text-muted)' }}
              >
                {bioText}
              </p>
            </div>

            {/* Education Callout */}
            <div
              className="reveal p-3.5 rounded-2xl border flex items-center gap-3 min-w-0"
              style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)' }}
            >
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 border"
                style={{ background: 'var(--color-surface-2)', borderColor: 'var(--color-border)', color: 'var(--color-accent)' }}
              >
                <GraduationCap className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-bold font-sans truncate" style={{ color: 'var(--color-text)' }}>
                  {edu.degree}
                </div>
                <div className="text-[11px] font-sans flex flex-wrap items-center gap-x-1.5" style={{ color: 'var(--color-text-muted)' }}>
                  <span className="truncate">{edu.institution}</span>
                  <span>&bull;</span>
                  <span>{edu.period}</span>
                  {edu.cgpa && (
                    <>
                      <span>&bull;</span>
                      <span className="font-mono font-bold" style={{ color: 'var(--color-accent)' }}>
                        CGPA {edu.cgpa}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Impact Metrics Grid */}
            <div
              className="reveal grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 py-3 border-t border-b"
              style={{ borderColor: 'var(--color-border)' }}
            >
              {displayStats.map((m) => (
                <div key={m.label} className="space-y-0.5">
                  <div
                    className="text-2xl sm:text-3xl font-black font-mono leading-none tracking-tight"
                    style={{ color: 'var(--color-text)' }}
                  >
                    {m.num}
                  </div>
                  <div
                    className="text-[11px] font-mono font-bold uppercase tracking-wider"
                    style={{ color: 'var(--color-accent)' }}
                  >
                    {m.label}
                  </div>
                  {m.sub && (
                    <div className="text-[10px] font-sans leading-tight" style={{ color: 'var(--color-text-muted)' }}>
                      {m.sub}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Core Stack Inline Summary */}
            <div className="reveal flex flex-wrap items-center gap-x-2 gap-y-1 pt-0.5 text-xs font-mono">
              <span className="uppercase tracking-widest text-[10px] font-bold mr-1" style={{ color: 'var(--color-text-faint)' }}>
                Focus
              </span>
              {coreStack.map((tech, i) => (
                <span key={tech} className="inline-flex items-center gap-2 font-semibold" style={{ color: 'var(--color-text-muted)' }}>
                  <span style={{ color: 'var(--color-text)' }}>{tech}</span>
                  {i < coreStack.length - 1 && (
                    <span aria-hidden="true" style={{ color: 'var(--color-border-strong)' }}>&middot;</span>
                  )}
                </span>
              ))}
            </div>
          </div>

        </div>
      </div>
    </SectionWrapper>
  );
}
