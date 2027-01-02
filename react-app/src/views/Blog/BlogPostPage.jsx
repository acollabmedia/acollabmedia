'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Footer from '../../components/layout/Footer.jsx';
import MobileNavMenu from '../../components/layout/MobileNavMenu.jsx';
import { apiUrl } from '../../lib/blogApi.js';
import { trackBlogClick, trackBlogView } from '../../lib/blogAnalyticsClient.js';
import '../CreatorLanding/CreatorLanding.css';
import './Blog.css';

const acollalogo = '/logo.webp';

const mobileNavLinks = [
  { href: '/', label: 'Home' },
  { href: '/influencer-marketing-agency-india', label: 'For Brands' },
  { href: '/#creators', label: 'Creators' },
  { href: '/blog', label: 'Blog' },
  { href: '/#faqs', label: 'FAQs' },
];

function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
}

export default function BlogPostPage({
  post = null,
  related = [],
  article = { html: '', toc: [] },
  error = '',
  canonicalUrl = '',
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (post?.slug) trackBlogView(post.slug);
  }, [post?.slug]);

  const html = article.html || '';
  const toc = article.toc || [];
  const shareTitle = post?.title || '';
  const shareUrl = canonicalUrl;

  const copyLink = async () => {
    try {
      const url = typeof window !== 'undefined' ? window.location.href : shareUrl;
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  if (error || !post) {
    return (
      <div className="lp lp-blog">
        <div className="lp-bg" aria-hidden="true">
          <div className="lp-bg-mesh"></div>
          <div className="lp-bg-orb orb-a"></div>
          <div className="lp-bg-orb orb-b"></div>
          <div className="lp-bg-grid"></div>
        </div>
        <BlogNav />
        <main className="blog-main">
          <section className="blog-section">
            <div className="blog-empty">
              <i className="fas fa-file-circle-question" aria-hidden="true"></i>
              <h1>Article not found</h1>
              <p>{error || 'This article may have been moved or unpublished.'}</p>
              <Link href="/blog" className="lp-cta-primary">
                <i className="fas fa-arrow-left" aria-hidden="true"></i> Back to Blog
              </Link>
            </div>
          </section>
        </main>
        <Footer />
      </div>
    );
  }

  const cover = apiUrl(post.coverImage);
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(shareTitle);

  return (
    <div className="lp lp-blog">
      <div className="lp-bg" aria-hidden="true">
        <div className="lp-bg-mesh"></div>
        <div className="lp-bg-orb orb-a"></div>
        <div className="lp-bg-orb orb-b"></div>
        <div className="lp-bg-orb orb-c"></div>
        <div className="lp-bg-grid"></div>
      </div>

      <BlogNav />

      <main className="blog-main">
        <article className="blog-article">
          <nav className="blog-breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <i className="fas fa-chevron-right" aria-hidden="true"></i>
            <Link href="/blog">Blog</Link>
            <i className="fas fa-chevron-right" aria-hidden="true"></i>
            <span>{post.title}</span>
          </nav>

          <header className="blog-article-header">
            <div className="blog-badges">
              {post.category && <span className="blog-tag blog-tag--featured">{post.category}</span>}
              {post.featured && <span className="blog-tag">Featured</span>}
            </div>
            <h1>{post.title}</h1>
            {post.excerpt && <p className="blog-article-excerpt">{post.excerpt}</p>}
            <div className="blog-meta blog-meta--article">
              <span><i className="fas fa-user" aria-hidden="true"></i>{post.author || 'A Collab Media'}</span>
              {post.publishedAt && (
                <span><i className="fas fa-calendar" aria-hidden="true"></i>{formatDate(post.publishedAt)}</span>
              )}
              <span><i className="fas fa-clock" aria-hidden="true"></i>{post.readingTime || 1} min read</span>
              {post.wordCount > 0 && (
                <span><i className="fas fa-align-left" aria-hidden="true"></i>{post.wordCount} words</span>
              )}
            </div>
          </header>

          {cover && (
            <figure className="blog-article-cover">
              <Image
                src={cover}
                alt={post.coverImageAlt || post.title}
                fill
                preload
                loading="eager"
                fetchPriority="high"
                decoding="async"
                sizes="(max-width: 900px) 100vw, 1100px"
              />
            </figure>
          )}

          <div className="blog-article-layout">
            <div className="blog-prose-wrap">
              <div
                className="blog-prose"
                dangerouslySetInnerHTML={{ __html: html }}
              />

              {(post.tags || []).length > 0 && (
                <div className="blog-tags">
                  <span>Tags:</span>
                  {post.tags.map((tag) => (
                    <Link key={tag} href={`/blog?tag=${encodeURIComponent(tag)}`} className="blog-tag">
                      {tag}
                    </Link>
                  ))}
                </div>
              )}

              <div className="blog-article-cta">
                <div>
                  <h3>Need creators for your next campaign?</h3>
                  <p>A Collab Media matches Indian brands with real creators for collab reels boosted with ads.</p>
                </div>
                <Link href="/influencer-marketing-agency-india" className="lp-cta-primary">
                  For Brands <i className="fas fa-arrow-right" aria-hidden="true"></i>
                </Link>
              </div>
            </div>

            <aside className="blog-sidebar">
              {toc.length > 1 && (
                <div className="blog-side-card">
                  <h3>In this article</h3>
                  <nav className="blog-toc" aria-label="Table of contents">
                    {toc.map((item) => (
                      <a key={item.id} href={`#${item.id}`} className={`blog-toc-link blog-toc-link--${item.level}`}>
                        {item.text}
                      </a>
                    ))}
                  </nav>
                </div>
              )}

              <div className="blog-side-card">
                <h3>Share this article</h3>
                <div className="blog-share">
                  <button type="button" className="blog-share-btn" onClick={copyLink}>
                    <i className={`fas ${copied ? 'fa-check' : 'fa-link'}`} aria-hidden="true"></i>
                    {copied ? 'Link copied!' : 'Copy link'}
                  </button>
                  <a
                    className="blog-share-btn"
                    href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <i className="fab fa-whatsapp" aria-hidden="true"></i> WhatsApp
                  </a>
                  <a
                    className="blog-share-btn"
                    href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <i className="fab fa-x-twitter" aria-hidden="true"></i> X
                  </a>
                  <a
                    className="blog-share-btn"
                    href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <i className="fab fa-linkedin-in" aria-hidden="true"></i> LinkedIn
                  </a>
                </div>
              </div>

              <div className="blog-side-card blog-side-card--dark">
                <h3>Work with A Collab Media</h3>
                <p>Real creators, collab reels and paid partnership ads for Indian brands.</p>
                <a
                  href="https://wa.me/919999200004"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="blog-side-cta"
                >
                  <i className="fab fa-whatsapp" aria-hidden="true"></i> WhatsApp Us
                </a>
              </div>
            </aside>
          </div>
        </article>

        {related.length > 0 && (
          <section className="blog-section blog-related">
            <div className="blog-section-head">
              <div className="lp-pill">Keep reading</div>
              <h2>Related <em>articles</em></h2>
            </div>
            <div
              className={`blog-card-grid${related.length === 1 ? ' blog-card-grid--single' : ''}${related.length === 2 ? ' blog-card-grid--two' : ''}`}
            >
              {related.map((item, index) => (
                <article className="blog-card" key={item._id}>
                  <Link
                    href={`/blog/${item.slug}`}
                    className="blog-card-media"
                    aria-label={`Read ${item.title}`}
                    onClick={() => trackBlogClick(item.slug)}
                  >
                    {item.coverImage ? (
                      <Image
                        src={apiUrl(item.coverImage)}
                        alt={item.coverImageAlt || item.title}
                        fill
                        loading="lazy"
                        fetchPriority="low"
                        decoding="async"
                        sizes="(max-width: 700px) 100vw, (max-width: 1200px) 50vw, 380px"
                      />
                    ) : (
                      <span className="blog-cover-fallback"><i className="fas fa-feather-pointed" aria-hidden="true"></i></span>
                    )}
                  </Link>
                  <div className="blog-card-body">
                    <div className="blog-card-top">
                      <span className="blog-card-index">{String(index + 1).padStart(2, '0')}</span>
                      {item.category && <span className="blog-tag">{item.category}</span>}
                    </div>
                    <h3>
                      <Link href={`/blog/${item.slug}`} onClick={() => trackBlogClick(item.slug)}>{item.title}</Link>
                    </h3>
                    {item.excerpt && <p>{item.excerpt}</p>}
                    <div className="blog-meta">
                      <span><i className="fas fa-calendar" aria-hidden="true"></i>{formatDate(item.publishedAt)}</span>
                      <span><i className="fas fa-clock" aria-hidden="true"></i>{item.readingTime || 1} min read</span>
                    </div>
                    <Link
                      href={`/blog/${item.slug}`}
                      className="blog-card-more"
                      onClick={() => trackBlogClick(item.slug)}
                    >
                      Read article <i className="fas fa-arrow-right" aria-hidden="true"></i>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}

function BlogNav() {
  return (
    <nav className="lp-nav">
      <div className="lp-nav-inner">
        <Link href="/" className="lp-logo" aria-label="A Collab Media home">
          <Image
            src={acollalogo}
            alt="A Collab Media logo"
            width={120}
            height={59}
            loading="eager"
            fetchPriority="low"
            decoding="async"
            style={{ width: '120px', height: 'auto' }}
          />
        </Link>
        <div className="lp-nav-links" aria-label="Site sections">
          <Link href="/">Home</Link>
          <Link href="/influencer-marketing-agency-india">For Brands</Link>
          <Link href="/#creators">Creators</Link>
          <Link href="/blog">Blog</Link>
          <Link href="/#faqs">FAQs</Link>
        </div>
        <MobileNavMenu links={mobileNavLinks} />
      </div>
    </nav>
  );
}
