import { buildPortfolioJsonLd, serializeJsonLd } from '@/lib/seo';

export default function StructuredData(props) {
  const jsonLd = buildPortfolioJsonLd(props);

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
    />
  );
}
