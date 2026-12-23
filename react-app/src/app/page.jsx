import CreatorLanding from '@/views/CreatorLanding/CreatorLanding.jsx';
import {
  SITE_DESCRIPTION,
  SITE_TITLE,
  buildFaqJsonLd,
  buildSiteJsonLd,
  jsonLdString,
  pageMetadata,
} from '@/lib/seo.js';

export const metadata = pageMetadata({
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  path: '/',
  imageAlt: 'A Collab Media - Influencer marketing agency in India',
});

const faq = buildFaqJsonLd();
const site = buildSiteJsonLd();
const homeJsonLd = jsonLdString({
  '@context': 'https://schema.org',
  '@graph': [
    ...site['@graph'],
    {
      '@type': 'FAQPage',
      mainEntity: faq.mainEntity,
    },
  ],
});

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: homeJsonLd }}
      />
      <CreatorLanding />
    </>
  );
}
