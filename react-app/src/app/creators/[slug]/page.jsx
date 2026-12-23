import CreatorDetail from '@/views/CreatorDetail/CreatorDetail.jsx';
import { creators, getCreatorBySlug } from '@/data/creatorsData.js';
import { pageMetadata } from '@/lib/seo.js';

export function generateStaticParams() {
  return creators.map((creator) => ({ slug: creator.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const creator = getCreatorBySlug(slug);

  if (!creator) {
    return pageMetadata({
      title: 'Creator not found | A Collab Media',
      description: 'This creator profile does not exist. Explore all creators on the A Collab Media homepage.',
      path: `/creators/${slug}`,
      robots: 'noindex, follow',
    });
  }

  return pageMetadata({
    title: `${creator.name} | ${creator.niche} | A Collab Media`,
    description: creator.bio,
    path: `/creators/${creator.slug}`,
    image: creator.cover || creator.gallery?.[0] || '/og-cover.png',
    imageAlt: creator.imageAlt || `${creator.name} - ${creator.niche} creator`,
  });
}

export default async function CreatorDetailPage({ params }) {
  const { slug } = await params;
  const creator = getCreatorBySlug(slug);
  return <CreatorDetail creator={creator || null} />;
}
