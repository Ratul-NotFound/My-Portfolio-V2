import './globals.css';
import localFont from 'next/font/local';
import { ThemeProvider } from '@/context/ThemeContext';
import SmoothCursor from '@/components/ux/SmoothCursor';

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
  metadataBase: new URL('https://ratul-notfound.github.io'),
  title: 'Mahmud Hasan Ratul — Full-Stack Developer & AI Automation Engineer',
  description: 'Executive Portfolio of Mahmud Hasan Ratul. Full-Stack Developer & AI Automation Engineer specializing in High-Performance Web Systems, Autonomous AI Workflows, and Scalable Cloud Architectures.',
  keywords: [
    'Mahmud Hasan Ratul',
    'Full-Stack Developer',
    'AI Automation Engineer',
    'Next.js 14',
    'React Developer',
    'AI Agent Workflows',
    'DIUCPC Vice President',
    'Full Stack Cloud Architect'
  ],
  authors: [{ name: 'Mahmud Hasan Ratul', url: 'https://github.com/Ratul-NotFound' }],
  openGraph: {
    title: 'Mahmud Hasan Ratul — Full-Stack Developer & AI Automation Engineer',
    description: 'Executive Portfolio of Mahmud Hasan Ratul. Architecting High-Performance Web Applications, Autonomous AI Workflows & Cloud Platforms.',
    url: '/',
    siteName: 'Mahmud Hasan Ratul Portfolio',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Mahmud Hasan Ratul — Full-Stack Developer & AI Automation Engineer',
    description: 'Architecting High-Performance Web Systems, Autonomous AI Workflows & Edge AI Platforms.',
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
