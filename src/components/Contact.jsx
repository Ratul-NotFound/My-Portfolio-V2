'use client';
import { useState } from 'react';
import {
  Mail,
  MapPin,
  Clock,
  Send,
  Copy,
  Check,
  ArrowUpRight,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { GithubIcon, LinkedinIcon } from './SocialIcons';
import SectionWrapper from './SectionWrapper';
import SectionHeader from './SectionHeader';
import Magnetic from './ux/Magnetic';
import { submitContactMessage } from '@/lib/supabase';
import { useSyncedPortfolioData } from '@/context/PortfolioContext';
import { sanitizeHref, sanitizeEmail } from '@/lib/sanitize';

export default function Contact({ personInfo: propPersonInfo = {} }) {
  const syncedData = useSyncedPortfolioData();
  const personInfo = (syncedData?.personInfo && Object.keys(syncedData.personInfo).length > 0)
    ? syncedData.personInfo
    : propPersonInfo;

  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitState, setSubmitState] = useState('idle'); // 'idle' | 'sending' | 'sent' | 'local-preview' | 'error'
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [copied, setCopied] = useState(false);

  const email    = sanitizeEmail(personInfo.email, 'mhratul.dev@gmail.com');
  const location = personInfo.location || personInfo.address || 'Savar, Dhaka, Bangladesh';
  const github   = sanitizeHref(personInfo.github, 'https://github.com/Ratul-NotFound');
  const linkedin = sanitizeHref(personInfo.linkedin, 'https://www.linkedin.com/in/mahmud-hasan-ratul');
  const status   = personInfo.status || personInfo.availability || 'Available for Roles';

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitState === 'sending') return;
    setSubmitState('sending');
    setFeedbackMsg('');

    try {
      const res = await submitContactMessage(formData);
      if (res?.success && !res?.isMock) {
        setSubmitState('sent');
        setFeedbackMsg('Your message has been delivered.');
        setFormData({ name: '', email: '', subject: '', message: '' });
        setTimeout(() => setSubmitState('idle'), 5000);
      } else if (res?.isMock) {
        setSubmitState('local-preview');
        setFeedbackMsg(`Backend not connected on this preview — saved locally only. Please email ${email} directly.`);
      } else {
        setSubmitState('error');
        setFeedbackMsg(res?.error || `Failed to send message. Please email ${email} directly.`);
      }
    } catch (err) {
      setSubmitState('error');
      setFeedbackMsg(err?.message || `Failed to send message. Please email ${email} directly.`);
    }
  };

  return (
    <SectionWrapper id="contact" variant="glass-rise">
      <div className="w-full relative z-10" style={{ maxWidth: 'var(--container-inner)', margin: '0 auto' }}>

        <SectionHeader
          number="08"
          category="Direct Connection"
          title="Get In"
          highlight="Touch"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 w-full items-start mt-2">

          {/* LEFT: Direct Action Channels */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-8">
            <div className="space-y-4">
              <div
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-500"
                style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.28)' }}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>{status}</span>
              </div>

              <h3 className="font-sans font-black text-3xl sm:text-4xl leading-tight tracking-tight" style={{ color: 'var(--color-text)' }}>
                Let&apos;s start a <span style={{ color: 'var(--color-accent)' }}>conversation</span>.
              </h3>

              <p className="text-sm font-sans leading-relaxed max-w-md" style={{ color: 'var(--color-text-muted)' }}>
                Have a new project in mind, an engineering role to fill, or want to discuss AI workflows? Drop me a line anytime.
              </p>
            </div>

            {/* Direct Large Email Action */}
            <div className="space-y-2">
              <span className="text-[11px] font-mono uppercase tracking-widest block" style={{ color: 'var(--color-text-muted)' }}>
                Direct Email
              </span>
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={`mailto:${email}`}
                  className="font-mono text-base sm:text-lg font-bold transition-colors flex items-center gap-1.5 group hover:text-accent"
                  style={{ color: 'var(--color-text)' }}
                >
                  <span>{email}</span>
                  <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" style={{ color: 'var(--color-accent)' }} />
                </a>

                <button
                  type="button"
                  onClick={copyEmail}
                  aria-label="Copy email address"
                  className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold border transition-all cursor-pointer touch-target-exempt"
                  style={{
                    background: copied ? 'rgb(var(--color-accent-rgb) / 0.16)' : 'var(--color-surface-2)',
                    borderColor: copied ? 'var(--color-accent)' : 'var(--color-border)',
                    color: copied ? 'var(--color-accent)' : 'var(--color-text-muted)',
                  }}
                >
                  {copied ? (
                    <span className="flex items-center gap-1 text-emerald-500">
                      <Check className="w-3 h-3" /> Copied
                    </span>
                  ) : (
                    <span className="flex items-center gap-1">
                      <Copy className="w-3 h-3" /> Copy
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* Metadata Details */}
            <div className="grid grid-cols-2 gap-4 pt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest block mb-1" style={{ color: 'var(--color-text-faint)' }}>
                  Base Location
                </span>
                <div className="text-xs sm:text-sm font-sans font-bold flex items-center gap-1.5" style={{ color: 'var(--color-text)' }}>
                  <MapPin className="w-3.5 h-3.5 flex-shrink-0" style={{ color: 'var(--color-accent)' }} />
                  <span>{location}</span>
                </div>
              </div>

              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest block mb-1" style={{ color: 'var(--color-text-faint)' }}>
                  Typical Response
                </span>
                <div className="text-xs sm:text-sm font-mono font-bold flex items-center gap-1.5" style={{ color: 'var(--color-accent)' }}>
                  <Clock className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>Within 24 Hours</span>
                </div>
              </div>
            </div>

            {/* Social Links */}
            <div className="pt-2">
              <span className="text-[10px] font-mono uppercase tracking-widest block mb-2.5" style={{ color: 'var(--color-text-faint)' }}>
                Find Me On
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { href: github, icon: <GithubIcon className="w-4 h-4 fill-current" />, label: 'GitHub', external: true },
                  { href: linkedin, icon: <LinkedinIcon className="w-4 h-4 fill-current" />, label: 'LinkedIn', external: true },
                  { href: `mailto:${email}`, icon: <Mail className="w-4 h-4" />, label: 'Email', external: false },
                ].map(({ href, icon, label, external }) => (
                  <a
                    key={label}
                    href={href}
                    target={external ? '_blank' : undefined}
                    rel={external ? 'noopener noreferrer' : undefined}
                    className="px-3.5 py-2 rounded-xl flex items-center gap-2 text-xs font-mono font-semibold transition-all border hover:scale-105 hover:border-accent hover:text-accent"
                    style={{
                      background: 'var(--color-surface-2)',
                      borderColor: 'var(--color-border)',
                      color: 'var(--color-text)',
                    }}
                  >
                    {icon}
                    <span>{label}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT: Contact Form */}
          <div className="lg:col-span-7">
            <form onSubmit={handleSubmit} className="space-y-6 font-sans">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label htmlFor="contact-name" className="text-xs font-mono uppercase tracking-wider flex items-center justify-between" style={{ color: 'var(--color-text-muted)' }}>
                    <span>Your Name</span>
                    <span className="text-[10px]" style={{ color: 'var(--color-accent)' }}>*</span>
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="Your full name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full pb-3 pt-1 text-sm sm:text-base font-sans outline-none transition-colors bg-transparent border-b focus:border-accent"
                    style={{ color: 'var(--color-text)', borderColor: 'var(--color-border-strong)' }}
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="contact-email" className="text-xs font-mono uppercase tracking-wider flex items-center justify-between" style={{ color: 'var(--color-text-muted)' }}>
                    <span>Email Address</span>
                    <span className="text-[10px]" style={{ color: 'var(--color-accent)' }}>*</span>
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@company.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full pb-3 pt-1 text-sm sm:text-base font-sans outline-none transition-colors bg-transparent border-b focus:border-accent"
                    style={{ color: 'var(--color-text)', borderColor: 'var(--color-border-strong)' }}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="contact-subject" className="text-xs font-mono uppercase tracking-wider flex items-center justify-between" style={{ color: 'var(--color-text-muted)' }}>
                  <span>Subject / Inquiry</span>
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  placeholder="Project Collaboration / Full-Time Engineering Role"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="w-full pb-3 pt-1 text-sm sm:text-base font-sans outline-none transition-colors bg-transparent border-b focus:border-accent"
                  style={{ color: 'var(--color-text)', borderColor: 'var(--color-border-strong)' }}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="contact-message" className="text-xs font-mono uppercase tracking-wider flex items-center justify-between" style={{ color: 'var(--color-text-muted)' }}>
                  <span>Message Details</span>
                  <span className="text-[10px]" style={{ color: 'var(--color-accent)' }}>*</span>
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  required
                  placeholder="Hi Mahmud, I would love to discuss a project..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full pb-3 pt-1 text-sm sm:text-base font-sans outline-none transition-colors leading-relaxed bg-transparent border-b resize-none focus:border-accent"
                  style={{ color: 'var(--color-text)', borderColor: 'var(--color-border-strong)' }}
                />
              </div>

              {feedbackMsg && (
                <div
                  role="status"
                  className="p-3.5 rounded-xl text-xs font-mono flex items-start gap-2 border"
                  style={{
                    background: submitState === 'error'
                      ? 'rgba(239, 68, 68, 0.1)'
                      : submitState === 'local-preview'
                      ? 'rgba(245, 158, 11, 0.12)'
                      : 'rgba(34, 197, 94, 0.12)',
                    borderColor: submitState === 'error'
                      ? 'rgba(239, 68, 68, 0.35)'
                      : submitState === 'local-preview'
                      ? 'rgba(245, 158, 11, 0.35)'
                      : 'rgba(34, 197, 94, 0.35)',
                    color: submitState === 'error'
                      ? '#ef4444'
                      : submitState === 'local-preview'
                      ? '#f59e0b'
                      : '#22c55e',
                  }}
                >
                  {submitState === 'sent' ? <Check className="w-4 h-4 shrink-0 mt-0.5" /> : <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />}
                  <span>{feedbackMsg}</span>
                </div>
              )}

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <Magnetic>
                  <button
                    type="submit"
                    disabled={submitState === 'sending'}
                    className="px-8 py-3.5 rounded-2xl font-mono font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer transition-opacity hover:opacity-90 disabled:opacity-60"
                    style={{
                      background: submitState === 'sent' ? '#22c55e' : 'var(--color-accent)',
                      color: submitState === 'sent' ? '#000' : 'var(--color-accent-contrast)',
                      boxShadow: '0 0 25px var(--color-accent-glow)',
                    }}
                  >
                    {submitState === 'sending' ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Sending...</span>
                      </>
                    ) : submitState === 'sent' ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Message Sent</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Send Message</span>
                      </>
                    )}
                  </button>
                </Magnetic>

                <a
                  href={`mailto:${email}`}
                  className="text-[11px] font-mono underline hover:text-accent"
                  style={{ color: 'var(--color-text-muted)' }}
                >
                  Or open your email client directly
                </a>
              </div>
            </form>
          </div>

        </div>

      </div>
    </SectionWrapper>
  );
}
