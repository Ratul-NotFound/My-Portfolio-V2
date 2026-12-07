import { getPortfolioData } from '@/lib/supabase';
import StandalonePageLayout from '@/components/StandalonePageLayout';
import Contact from '@/components/Contact';
import StructuredData from '@/components/StructuredData';
import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Contact & Connect | Mahmud Hasan Ratul',
  description: 'Contact Mahmud Hasan Ratul for full-stack software architecture, AI automation engineering, consulting, or research collaborations.',
  path: '/contact',
  keywords: ['Contact Mahmud Hasan Ratul', 'Hire Full-Stack Developer Bangladesh'],
});

export default async function ContactPage() {
  const data = await getPortfolioData();

  return (
    <StandalonePageLayout initialData={data}>
      <StructuredData
        data={data}
        path="/contact"
        pageTitle={metadata.title}
        pageDescription={metadata.description}
      />
      <Contact personInfo={data.personInfo} headingAs="h1" />
    </StandalonePageLayout>
  );
}
