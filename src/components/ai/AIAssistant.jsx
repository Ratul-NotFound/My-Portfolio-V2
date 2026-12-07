'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Bot, X, Send } from 'lucide-react';
import { sanitizeEmail, sanitizeHref } from '@/lib/sanitize';

export default function AIAssistant({ data = {} }) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [inputMsg, setInputMsg] = useState('');
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: "Hi! I'm Ratul AI, Mahmud's portfolio assistant. Ask me about his projects, research papers, work experience, activities, education, or tech stack!",
      timestamp: ''
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const chatBodyRef = useRef(null);
  const chatEndRef = useRef(null);
  const replyTimerRef = useRef(null);

  const person = data.personInfo || {};
  const projectsList = data.projects || [];
  const experiencesList = data.experiences || [];
  const researchList = data.researchPapers || [];
  const skillsList = data.techSkills || [];
  const activitiesList = data.activities || [];
  const educationList = data.education || [];

  useEffect(() => {
    setMessages((prev) =>
      prev.map((m, idx) => (idx === 0 && !m.timestamp
        ? { ...m, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
        : m))
    );
    return () => clearTimeout(replyTimerRef.current);
  }, []);

  useEffect(() => {
    if (isOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping, isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const navigateToSection = (sectionId, fallbackRoute) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      return true;
    }
    if (fallbackRoute) {
      router.push(fallbackRoute);
    }
    return false;
  };

  const promptChips = [
    { label: 'Projects', query: 'Show flagship projects' },
    { label: 'Research', query: 'Tell me about research papers' },
    { label: 'Experience', query: 'Tell me about work experience' },
    { label: 'Tech Stack', query: 'What is his tech stack?' },
    { label: 'Contact', query: 'How can I contact Mahmud?' },
  ];

  const generateAIResponse = (query) => {
    const q = query.toLowerCase();

    if (q.includes('research') || q.includes('paper') || q.includes('publication') || q.includes('ieee') || q.includes('springer') || q.includes('rag') || q.includes('tinyml')) {
      const topPapers = researchList.slice(0, 3).map((r) => `• ${r.title} (${r.venue || r.year})`).join('\n');
      const scrolled = navigateToSection('research', '/research');
      return {
        text: topPapers
          ? `Mahmud has authored ${researchList.length} research publications:\n\n${topPapers}\n\n${scrolled ? 'Scrolled to Research!' : 'Opening Research page...'}`
          : 'Check out the Research & Publications section for his AI/TinyML work.'
      };
    }

    if (q.includes('project') || q.includes('work') || q.includes('build') || q.includes('sipprq') || q.includes('portfolio')) {
      const topProjects = projectsList.slice(0, 3).map((p) => `• ${p.title}: ${p.description}`).join('\n');
      const scrolled = navigateToSection('projects', '/projects');
      return {
        text: topProjects
          ? `Here are Mahmud's featured projects:\n\n${topProjects}\n\n${scrolled ? 'Scrolled to Projects!' : 'Opening Projects page...'}`
          : 'Check out the Projects section for showcased builds.'
      };
    }

    if (q.includes('experience') || q.includes('job') || q.includes('role') || q.includes('intern') || q.includes('diucpc')) {
      const topExp = experiencesList.slice(0, 3).map((e) => `• ${e.role} at ${e.organization} (${e.period})`).join('\n');
      const scrolled = navigateToSection('experience', '/experience');
      return {
        text: topExp
          ? `Work & leadership roles:\n\n${topExp}\n\n${scrolled ? 'Scrolled to Experience!' : 'Opening Experience page...'}`
          : 'Check out the Experience timeline for career highlights.'
      };
    }

    if (q.includes('activity') || q.includes('activities') || q.includes('event') || q.includes('club') || q.includes('icpc') || q.includes('nasa') || q.includes('hult')) {
      const topAct = activitiesList.slice(0, 3).map((a) => `• ${a.title} — ${a.role}`).join('\n');
      const scrolled = navigateToSection('activities', '/activities');
      return {
        text: topAct
          ? `Extracurricular & leadership highlights:\n\n${topAct}\n\n${scrolled ? 'Scrolled to Activities!' : 'Opening Activities page...'}`
          : 'Check out the Activities section.'
      };
    }

    if (q.includes('tech') || q.includes('skill') || q.includes('stack') || q.includes('language') || q.includes('next') || q.includes('react') || q.includes('python')) {
      const names = skillsList.slice(0, 10).map((s) => s.name).join(', ');
      const scrolled = navigateToSection('skills', '/skills');
      return {
        text: `${names ? `Core stack: ${names}.` : 'Specializes in Next.js, React, Node.js, Python, and Edge AI.'}\n\n${scrolled ? 'Scrolled to Skills!' : 'Opening Skills page...'}`
      };
    }

    if (q.includes('education') || q.includes('university') || q.includes('degree') || q.includes('cgpa') || q.includes('diu')) {
      const edu = educationList[0];
      const scrolled = navigateToSection('about', '/about');
      return {
        text: edu
          ? `Education: ${edu.degree} at ${edu.institution} (${edu.period})${edu.cgpa ? ` — CGPA ${edu.cgpa}` : ''}.\n\n${scrolled ? 'Scrolled to About!' : 'Opening About page...'}`
          : 'Studying B.Sc. in CSE at Daffodil International University (DIU).'
      };
    }

    if (q.includes('contact') || q.includes('email') || q.includes('hire') || q.includes('reach') || q.includes('location')) {
      const scrolled = navigateToSection('contact', '/contact');
      const safeEmail = sanitizeEmail(person.email, 'mhratul.dev@gmail.com');
      const safeGit = sanitizeHref(person.github, 'https://github.com/Ratul-NotFound');
      return {
        text: `You can reach Mahmud via:\n• Email: ${safeEmail}\n• Location: ${person.location || 'Savar, Dhaka, Bangladesh'}\n• GitHub: ${safeGit}\n\n${scrolled ? 'Scrolled to Contact!' : 'Opening Contact page...'}`
      };
    }

    return {
      text: `${person.name || 'Mahmud Hasan Ratul'} is a ${person.title || person.role || 'Full-Stack Developer & AI Automation Engineer'} based in ${person.location || 'Dhaka, Bangladesh'}. ${person.about || person.bio || 'He builds high-performance web applications, AI automation pipelines, and scalable platforms.'}`
    };
  };

  const handleSend = (textToSend) => {
    const query = textToSend ?? inputMsg;
    if (!query.trim()) return;

    const userMsg = {
      sender: 'user',
      text: query.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputMsg('');
    setIsTyping(true);

    clearTimeout(replyTimerRef.current);
    replyTimerRef.current = setTimeout(() => {
      const response = generateAIResponse(query);
      const aiMsg = {
        sender: 'ai',
        text: response.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, aiMsg]);
      setIsTyping(false);
    }, 350);
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 font-mono select-none">
      {!isOpen && (
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="relative group flex justify-end"
        >
          <div
            className="hidden sm:block absolute right-16 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-xl text-xs font-mono font-bold whitespace-nowrap shadow-xl opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none translate-x-2 group-hover:translate-x-0"
            style={{
              background: 'var(--color-surface-2)',
              border: '1px solid var(--color-border)',
              color: 'var(--color-text)',
            }}
          >
            Portfolio Assistant
          </div>

          <button
            type="button"
            onClick={() => setIsOpen(true)}
            aria-label="Open Portfolio Assistant"
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-full shadow-2xl flex items-center justify-center cursor-pointer transition-transform duration-300 relative backdrop-blur-xl group-hover:scale-110 active:scale-95"
            style={{
              background: 'var(--color-surface)',
              border: '2px solid var(--color-accent)',
              boxShadow: '0 0 22px var(--color-accent-glow), 0 8px 20px rgba(0,0,0,0.35)',
            }}
          >
            <Bot className="w-5 h-5 sm:w-6 sm:h-6 transition-transform group-hover:scale-110" style={{ color: 'var(--color-accent)' }} />
            <span
              className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 shadow-md"
              style={{ borderColor: 'var(--color-surface)' }}
            />
          </button>
        </motion.div>
      )}

      {isOpen && (
        <div className="w-[calc(100vw-2rem)] max-w-[380px] relative z-50">
          <div className="flex justify-end pr-6 relative z-20">
            <div
              className="px-4 py-1 rounded-t-2xl text-[10px] font-mono font-bold flex items-center gap-1.5 shadow-md relative -mb-[1px]"
              style={{
                background: 'var(--color-surface)',
                borderTop: '1px solid var(--color-border-accent)',
                borderLeft: '1px solid var(--color-border-accent)',
                borderRight: '1px solid var(--color-border-accent)',
                color: 'var(--color-accent)',
              }}
            >
              <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: 'var(--color-accent)' }} />
              <span>RATUL AI // GUIDE</span>
            </div>
          </div>

          <div
            className="w-full h-[460px] sm:h-[480px] rounded-3xl rounded-tr-none flex flex-col overflow-hidden shadow-2xl relative z-10 border"
            style={{
              borderColor: 'var(--color-border)',
              background: 'var(--color-surface)',
            }}
          >
            <div
              className="absolute inset-x-0 top-0 h-[2px] z-30"
              style={{ background: 'linear-gradient(to right, transparent, var(--color-accent), transparent)' }}
            />

            {/* Header */}
            <div className="p-4 flex items-center justify-between border-b flex-shrink-0" style={{ borderColor: 'var(--color-border)', background: 'var(--color-surface-2)' }}>
              <div className="flex items-center gap-2.5">
                <div
                  className="w-8 h-8 rounded-xl flex items-center justify-center shadow-inner"
                  style={{ background: 'var(--color-surface-3)', border: '1px solid var(--color-border)' }}
                >
                  <Bot className="w-4 h-4" style={{ color: 'var(--color-accent)' }} />
                </div>
                <div>
                  <h3 className="text-xs font-bold font-sans flex items-center gap-1.5" style={{ color: 'var(--color-text)' }}>
                    <span>Portfolio Guide</span>
                    <span
                      className="text-[9px] font-mono px-1.5 py-0.5 rounded font-bold"
                      style={{ background: 'var(--color-surface-3)', color: 'var(--color-accent)', border: '1px solid var(--color-border-accent)' }}
                    >
                      READY
                    </span>
                  </h3>
                  <p className="text-[10px] font-mono" style={{ color: 'var(--color-text-muted)' }}>Quick Q&amp;A &amp; Navigation</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close assistant"
                className="p-1.5 rounded-lg transition-colors cursor-pointer touch-target-exempt"
                style={{ color: 'var(--color-text-muted)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Prompt Chips */}
            <div className="px-3 py-2 border-b flex gap-1.5 overflow-x-auto custom-scrollbar flex-shrink-0" style={{ borderColor: 'var(--color-border)', background: 'var(--color-surface-3)' }}>
              {promptChips.map((chip, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSend(chip.query)}
                  className="px-2.5 py-1 rounded-xl text-[10px] font-mono font-bold whitespace-nowrap transition-colors cursor-pointer shadow-sm hover:border-accent touch-target-exempt"
                  style={{
                    background: 'var(--color-surface-2)',
                    color: 'var(--color-text)',
                    border: '1px solid var(--color-border)',
                  }}
                >
                  {chip.label}
                </button>
              ))}
            </div>

            {/* Messages Body */}
            <div ref={chatBodyRef} className="flex-1 p-4 overflow-y-auto space-y-3 custom-scrollbar text-xs font-sans">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] p-3 rounded-2xl leading-relaxed whitespace-pre-wrap select-text ${
                      m.sender === 'user'
                        ? 'font-semibold rounded-tr-none shadow-md'
                        : 'rounded-tl-none font-mono text-[11px] shadow-sm'
                    }`}
                    style={m.sender === 'user' ? {
                      background: 'var(--color-accent)',
                      color: 'var(--color-accent-contrast)',
                    } : {
                      background: 'var(--color-surface-2)',
                      color: 'var(--color-text)',
                      border: '1px solid var(--color-border)',
                    }}
                  >
                    {m.text}
                  </div>
                  {m.timestamp && (
                    <span className="text-[9px] font-mono mt-1 px-1" style={{ color: 'var(--color-text-faint)' }}>{m.timestamp}</span>
                  )}
                </div>
              ))}

              {isTyping && (
                <div className="flex items-center gap-1.5 text-xs font-mono p-2" style={{ color: 'var(--color-text-muted)' }}>
                  <Bot className="w-3.5 h-3.5 animate-spin" style={{ color: 'var(--color-accent)' }} />
                  <span>Thinking...</span>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Chat Input Bar */}
            <div className="p-3 border-t flex-shrink-0" style={{ borderColor: 'var(--color-border)', background: 'var(--color-surface-2)' }}>
              <form
                onSubmit={(e) => { e.preventDefault(); handleSend(); }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  aria-label="Ask portfolio assistant"
                  value={inputMsg}
                  onChange={(e) => setInputMsg(e.target.value)}
                  placeholder="Ask about projects, research, skills..."
                  className="flex-1 px-3.5 py-2 rounded-xl text-xs outline-none font-mono transition-colors focus:border-accent"
                  style={{
                    background: 'var(--color-surface)',
                    border: '1px solid var(--color-border)',
                    color: 'var(--color-text)',
                  }}
                />
                <button
                  type="submit"
                  aria-label="Send message"
                  className="p-2 rounded-xl font-bold transition-opacity cursor-pointer shadow-md hover:opacity-90 touch-target-exempt"
                  style={{
                    background: 'var(--color-accent)',
                    color: 'var(--color-accent-contrast)',
                  }}
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
