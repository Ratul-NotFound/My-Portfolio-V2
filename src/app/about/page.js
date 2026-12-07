import { getPortfolioData } from '@/lib/supabase';
import StandalonePageLayout from '@/components/StandalonePageLayout';
import About from '@/components/About';
import StructuredData from '@/components/StructuredData';
import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'About Mahmud Hasan Ratul | Background & Engineering Roots',
  description: 'Learn about Mahmud Hasan Ratul: CSE background at Daffodil International University, Full-Stack Next.js architecture philosophy, Edge AI focus, and engineering milestones.',
  path: '/about',
  keywords: ['Mahmud Hasan Ratul Biography', 'About Mahmud Ratul', 'DIU CSE'],
});

export default async function AboutPage() {
  const data = await getPortfolioData();

  return (
    <StandalonePageLayout initialData={data}>
      <StructuredData
        data={data}
        path="/about"
        pageTitle={metadata.title}
        pageDescription={metadata.description}
      />
      <About
        personInfo={data.personInfo}
        stats={data.stats}
        education={data.education}
        headingAs="h1"
      />
    </StandalonePageLayout>
  );
}
