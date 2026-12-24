import ForBrandsPage from '@/views/ForBrands/ForBrandsPage.jsx';
import { buildForBrandsJsonLd, jsonLdString, pageMetadata } from '@/lib/seo.js';

export const metadata = pageMetadata({
  title: 'Influencer Marketing Agency in India | A Collab Media',
  description:
    'Influencer marketing agency in India for brands. Get matched creators, collab reels, paid ad boosting and one contact. Barter, paid or mixed budgets.',
  path: '/influencer-marketing-agency-india',
  imageAlt: 'A Collab Media - Influencer marketing agency in India',
});

export default function ForBrandsRoute() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(buildForBrandsJsonLd()) }}
      />
      <ForBrandsPage />
    </>
  );
}
