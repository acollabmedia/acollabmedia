import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import Footer from '../../components/layout/Footer.jsx';
import acollalogo from '../../assets/acollalogo.png';
import { apiUrl, fetchPublishedPost, fetchPublishedPosts } from '../../lib/blogApi.js';
import { applyPostSeo, restoreHead, setJsonLd, snapshotHead } from '../../lib/seo.js';
import '../CreatorLanding/CreatorLanding.css';
import './Blog.css';

function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
}

function slugifyHeading(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function renderMarkdown(markdown) {
  const raw = marked.parse(String(markdown || ''), { gfm: true, breaks: false });
  const html = typeof raw === 'string' ? raw : '';
  return DOMPurify.sanitize(html, {
    ADD_ATTR: ['target', 'rel'],
  });
}

function buildArticle(markdown) {
  const cleanHtml = renderMarkdown(markdown);
  if (typeof DOMParser === 'undefined') return { html: cleanHtml, toc: [] };
  const doc = new DOMParser().parseFromString(cleanHtml, 'text/html');
  const headings = doc.querySelectorAll('h2, h3');
  const items = [];
  const used = new Set();
  headings.forEach((heading, index) => {
    let id = slugifyHeading(heading.textContent) || `section-${index + 1}`;
    if (used.has(id)) id = `${id}-${index + 1}`;
    used.add(id);
    heading.id = id;
    items.push({ id, text: heading.textContent, level: heading.tagName.toLowerCase() });
  });
  return { html: doc.body.innerHTML, toc: items };
}

export default function BlogPostPage() {
  const { slug } = useParams();
  return <BlogPostView key={slug} slug={slug} />;
}

function BlogPostView({ slug }) {
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [related, setRelated] = useState([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const snapshot = snapshotHead();

    fetchPublishedPost(slug, controller.signal)
      .then((data) => {
        if (!data) {
          setError('Post not found.');
          return;
        }
        setPost(data);
        applyPostSeo(data);
        fetchPublishedPosts(controller.signal)
          .then((all) => {
            const others = all.filter((item) => item.slug !== data.slug);
            const sameCategory = others.filter((item) => data.category && item.category === data.category);
            const sameTags = others.filter(
              (item) =>
                !sameCategory.includes(item) &&
                (item.tags || []).some((tag) => (data.tags || []).includes(tag))
            );
            const rest = others.filter((item) => !sameCategory.includes(item) && !sameTags.includes(item));
            setRelated([...sameCategory, ...sameTags, ...rest].slice(0, 3));
          })
          .catch(() => {});
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message || 'Could not load this article.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => {
      controller.abort();
      restoreHead(snapshot);
      setJsonLd('blog-post-schema', null);
    };
  }, [slug]);

  const article = useMemo(() => buildArticle(post?.content || ''), [post?.content]);
  const html = article.html;
  const toc = article.toc;

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const shareTitle = post?.title || '';

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  if (loading) {
    return (
      <div className="lp">
        <div className="lp-bg" aria-hidden="true">
          <div className="lp-bg-mesh"></div>
          <div className="lp-bg-orb orb-a"></div>
          <div className="lp-bg-orb orb-b"></div>
          <div className="lp-bg-grid"></div>
        </div>
        <BlogNav />
        <main className="blog-main">
          <div className="blog-section">
            <div className="blog-skeleton blog-skeleton--article"></div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="lp">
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
              <Link to="/blog" className="lp-cta-primary">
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
    <div className="lp">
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
            <Link to="/">Home</Link>
            <i className="fas fa-chevron-right" aria-hidden="true"></i>
            <Link to="/blog">Blog</Link>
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
              <img src={cover} alt={post.coverImageAlt || post.title} />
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
                    <Link key={tag} to={`/blog?tag=${encodeURIComponent(tag)}`} className="blog-tag">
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
                <Link to="/influencer-marketing-agency-india/" className="lp-cta-primary">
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
            <div className="blog-card-grid">
              {related.map((item) => (
                <article className="blog-card" key={item._id}>
                  <Link to={`/blog/${item.slug}`} className="blog-card-media" aria-label={`Read ${item.title}`}>
                    {item.coverImage ? (
                      <img src={apiUrl(item.coverImage)} alt={item.coverImageAlt || item.title} loading="lazy" />
                    ) : (
                      <span className="blog-cover-fallback"><i className="fas fa-feather-pointed" aria-hidden="true"></i></span>
                    )}
                  </Link>
                  <div className="blog-card-body">
                    {item.category && <span className="blog-tag">{item.category}</span>}
                    <h3><Link to={`/blog/${item.slug}`}>{item.title}</Link></h3>
                    {item.excerpt && <p>{item.excerpt}</p>}
                    <div className="blog-meta">
                      <span><i className="fas fa-calendar" aria-hidden="true"></i>{formatDate(item.publishedAt)}</span>
                      <span><i className="fas fa-clock" aria-hidden="true"></i>{item.readingTime || 1} min read</span>
                    </div>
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
  );
}
