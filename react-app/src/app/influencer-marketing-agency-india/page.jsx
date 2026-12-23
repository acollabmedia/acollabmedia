import ForBrandsPage from '@/views/ForBrands/ForBrandsPage.jsx';
import { buildForBrandsJsonLd, jsonLdString, pageMetadata } from '@/lib/seo.js';

export const metadata = pageMetadata({
  title: 'For Brands | Influencer Marketing Agency in India | A Collab Media',
  description:
    'A Collab Media is an Instagram influencer marketing agency in India. We connect brands with real creators for collab reels and boost them with ads for more reach.',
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
