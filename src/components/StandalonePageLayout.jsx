'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ScrollProgress from '@/components/ScrollProgress';
import { getPortfolioData } from '@/lib/supabase';
import { PortfolioDataProvider } from '@/context/PortfolioContext';

const AIAssistant = dynamic(() => import('@/components/ai/AIAssistant'), { ssr: false });

export default function StandalonePageLayout({ initialData, children }) {
  const [data, setData] = useState(initialData || {});

  useEffect(() => {
    let mounted = true;
    if (typeof window !== 'undefined' && !window.location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }

    getPortfolioData()
      .then((freshData) => {
        if (mounted && freshData) {
          setData(freshData);
        }
      })
      .catch((err) => {
        console.warn('Portfolio data sync check:', err);
      });

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <PortfolioDataProvider value={data}>
      <main className="relative min-h-screen w-full max-w-full flex flex-col justify-between" style={{ overflowX: 'clip' }}>
        {/* Scroll Progress Bar */}
        <ScrollProgress />

        {/* AI Assistant Floating Widget */}
        <AIAssistant data={data} />

        {/* Navbar */}
        <Navbar personInfo={data.personInfo} />

        {/* Page Main Content Container with navbar clearance */}
        <div className="w-full flex-1 pt-16 sm:pt-20 flex flex-col justify-center">
          {children}
        </div>

        {/* Footer */}
        <Footer personInfo={data.personInfo} />
      </main>
    </PortfolioDataProvider>
  );
}
