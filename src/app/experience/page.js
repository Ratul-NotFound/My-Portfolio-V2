import { getPortfolioData } from '@/lib/supabase';
import StandalonePageLayout from '@/components/StandalonePageLayout';
import Experience from '@/components/Experience';
import StructuredData from '@/components/StructuredData';
import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Work Experience & Roles | Mahmud Hasan Ratul',
  description: 'Software engineering experience, technical roles, and leadership positions held by Mahmud Hasan Ratul including DIUCPC Vice President.',
  path: '/experience',
  keywords: ['Mahmud Hasan Ratul Experience', 'DIUCPC Vice President', 'Software Engineer Resume'],
});

export default async function ExperiencePage() {
  const data = await getPortfolioData();

  return (
    <StandalonePageLayout initialData={data}>
      <StructuredData
        data={data}
        path="/experience"
        pageTitle={metadata.title}
        pageDescription={metadata.description}
      />
      <Experience experiences={data.experiences} headingAs="h1" />
    </StandalonePageLayout>
  );
}
