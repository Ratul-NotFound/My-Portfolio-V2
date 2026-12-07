import { getPortfolioData } from '@/lib/supabase';
import PortfolioApp from '@/components/PortfolioApp';

export default async function Home() {
  const data = await getPortfolioData();

  return <PortfolioApp initialData={data} />;
}
