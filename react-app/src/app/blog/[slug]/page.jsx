import BlogPostPage from '@/views/Blog/BlogPostPage.jsx';
import {
  getPublishedPostBySlug,
  getRelatedPosts,
} from '@/lib/blogStore.js';
import { buildArticle } from '@/lib/markdown.js';
import { buildPostJsonLd, jsonLdString, postMetadata, SITE_URL } from '@/lib/seo.js';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  try {
    const post = await getPublishedPostBySlug(slug);
    return postMetadata(post);
  } catch (error) {
    console.error('Blog post metadata failed:', error?.message || error);
    return postMetadata(null);
  }
}

export default async function BlogPostRoute({ params }) {
  const { slug } = await params;
  let post = null;
  let related = [];
  let article = { html: '', toc: [] };
  let error = '';

  try {
    post = await getPublishedPostBySlug(slug);
    if (!post) {
      error = 'Post not found.';
    } else {
      const [relatedPosts] = await Promise.all([
        getRelatedPosts(post, 3).catch((relatedError) => {
          console.error('Related posts lookup failed:', relatedError?.message || relatedError);
          return [];
        }),
      ]);
      related = relatedPosts;
      article = buildArticle(post.content || '');
    }
  } catch (err) {
    console.error('Blog post request failed:', err?.message || err);
    error =
      process.env.NODE_ENV === 'production'
        ? 'Something went wrong.'
        : err?.message || 'Could not load this article.';
  }

  return (
    <>
      {post && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdString(buildPostJsonLd(post)) }}
        />
      )}
      <BlogPostPage
        post={post}
        related={related}
        article={article}
        error={error}
        canonicalUrl={post ? post.seo?.canonicalUrl || `${SITE_URL}/blog/${post.slug}` : ''}
      />
    </>
  );
}
