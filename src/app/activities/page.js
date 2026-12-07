import { getPortfolioData } from '@/lib/supabase';
import StandalonePageLayout from '@/components/StandalonePageLayout';
import Activities from '@/components/Activities';
import StructuredData from '@/components/StructuredData';
import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Extracurricular & Leadership | Mahmud Hasan Ratul',
  description: 'Community leadership, ICPC & BDOI volunteering, DIU Computer Programming Club (DIUCPC) executive duties, and hackathon initiatives by Mahmud Hasan Ratul.',
  path: '/activities',
  keywords: ['Mahmud Hasan Ratul Leadership', 'ICPC Dhaka Volunteer', 'DIUCPC Events'],
});

export default async function ActivitiesPage() {
  const data = await getPortfolioData();

  return (
    <StandalonePageLayout initialData={data}>
      <StructuredData
        data={data}
        path="/activities"
        pageTitle={metadata.title}
        pageDescription={metadata.description}
      />
      <Activities activities={data.activities} headingAs="h1" />
    </StandalonePageLayout>
  );
}
