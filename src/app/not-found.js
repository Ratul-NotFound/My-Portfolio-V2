import Link from 'next/link';

export default function NotFound() {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center text-center p-6"
      style={{ background: 'var(--color-bg)', color: 'var(--color-text)' }}
    >
      <h1 className="text-6xl font-black font-mono mb-4" style={{ color: 'var(--color-accent)' }}>
        404
      </h1>
      <h2 className="text-xl font-bold font-sans mb-2" style={{ color: 'var(--color-text)' }}>
        Page Not Found
      </h2>
      <p className="text-sm font-sans mb-6 max-w-md" style={{ color: 'var(--color-text-muted)' }}>
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        href="/"
        className="px-5 py-2.5 rounded-xl font-bold font-mono text-xs hover:opacity-90 transition-opacity"
        style={{ background: 'var(--color-accent)', color: 'var(--color-accent-contrast)' }}
      >
        Return Home
      </Link>
    </div>
  );
}
