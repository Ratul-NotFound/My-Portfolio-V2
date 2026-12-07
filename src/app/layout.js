import './globals.css';
import localFont from 'next/font/local';
import { ThemeProvider } from '@/context/ThemeContext';
import SmoothCursor from '@/components/ux/SmoothCursor';
import { SITE_URL, DEFAULT_OG_IMAGE, CORE_KEYWORDS } from '@/lib/seo';

const geistSans = localFont({
  src: './fonts/GeistVF.woff',
  variable: '--font-sans',
  weight: '100 900',
  display: 'swap',
});

const geistMono = localFont({
  src: './fonts/GeistMonoVF.woff',
  variable: '--font-mono',
  weight: '100 900',
  display: 'swap',
});

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Mahmud Hasan Ratul — Full-Stack Developer & AI Automation Engineer',
  description: 'Portfolio of Mahmud Hasan Ratul — Full-Stack Developer, AI Automation Engineer, and Edge AI Researcher building Next.js web systems, autonomous RAG workflows, and scalable cloud platforms.',
  keywords: CORE_KEYWORDS,
  authors: [{ name: 'Mahmud Hasan Ratul', url: 'https://github.com/Ratul-NotFound' }],
  creator: 'Mahmud Hasan Ratul',
  publisher: 'Mahmud Hasan Ratul',
  category: 'technology',
  manifest: '/manifest.webmanifest',
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    title: 'Mahmud Hasan Ratul — Full-Stack Developer & AI Automation Engineer',
    description: 'Portfolio of Mahmud Hasan Ratul — Architecting High-Performance Next.js Web Applications, Autonomous AI Workflows & Edge AI Platforms.',
    url: `${SITE_URL}/`,
    siteName: 'Mahmud Hasan Ratul Portfolio',
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: 'Mahmud Hasan Ratul — Full-Stack Developer & AI Automation Engineer',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Mahmud Hasan Ratul — Full-Stack Developer & AI Automation Engineer',
    description: 'Architecting High-Performance Web Systems, Autonomous AI Workflows & Edge AI Platforms.',
    images: [DEFAULT_OG_IMAGE],
  },
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/icon.svg', type: 'image/svg+xml' }
    ],
    shortcut: '/favicon.svg',
    apple: '/favicon.svg',
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('portfolio-theme');if(t==='light'){document.documentElement.classList.add('light');}}catch(e){}})();`;

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="antialiased" suppressHydrationWarning>
        <ThemeProvider>
          <SmoothCursor />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
