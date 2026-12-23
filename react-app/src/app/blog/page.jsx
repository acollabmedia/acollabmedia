import BlogListPage from '@/views/Blog/BlogListPage.jsx';
import { getPublishedPosts } from '@/lib/blogStore.js';
import { buildBlogListJsonLd, jsonLdString, pageMetadata } from '@/lib/seo.js';

export const revalidate = 3600;

export const metadata = pageMetadata({
  title: 'Blog | Influencer Marketing & Creator Tips | A Collab Media',
  description:
    'Practical influencer marketing guides for Indian brands and creators: collab reels, paid partnership ads, pricing, pitching and Instagram growth tips.',
  path: '/blog',
  imageAlt: 'A Collab Media Blog - Influencer marketing insights for brands and creators',
});

const blogJsonLd = jsonLdString(buildBlogListJsonLd());

export default async function BlogPage() {
  let posts = [];
  let error = '';

  try {
    posts = await getPublishedPosts();
  } catch (err) {
    console.error('Blog list request failed:', err?.message || err);
    error =
      process.env.NODE_ENV === 'production'
        ? 'Something went wrong.'
        : err?.message || 'Could not load posts.';
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: blogJsonLd }}
      />
      <BlogListPage initialPosts={posts} initialError={error} />
    </>
  );
}
