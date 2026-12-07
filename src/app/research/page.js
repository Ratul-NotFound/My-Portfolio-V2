import { getPortfolioData } from '@/lib/supabase';
import StandalonePageLayout from '@/components/StandalonePageLayout';
import Research from '@/components/Research';
import StructuredData from '@/components/StructuredData';
import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Research & Publications | Mahmud Hasan Ratul — AI & TinyML',
  description: 'Academic research papers, conference publications, and AI investigations by Mahmud Hasan Ratul in TinyML, edge sensor networks, and LLM systems.',
  path: '/research',
  keywords: ['Mahmud Hasan Ratul Research', 'TinyML Research Bangladesh', 'AI Publications'],
});

export default async function ResearchPage() {
  const data = await getPortfolioData();

  return (
    <StandalonePageLayout initialData={data}>
      <StructuredData
        data={data}
        path="/research"
        pageTitle={metadata.title}
        pageDescription={metadata.description}
        includeResearch
      />
      <Research researchPapers={data.researchPapers} headingAs="h1" />
    </StandalonePageLayout>
  );
}
