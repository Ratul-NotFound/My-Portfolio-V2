import { getPortfolioData } from '@/lib/supabase';
import PortfolioApp from '@/components/PortfolioApp';
import StructuredData from '@/components/StructuredData';
import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Mahmud Hasan Ratul — Full-Stack Developer & AI Automation Engineer',
  description: 'Portfolio of Mahmud Hasan Ratul — Full-Stack Developer, AI Automation Engineer, and Edge AI Researcher building Next.js web systems, autonomous RAG workflows, and scalable cloud platforms.',
  path: '/',
});

export default async function Home() {
  const data = await getPortfolioData();

  return (
    <>
      <StructuredData
        data={data}
        path="/"
        pageTitle={metadata.title}
        pageDescription={metadata.description}
        includeProjects
        includeResearch
      />
      <PortfolioApp initialData={data} />
    </>
  );
}
