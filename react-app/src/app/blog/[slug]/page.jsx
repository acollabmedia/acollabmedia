import { notFound } from 'next/navigation';
import BlogPostPage from '@/views/Blog/BlogPostPage.jsx';
import {
  getPublishedPostBySlug,
  getPublishedPosts,
  getRelatedPosts,
} from '@/lib/blogStore.js';
import { buildArticle, extractFaqItems } from '@/lib/markdown.js';
import { buildPostJsonLd, jsonLdString, postMetadata, SITE_URL } from '@/lib/seo.js';

export const revalidate = 3600;
export const dynamicParams = true;

export async function generateStaticParams() {
  try {
    const posts = await getPublishedPosts();
    return posts
      .filter((post) => !post.seo?.noIndex)
      .map((post) => ({ slug: post.slug }));
  } catch (error) {
    console.error('Blog static params lookup failed:', error?.message || error);
    return [];
  }
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getPublishedPostBySlug(slug);
  if (!post) notFound();
  return postMetadata(post);
}

export default async function BlogPostRoute({ params }) {
  const { slug } = await params;
  const post = await getPublishedPostBySlug(slug);
  if (!post) notFound();

  const related = await getRelatedPosts(post, 3).catch((relatedError) => {
    console.error('Related posts lookup failed:', relatedError?.message || relatedError);
    return [];
  });
  const article = buildArticle(post.content || '');
  const faqs = extractFaqItems(post.content || '');
  const canonicalUrl = post.seo?.canonicalUrl || `${SITE_URL}/blog/${post.slug}`;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(buildPostJsonLd(post, faqs)) }}
      />
      <BlogPostPage
        post={post}
        related={related}
        article={article}
        canonicalUrl={canonicalUrl}
      />
    </>
  );
}
