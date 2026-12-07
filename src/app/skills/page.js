import { getPortfolioData } from '@/lib/supabase';
import StandalonePageLayout from '@/components/StandalonePageLayout';
import TechStack from '@/components/TechStack';
import StructuredData from '@/components/StructuredData';
import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Skills & Tech Stack | Mahmud Hasan Ratul',
  description: 'Technical stack and engineering capabilities of Mahmud Hasan Ratul across Next.js 14, React, TypeScript, Node.js, Python, PostgreSQL, LangChain RAG, and TinyML.',
  path: '/skills',
  keywords: ['Mahmud Hasan Ratul Skills', 'Next.js Developer Stack', 'LangChain RAG Skills'],
});

export default async function SkillsPage() {
  const data = await getPortfolioData();

  return (
    <StandalonePageLayout initialData={data}>
      <StructuredData
        data={data}
        path="/skills"
        pageTitle={metadata.title}
        pageDescription={metadata.description}
      />
      <TechStack
        categories={data.techCategories}
        skills={data.techSkills}
        projects={data.projects}
        headingAs="h1"
      />
    </StandalonePageLayout>
  );
}
