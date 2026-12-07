'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Download, Mail } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from './SocialIcons';
import dynamic from 'next/dynamic';
import StrokeText from './StrokeText';
import SectionWrapper from './SectionWrapper';
import WordRotate from './ux/WordRotate';
import Magnetic from './ux/Magnetic';
import { downloadResumeFile } from '@/lib/downloadHelper';
import { useSyncedPortfolioData } from '@/context/PortfolioContext';
import { sanitizeHref, sanitizeEmail } from '@/lib/sanitize';

const HeroCanvas = dynamic(() => import('./three/HeroCanvas'), { ssr: false });

const containerVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1], staggerChildren: 0.08, delayChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } }
};

export default function Hero({ personInfo: propPersonInfo = {} }) {
  const syncedData = useSyncedPortfolioData();
  const personInfo = (syncedData?.personInfo && Object.keys(syncedData.personInfo).length > 0)
    ? syncedData.personInfo
    : propPersonInfo;

  const [fontSize, setFontSize] = useState(96);

  useEffect(() => {
    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      let size = 112;
      if (w < 380) size = 42;
      else if (w < 480) size = 50;
      else if (w < 640) size = 64;
      else if (w < 768) size = 76;
      else if (w < 1024) size = 88;
      else if (w < 1280) size = 100;
      else if (w < 1600) size = 112;
      else size = Math.min(130, Math.floor(w * 0.07));

      if (h <= 650) {
        size = Math.min(size, 58);
      } else if (h <= 820) {
        size = Math.min(size, 78);
      }
      setFontSize(size);
    };
    handleResize();
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const name = personInfo.name || 'Mahmud Hasan Ratul';
  const role = personInfo.title || personInfo.role || 'Full-Stack Developer & AI Automation Engineer';
  const resumeLink = sanitizeHref(personInfo.resumeUrl, '/Mahmud_Hasan_Ratul_CV.pdf');
  const tagline = personInfo.tagline || 'Building high-performance web systems, autonomous AI automation pipelines, and enterprise RAG document intelligence platforms.';
  const githubLink = sanitizeHref(personInfo.github, 'https://github.com/Ratul-NotFound');
  const linkedinLink = sanitizeHref(personInfo.linkedin, 'https://www.linkedin.com/in/mahmud-hasan-ratul');
  const safeEmail = sanitizeEmail(personInfo.email, 'mhratul.dev@gmail.com');
  const emailLink = `mailto:${safeEmail}`;

  return (
    <SectionWrapper id="hero" variant="recede" className="min-h-[100svh]">
      {/* 3D Background Canvas */}
      <HeroCanvas />

      {/* Ambient Spotlight */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 blur-[120px] rounded-full pointer-events-none z-0 opacity-50"
        style={{
          backgroundColor: 'var(--color-accent-glow)',
          width: 'clamp(200px, 50vw, 500px)',
          height: 'clamp(120px, 30vw, 300px)',
        }}
      />

      <motion.div
        className="w-full flex flex-col justify-center items-center relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center py-4 sm:py-6"
        style={{ isolation: 'isolate' }}
      >
        {/* Semantic H1 for accessibility and SEO */}
        <h1 className="sr-only">
          {name} — {role}
        </h1>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="w-full space-y-3 sm:space-y-5 lg:space-y-6"
        >
          {/* Status Pill */}
          <motion.div variants={itemVariants} className="inline-block max-w-full">
            <div className="inline-flex items-center gap-2 sm:gap-2.5 px-3 sm:px-4 py-1.5 rounded-full glass-panel text-[10px] sm:text-xs font-mono uppercase tracking-widest font-semibold max-w-[calc(100vw-2rem)] overflow-hidden">
              <span className="relative flex h-2 w-2 flex-shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ backgroundColor: 'var(--color-accent)' }} />
                <span className="relative inline-flex rounded-full h-2 w-2" style={{ backgroundColor: 'var(--color-accent)' }} />
              </span>
              <span style={{ color: 'var(--color-text)' }} className="truncate">
                <WordRotate words={['Full-Stack Developer', 'AI & Automation Engineer', 'Full-Stack Architect', 'DIUCPC VP Leader']} duration={2600} />
              </span>
            </div>
          </motion.div>

          {/* Animated Name */}
          <motion.div variants={itemVariants} className="w-full py-0.5 sm:py-2 flex justify-center">
            <StrokeText
              text={name}
              strokeColor="var(--color-accent)"
              fillColor="var(--color-text)"
              strokeWidth={fontSize < 70 ? 1 : 1.5}
              drawDuration={0.95}
              fillDelay={0.1}
              stagger={0.03}
              ease="power2.out"
              trigger="mount"
              fillMode="wipe"
              fontSize={fontSize}
              fontWeight={900}
              letterSpacing={fontSize < 70 ? -1 : -3}
              delay={0.2}
            />
          </motion.div>

          {/* Subtitle */}
          <motion.div variants={itemVariants} className="pt-1 sm:pt-2">
            <p className="text-sm sm:text-base lg:text-lg max-w-2xl mx-auto leading-relaxed font-sans" style={{ color: 'var(--color-text-muted)' }}>
              {tagline}
            </p>
          </motion.div>

          {/* CTA Buttons */}
          <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-center justify-center gap-2.5 sm:gap-4 pt-1 sm:pt-2">
            <Magnetic className="w-full sm:w-auto">
              <a
                href="#projects"
                className="w-full sm:w-auto px-7 py-3 rounded-2xl font-mono font-bold text-sm flex items-center justify-center gap-2 group cursor-pointer transition-opacity hover:opacity-90"
                style={{
                  background: 'var(--color-accent)',
                  color: 'var(--color-accent-contrast)',
                  boxShadow: '0 0 25px var(--color-accent-glow)'
                }}
              >
                <span>Explore Projects</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </a>
            </Magnetic>

            <Magnetic className="w-full sm:w-auto">
              <button
                type="button"
                onClick={() => downloadResumeFile(resumeLink, 'Mahmud_Hasan_Ratul_Resume.pdf')}
                className="w-full sm:w-auto px-7 py-3 rounded-2xl glass-panel font-mono font-bold text-sm flex items-center justify-center gap-2 group cursor-pointer transition-all hover:border-accent"
                style={{ color: 'var(--color-text)' }}
              >
                <Download className="w-4 h-4 group-hover:scale-110 transition-transform" style={{ color: 'var(--color-accent)' }} />
                <span>Download Resume</span>
              </button>
            </Magnetic>
          </motion.div>

          {/* Social Links */}
          <motion.div variants={itemVariants} className="flex items-center justify-center gap-3 sm:gap-4 pt-2 sm:pt-4">
            {[
              { href: githubLink, icon: <GithubIcon className="w-5 h-5 fill-current" />, label: 'GitHub' },
              { href: linkedinLink, icon: <LinkedinIcon className="w-5 h-5 fill-current" />, label: 'LinkedIn' },
              { href: emailLink, icon: <Mail className="w-5 h-5" />, label: 'Email' },
            ].map(({ href, icon, label }) => (
              <a
                key={label}
                href={href}
                target={label !== 'Email' ? '_blank' : undefined}
                rel={label !== 'Email' ? 'noopener noreferrer' : undefined}
                className="p-3 rounded-xl glass-button transition-colors"
                style={{ color: 'var(--color-text-muted)' }}
                aria-label={label}
              >
                {icon}
              </a>
            ))}
          </motion.div>
        </motion.div>
      </motion.div>
    </SectionWrapper>
  );
}
