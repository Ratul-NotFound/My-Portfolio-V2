import { getPortfolioData } from '@/lib/supabase';
import StandalonePageLayout from '@/components/StandalonePageLayout';
import Projects from '@/components/Projects';
import StructuredData from '@/components/StructuredData';
import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Projects & Case Studies | Mahmud Hasan Ratul',
  description: 'Production software systems, AI automation workflows, RAG document platforms, and scalable web apps built by Mahmud Hasan Ratul.',
  path: '/projects',
  keywords: ['Mahmud Hasan Ratul Projects', 'NeuroStack', 'AlgoFlowX', 'UniVibe'],
});

export default async function ProjectsPage() {
  const data = await getPortfolioData();

  return (
    <StandalonePageLayout initialData={data}>
      <StructuredData
        data={data}
        path="/projects"
        pageTitle={metadata.title}
        pageDescription={metadata.description}
        includeProjects
      />
      <Projects
        projects={data.projects}
        techSkills={data.techSkills}
        headingAs="h1"
      />
    </StandalonePageLayout>
  );
}
