import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Footer from '../../components/layout/Footer.jsx';
import acollalogo from '../../assets/acollalogo.png';
import { fetchPublishedPosts, apiUrl } from '../../lib/blogApi.js';
import {
  restoreHead,
  setCanonical,
  setJsonLd,
  setMetaByName,
  setMetaByProperty,
  setRobots,
  snapshotHead,
} from '../../lib/seo.js';
import '../CreatorLanding/CreatorLanding.css';
import './Blog.css';

function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
}

export default function BlogListPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || searchParams.get('tag') || '';
  const [category, setCategory] = useState('All');

  const updateQuery = (value) => {
    const next = new URLSearchParams(searchParams);
    next.delete('tag');
    if (value) next.set('q', value);
    else next.delete('q');
    setSearchParams(next, { replace: true });
  };

  useEffect(() => {
    const snapshot = snapshotHead();
    const base = window.location.origin;
    const title = 'Blog | Influencer Marketing & Creator Tips | A Collab Media';
    const description =
      'Practical influencer marketing guides for Indian brands and creators: collab reels, paid partnership ads, pricing, pitching and Instagram growth tips.';

    document.title = title;
    setMetaByName('description', description);
    setCanonical(`${base}/blog`);
    setRobots('index, follow, max-image-preview:large');
    setMetaByProperty('og:type', 'website');
    setMetaByProperty('og:title', title);
    setMetaByProperty('og:description', description);
    setMetaByProperty('og:url', `${base}/blog`);
    setMetaByProperty('og:image', `${base}/og-cover.png`);
    setMetaByName('twitter:title', title);
    setMetaByName('twitter:description', description);
    setMetaByName('twitter:image', `${base}/og-cover.png`);
    setJsonLd('blog-list-schema', {
      '@context': 'https://schema.org',
      '@type': 'Blog',
      '@id': `${base}/blog#blog`,
      name: 'A Collab Media Blog',
      url: `${base}/blog`,
      description,
      publisher: { '@type': 'Organization', name: 'A Collab Media', url: base },
      inLanguage: 'en-IN',
    });

    return () => {
      restoreHead(snapshot);
      setJsonLd('blog-list-schema', null);
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchPublishedPosts(controller.signal)
      .then((data) => setPosts(data))
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message || 'Could not load posts.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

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

  return (
    <div className="lp">
      <div className="lp-bg" aria-hidden="true">
        <div className="lp-bg-mesh"></div>
        <div className="lp-bg-orb orb-a"></div>
        <div className="lp-bg-orb orb-b"></div>
        <div className="lp-bg-orb orb-c"></div>
        <div className="lp-bg-grid"></div>
      </div>

      <nav className="lp-nav">
        <div className="lp-nav-inner">
          <Link to="/" className="lp-logo" aria-label="A Collab Media home">
            <img src={acollalogo} alt="A Collab Media logo" style={{ width: '120px' }} />
          </Link>
          <div className="lp-nav-links" aria-label="Site sections">
            <Link to="/">Home</Link>
            <Link to="/influencer-marketing-agency-india/">For Brands</Link>
            <Link to="/#creators">Creators</Link>
            <Link to="/blog">Blog</Link>
            <Link to="/#faqs">FAQs</Link>
          </div>
        </div>
      </nav>

      <main className="blog-main">
        <section className="blog-hero">
          <div className="lp-pill">
            <span className="lp-pill-dot"></span>
            A Collab Media Blog
          </div>
          <h1>Influencer marketing insights for <em>brands &amp; creators.</em></h1>
          <p>
            Practical guides on collab reels, paid partnership ads, creator pricing, pitching and growing on Instagram in India.
          </p>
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
                <Link to="/influencer-marketing-agency-india/" className="lp-cta-primary">
                  Explore For Brands
                </Link>
              </div>
            ) : (
              <>
                {featured && (
                  <article className="blog-featured">
                    <Link to={`/blog/${featured.slug}`} className="blog-featured-media" aria-label={`Read ${featured.title}`}>
                      {featured.coverImage ? (
                        <img
                          src={apiUrl(featured.coverImage)}
                          alt={featured.coverImageAlt || featured.title}
                          loading="eager"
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
                        <Link to={`/blog/${featured.slug}`}>{featured.title}</Link>
                      </h2>
                      {featured.excerpt && <p>{featured.excerpt}</p>}
                      <div className="blog-meta">
                        <span><i className="fas fa-user" aria-hidden="true"></i>{featured.author || 'A Collab Media'}</span>
                        <span><i className="fas fa-calendar" aria-hidden="true"></i>{formatDate(featured.publishedAt)}</span>
                        <span><i className="fas fa-clock" aria-hidden="true"></i>{featured.readingTime || 1} min read</span>
                      </div>
                      <Link to={`/blog/${featured.slug}`} className="lp-cta-primary">
                        Read article <i className="fas fa-arrow-right" aria-hidden="true"></i>
                      </Link>
                    </div>
                  </article>
                )}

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
                  <div className="blog-card-grid">
                    {filtered.map((post) => (
                      <article className="blog-card" key={post._id}>
                        <Link to={`/blog/${post.slug}`} className="blog-card-media" aria-label={`Read ${post.title}`}>
                          {post.coverImage ? (
                            <img
                              src={apiUrl(post.coverImage)}
                              alt={post.coverImageAlt || post.title}
                              loading="lazy"
                            />
                          ) : (
                            <span className="blog-cover-fallback"><i className="fas fa-feather-pointed" aria-hidden="true"></i></span>
                          )}
                        </Link>
                        <div className="blog-card-body">
                          {post.category && <span className="blog-tag">{post.category}</span>}
                          <h3>
                            <Link to={`/blog/${post.slug}`}>{post.title}</Link>
                          </h3>
                          {post.excerpt && <p>{post.excerpt}</p>}
                          <div className="blog-meta">
                            <span><i className="fas fa-calendar" aria-hidden="true"></i>{formatDate(post.publishedAt)}</span>
                            <span><i className="fas fa-clock" aria-hidden="true"></i>{post.readingTime || 1} min read</span>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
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
            <Link to="/influencer-marketing-agency-india/" className="lp-cta-primary">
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
