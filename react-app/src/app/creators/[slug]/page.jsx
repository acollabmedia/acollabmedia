import { notFound } from 'next/navigation';
import CreatorDetail from '@/views/CreatorDetail/CreatorDetail.jsx';
import { creators, getCreatorBySlug } from '@/data/creatorsData.js';
import { buildCreatorJsonLd, jsonLdString, pageMetadata } from '@/lib/seo.js';

export const dynamicParams = false;

export function generateStaticParams() {
  return creators.map((creator) => ({ slug: creator.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const creator = getCreatorBySlug(slug);
  if (!creator) notFound();

  return pageMetadata({
    title: creator.seoTitle || `${creator.name} | ${creator.niche} | A Collab Media`,
    description: creator.seoDescription || creator.bio,
    path: `/creators/${creator.slug}`,
    image: creator.cover || creator.gallery?.[0] || '/og-cover.png',
    imageAlt: creator.imageAlt || `${creator.name} - ${creator.niche} creator`,
  });
}

export default async function CreatorDetailPage({ params }) {
  const { slug } = await params;
  const creator = getCreatorBySlug(slug);
  if (!creator) notFound();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(buildCreatorJsonLd(creator)) }}
      />
      <CreatorDetail creator={creator} />
    </>
  );
}
