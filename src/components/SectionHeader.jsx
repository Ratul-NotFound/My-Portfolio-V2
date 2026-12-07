'use client';
import { useReveal } from '@/hooks/useReveal';

export default function SectionHeader({ number = '01', category = '', title = '', highlight = '', headingAs = 'h2' }) {
  const [ref, inView] = useReveal({ threshold: 0.08, rootMargin: '40px' });
  const HeadingTag = headingAs === 'h1' ? 'h1' : 'h2';

  return (
    <div
      ref={ref}
      className={`reveal text-center mx-auto ${inView ? 'in-view' : ''}`}
      style={{
        maxWidth: 'var(--container-inner)',
        width: '100%',
        marginBottom: 'var(--gap-lg)',
        paddingTop: 'var(--gap-sm)',
      }}
    >
      {/* Architectural Index Eyebrow */}
      <div
        className="inline-flex items-center justify-center gap-2.5 font-mono mb-2.5"
        style={{ fontSize: 'var(--text-xs)' }}
      >
        <span style={{ color: 'var(--color-accent)', fontWeight: 700 }}>{number}</span>
        <span
          aria-hidden="true"
          className="w-5 h-[1px]"
          style={{ backgroundColor: 'var(--color-border-accent)' }}
        />
        <span style={{ color: 'var(--color-text-muted)', fontWeight: 600 }} className="uppercase tracking-[0.2em]">
          {category}
        </span>
      </div>

      {/* Main Title */}
      <HeadingTag
        className="font-black tracking-tight leading-tight"
        style={{ color: 'var(--color-text)', fontSize: 'var(--text-5xl)' }}
      >
        {title}{' '}
        {highlight && (
          <span style={{ color: 'var(--color-accent)' }}>
            {highlight}
          </span>
        )}
      </HeadingTag>
    </div>
  );
}
