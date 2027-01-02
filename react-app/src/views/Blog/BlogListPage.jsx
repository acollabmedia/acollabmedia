'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Footer from '../../components/layout/Footer.jsx';
import MobileNavMenu from '../../components/layout/MobileNavMenu.jsx';
import { fetchPublishedPosts, apiUrl } from '../../lib/blogApi.js';
import { trackBlogClick } from '../../lib/blogAnalyticsClient.js';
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

const journalTopics = [
  {
    title: 'Collab reels & pricing',
    text: 'What brands pay creators and how to scope a partnership.',
  },
  {
    title: 'Creator growth',
    text: 'Practical moves for engagement, content and brand fit.',
  },
  {
    title: 'Paid partnership ads',
    text: 'How to boost winning collab reels without wasting budget.',
  },
];

function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
}

export default function BlogListPage({ initialPosts = [], initialError = '', initialQuery = '' }) {
  const [posts, setPosts] = useState(initialPosts);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(initialError);
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState('All');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('q') || params.get('tag') || '';
    if (!raw) return undefined;
    const timer = window.setTimeout(() => setQuery(raw), 0);
    return () => window.clearTimeout(timer);
  }, []);

  const updateQuery = (value) => {
    setQuery(value);
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.delete('tag');
    if (value) url.searchParams.set('q', value);
    else url.searchParams.delete('q');
    window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
  };

  const categories = useMemo(() => {
    const set = new Set();
    posts.forEach((post) => {
      if (post.category) set.add(post.category);
    });
    return ['All', ...Array.from(set)];
  }, [posts]);

  const featured = useMemo(() => {
    if (!posts.length) return null;
    if (category !== 'All' || query.trim()) return null;
    return posts.find((post) => post.featured) || posts[0];
  }, [posts, category, query]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      if (featured && post._id === featured._id) return false;
      if (category !== 'All' && post.category !== category) return false;
      if (!q) return true;
      const haystack = [post.title, post.excerpt, post.category, ...(post.tags || [])]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [posts, featured, category, query]);

  const retry = () => {
    setLoading(true);
    setError('');
    fetchPublishedPosts()
      .then((data) => setPosts(data))
      .catch((err) => setError(err.message || 'Could not load posts.'))
      .finally(() => setLoading(false));
  };

  const handlePostClick = (slug) => () => trackBlogClick(slug);

  return (
    <div className="lp lp-blog">
      <div className="lp-bg" aria-hidden="true">
        <div className="lp-bg-mesh"></div>
        <div className="lp-bg-orb orb-a"></div>
        <div className="lp-bg-orb orb-b"></div>
        <div className="lp-bg-orb orb-c"></div>
        <div className="lp-bg-grid"></div>
      </div>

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

      <main className="blog-main">
        <section className="blog-hero">
          <div className="blog-hero-copy">
            <div className="lp-pill">
              <span className="lp-pill-dot"></span>
              A Collab Media Blog
            </div>
            <h1>Influencer marketing insights for <em>brands &amp; creators.</em></h1>
            <p>
              Practical guides on collab reels, paid partnership ads, creator pricing, pitching and growing on Instagram in India.
            </p>
            <div className="blog-hero-meta">
              <span>
                <i className="fas fa-book-open" aria-hidden="true"></i>
                {posts.length > 0 ? `${posts.length} ${posts.length === 1 ? 'guide' : 'guides'}` : 'Practical guides'}
              </span>
              <span>
                <i className="fas fa-bolt" aria-hidden="true"></i>
                Collab reels · Ads · Pricing
              </span>
              <span>
                <i className="fas fa-arrow-down" aria-hidden="true"></i>
                Scroll to explore
              </span>
            </div>
          </div>
          <aside className="blog-hero-aside" aria-label="What we cover">
            <span className="blog-hero-aside-label">In the journal</span>
            <h2>What you’ll find inside.</h2>
            <ol className="blog-topic-list">
              {journalTopics.map((topic, index) => (
                <li className="blog-topic" key={topic.title}>
                  <span className="blog-topic-num">{String(index + 1).padStart(2, '0')}</span>
                  <div className="blog-topic-copy">
                    <strong>{topic.title}</strong>
                    <span>{topic.text}</span>
                  </div>
                </li>
              ))}
            </ol>
          </aside>
        </section>

        {loading && (
          <section className="blog-section" aria-label="Loading posts">
            <div className="blog-skeleton blog-skeleton--featured"></div>
            <div className="blog-card-grid">
              {[1, 2, 3].map((n) => (
                <div className="blog-skeleton blog-skeleton--card" key={n}></div>
              ))}
            </div>
          </section>
        )}

        {!loading && error && (
          <section className="blog-section">
            <div className="blog-empty">
              <i className="fas fa-triangle-exclamation" aria-hidden="true"></i>
              <h2>We couldn’t load the blog</h2>
              <p>{error}</p>
              <button type="button" className="lp-cta-primary" onClick={retry}>
                Try again
              </button>
            </div>
          </section>
        )}

        {!loading && !error && (
          <section className="blog-section">
            {posts.length === 0 ? (
              <div className="blog-empty">
                <i className="fas fa-pen-nib" aria-hidden="true"></i>
                <h2>Fresh articles are on the way</h2>
                <p>We’re writing practical guides for brands and creators. Check back soon.</p>
                <Link href="/influencer-marketing-agency-india" className="lp-cta-primary">
                  Explore For Brands
                </Link>
              </div>
            ) : (
              <>
                {featured && (
                  <article className="blog-featured">
                    <Link
                      href={`/blog/${featured.slug}`}
                      className="blog-featured-media"
                      aria-label={`Read ${featured.title}`}
                      onClick={handlePostClick(featured.slug)}
                    >
                      {featured.coverImage ? (
                        <Image
                          src={apiUrl(featured.coverImage)}
                          alt={featured.coverImageAlt || featured.title}
                          fill
                          preload
                          loading="eager"
                          fetchPriority="high"
                          decoding="async"
                          sizes="(max-width: 900px) 100vw, 55vw"
                        />
                      ) : (
                        <span className="blog-cover-fallback"><i className="fas fa-feather-pointed" aria-hidden="true"></i></span>
                      )}
                    </Link>
                    <div className="blog-featured-body">
                      <div className="blog-badges">
                        <span className="blog-tag blog-tag--featured">Featured</span>
                        {featured.category && <span className="blog-tag">{featured.category}</span>}
                      </div>
                      <h2>
                        <Link href={`/blog/${featured.slug}`} onClick={handlePostClick(featured.slug)}>{featured.title}</Link>
                      </h2>
                      {featured.excerpt && <p>{featured.excerpt}</p>}
                      <div className="blog-meta">
                        <span><i className="fas fa-user" aria-hidden="true"></i>{featured.author || 'A Collab Media'}</span>
                        <span><i className="fas fa-calendar" aria-hidden="true"></i>{formatDate(featured.publishedAt)}</span>
                        <span><i className="fas fa-clock" aria-hidden="true"></i>{featured.readingTime || 1} min read</span>
                      </div>
                      <Link
                        href={`/blog/${featured.slug}`}
                        className="lp-cta-primary"
                        onClick={handlePostClick(featured.slug)}
                      >
                        Read article <i className="fas fa-arrow-right" aria-hidden="true"></i>
                      </Link>
                    </div>
                  </article>
                )}

                {(posts.length > 1 || category !== 'All' || query.trim()) && (
                  <>
                    <div className="blog-index-head">
                      <div>
                        <div className="lp-pill">The journal</div>
                        <h2>
                          {category !== 'All' || query.trim() ? (
                            <>Browse <em>articles</em></>
                          ) : (
                            <>Latest <em>articles</em></>
                          )}
                        </h2>
                      </div>
                      <span className="blog-result-count">
                        {filtered.length} {filtered.length === 1 ? 'article' : 'articles'}
                      </span>
                    </div>

                    <div className="blog-controls">
                      <label className="blog-search">
                        <i className="fas fa-magnifying-glass" aria-hidden="true"></i>
                        <span className="sr-only">Search articles</span>
                        <input
                          type="search"
                          value={query}
                          onChange={(event) => updateQuery(event.target.value)}
                          placeholder="Search articles, tags or topics…"
                        />
                      </label>
                      <div className="blog-chips" aria-label="Filter by category">
                        {categories.map((item) => (
                          <button
                            key={item}
                            type="button"
                            className={`blog-chip${category === item ? ' is-active' : ''}`}
                            onClick={() => setCategory(item)}
                          >
                            {item}
                          </button>
                        ))}
                      </div>
                    </div>

                    {filtered.length === 0 ? (
                      <div className="blog-empty blog-empty--compact">
                        <h2>No articles match your search</h2>
                        <p>Try a different keyword or clear the filters.</p>
                        <button
                          type="button"
                          className="lp-cta-secondary"
                          onClick={() => {
                            updateQuery('');
                            setCategory('All');
                          }}
                        >
                          Clear filters
                        </button>
                      </div>
                    ) : (
                      <div
                        className={`blog-card-grid${filtered.length === 1 ? ' blog-card-grid--single' : ''}${filtered.length === 2 ? ' blog-card-grid--two' : ''}`}
                      >
                        {filtered.map((post, index) => (
                          <article className="blog-card" key={post._id}>
                            <Link
                              href={`/blog/${post.slug}`}
                              className="blog-card-media"
                              aria-label={`Read ${post.title}`}
                              onClick={handlePostClick(post.slug)}
                            >
                              {post.coverImage ? (
                                <Image
                                  src={apiUrl(post.coverImage)}
                                  alt={post.coverImageAlt || post.title}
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
                                {post.category && <span className="blog-tag">{post.category}</span>}
                              </div>
                              <h3>
                                <Link href={`/blog/${post.slug}`} onClick={handlePostClick(post.slug)}>{post.title}</Link>
                              </h3>
                              {post.excerpt && <p>{post.excerpt}</p>}
                              <div className="blog-meta">
                                <span><i className="fas fa-calendar" aria-hidden="true"></i>{formatDate(post.publishedAt)}</span>
                                <span><i className="fas fa-clock" aria-hidden="true"></i>{post.readingTime || 1} min read</span>
                              </div>
                              <Link
                                href={`/blog/${post.slug}`}
                                className="blog-card-more"
                                onClick={handlePostClick(post.slug)}
                              >
                                Read article <i className="fas fa-arrow-right" aria-hidden="true"></i>
                              </Link>
                            </div>
                          </article>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </>
            )}
          </section>
        )}

        <section className="blog-cta-band">
          <div>
            <h2>Want your brand featured in collab reels?</h2>
            <p>We match Indian brands with real creators and boost the best reels with paid partnership ads.</p>
          </div>
          <div className="blog-cta-band-actions">
            <Link href="/influencer-marketing-agency-india" className="lp-cta-primary">
              For Brands <i className="fas fa-arrow-right" aria-hidden="true"></i>
            </Link>
            <a href="https://wa.me/919999200004" className="lp-cta-secondary" target="_blank" rel="noopener noreferrer">
              <i className="fab fa-whatsapp" aria-hidden="true"></i> WhatsApp Us
            </a>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
