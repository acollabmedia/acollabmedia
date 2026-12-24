'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  apiUrl,
  createPost,
  deletePost,
  fetchAdminPosts,
  getStoredPassword,
  updatePost,
} from '../../lib/blogApi.js';
import { analyzePostSeo, formatDate } from '../../lib/blogSeo.js';
import { useAdminAuth } from './adminAuth.js';
import './Admin.css';

const acollalogo = '/logo.webp';

export default function BlogAdminPage() {
  const router = useRouter();
  const { logout } = useAdminAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [busyId, setBusyId] = useState('');

  const loadPosts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminPosts(getStoredPassword());
      setPosts(data);
    } catch (err) {
      if (err.status === 401) {
        logout();
        return;
      }
      setError(err.message || 'Could not load posts.');
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  const categories = useMemo(() => {
    const set = new Set();
    posts.forEach((post) => {
      if (post.category) set.add(post.category);
    });
    return Array.from(set).sort();
  }, [posts]);

  const stats = useMemo(() => {
    const published = posts.filter((post) => post.status === 'published').length;
    const drafts = posts.length - published;
    const seoIssues = posts.filter((post) => analyzePostSeo(post).score < 75).length;
    return { total: posts.length, published, drafts, seoIssues };
  }, [posts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      if (statusFilter !== 'all' && post.status !== statusFilter) return false;
      if (categoryFilter !== 'all' && post.category !== categoryFilter) return false;
      if (!q) return true;
      return [post.title, post.slug, post.category, ...(post.tags || [])]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [posts, query, statusFilter, categoryFilter]);

  const handleDelete = async (post) => {
    const confirmed = window.confirm(`Delete “${post.title}”? This cannot be undone.`);
    if (!confirmed) return;
    setBusyId(post._id);
    setActionError('');
    try {
      await deletePost(post._id, getStoredPassword());
      setPosts((current) => current.filter((item) => item._id !== post._id));
    } catch (err) {
      if (err.status === 401) {
        logout();
        return;
      }
      setActionError(err.message || 'Could not delete post.');
    } finally {
      setBusyId('');
    }
  };

  const handleToggleStatus = async (post) => {
    const nextStatus = post.status === 'published' ? 'draft' : 'published';
    setBusyId(post._id);
    setActionError('');
    try {
      const updated = await updatePost(
        post._id,
        { ...post, status: nextStatus },
        getStoredPassword()
      );
      setPosts((current) => current.map((item) => (item._id === post._id ? updated : item)));
    } catch (err) {
      if (err.status === 401) {
        logout();
        return;
      }
      setActionError(err.message || 'Could not update post status.');
    } finally {
      setBusyId('');
    }
  };

  const handleDuplicate = async (post) => {
    setBusyId(post._id);
    setActionError('');
    try {
      const copy = await createPost(
        {
          ...post,
          title: `${post.title} (Copy)`,
          slug: `${post.slug}-copy`,
          status: 'draft',
          featured: false,
          publishedAt: null,
        },
        getStoredPassword()
      );
      if (copy?._id) router.push(`/admin/blog/edit/${copy._id}`);
    } catch (err) {
      if (err.status === 401) {
        logout();
        return;
      }
      setActionError(err.message || 'Could not duplicate post.');
    } finally {
      setBusyId('');
    }
  };

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <div className="admin-topbar-inner">
          <Link href="/" className="admin-brand" aria-label="A Collab Media home">
            <img src={acollalogo} alt="A Collab Media logo" />
            <span>Blog Manager</span>
          </Link>
          <div className="admin-topbar-actions">
            <Link href="/admin/blog/analytics" className="admin-btn admin-btn--ghost">
              <i className="fas fa-chart-line" aria-hidden="true"></i> Analytics
            </Link>
            <Link href="/blog" className="admin-btn admin-btn--ghost" target="_blank" rel="noopener noreferrer">
              <i className="fas fa-arrow-up-right-from-square" aria-hidden="true"></i> View Blog
            </Link>
            <Link href="/admin/blog/new" className="admin-btn admin-btn--primary">
              <i className="fas fa-plus" aria-hidden="true"></i> New Post
            </Link>
            <button type="button" className="admin-btn admin-btn--ghost" onClick={logout}>
              <i className="fas fa-right-from-bracket" aria-hidden="true"></i> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="admin-main">
        <div className="admin-page-head">
          <div>
            <span className="admin-kicker">Dashboard</span>
            <h1>Blog posts</h1>
            <p>Create, publish and optimize articles with full SEO controls.</p>
          </div>
        </div>

        <section className="admin-stats" aria-label="Blog statistics">
          <div className="admin-stat">
            <span className="admin-stat-icon admin-stat-icon--blue"><i className="fas fa-newspaper" aria-hidden="true"></i></span>
            <div><strong>{stats.total}</strong><span>Total posts</span></div>
          </div>
          <div className="admin-stat">
            <span className="admin-stat-icon admin-stat-icon--green"><i className="fas fa-circle-check" aria-hidden="true"></i></span>
            <div><strong>{stats.published}</strong><span>Published</span></div>
          </div>
          <div className="admin-stat">
            <span className="admin-stat-icon admin-stat-icon--amber"><i className="fas fa-pen" aria-hidden="true"></i></span>
            <div><strong>{stats.drafts}</strong><span>Drafts</span></div>
          </div>
          <div className="admin-stat">
            <span className="admin-stat-icon admin-stat-icon--violet"><i className="fas fa-magnifying-glass-chart" aria-hidden="true"></i></span>
            <div><strong>{stats.seoIssues}</strong><span>Posts needing SEO attention</span></div>
          </div>
        </section>

        <section className="admin-panel">
          <div className="admin-toolbar">
            <label className="admin-search">
              <i className="fas fa-magnifying-glass" aria-hidden="true"></i>
              <span className="sr-only">Search posts</span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by title, slug, category or tag…"
              />
            </label>
            <div className="admin-toolbar-filters">
              <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by status">
                <option value="all">All statuses</option>
                <option value="published">Published</option>
                <option value="draft">Drafts</option>
              </select>
              <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} aria-label="Filter by category">
                <option value="all">All categories</option>
                {categories.map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
          </div>

          {actionError && (
            <div className="admin-alert admin-alert--error" role="alert">
              <i className="fas fa-circle-exclamation" aria-hidden="true"></i> {actionError}
            </div>
          )}

          {loading ? (
            <div className="admin-loading">
              <i className="fas fa-circle-notch fa-spin" aria-hidden="true"></i> Loading posts…
            </div>
          ) : error ? (
            <div className="admin-empty">
              <i className="fas fa-triangle-exclamation" aria-hidden="true"></i>
              <h2>Could not load posts</h2>
              <p>{error}</p>
              <button type="button" className="admin-btn admin-btn--primary" onClick={loadPosts}>Try again</button>
            </div>
          ) : posts.length === 0 ? (
            <div className="admin-empty">
              <i className="fas fa-feather-pointed" aria-hidden="true"></i>
              <h2>No blog posts yet</h2>
              <p>Create your first article with SEO title, meta description, cover image and more.</p>
              <Link href="/admin/blog/new" className="admin-btn admin-btn--primary">
                <i className="fas fa-plus" aria-hidden="true"></i> Create first post
              </Link>
            </div>
          ) : filtered.length === 0 ? (
            <div className="admin-empty admin-empty--compact">
              <i className="fas fa-filter-circle-xmark" aria-hidden="true"></i>
              <h2>No posts match your filters</h2>
              <button
                type="button"
                className="admin-btn admin-btn--ghost"
                onClick={() => {
                  setQuery('');
                  setStatusFilter('all');
                  setCategoryFilter('all');
                }}
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Post</th>
                    <th>Status</th>
                    <th>Category</th>
                    <th>SEO</th>
                    <th>Updated</th>
                    <th><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((post) => {
                    const seo = analyzePostSeo(post);
                    const busy = busyId === post._id;
                    return (
                      <tr key={post._id}>
                        <td>
                          <div className="admin-post-cell">
                            <div className="admin-post-thumb">
                              {post.coverImage ? (
                                <img src={apiUrl(post.coverImage)} alt="" />
                              ) : (
                                <i className="fas fa-image" aria-hidden="true"></i>
                              )}
                            </div>
                            <div className="admin-post-info">
                              <Link href={`/admin/blog/edit/${post._id}`} className="admin-post-title">
                                {post.title || '(Untitled)'}
                              </Link>
                              <span className="admin-post-slug">/blog/{post.slug}</span>
                              {post.featured && <span className="admin-mini-badge">Featured</span>}
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className={`admin-status admin-status--${post.status}`}>
                            <i className={`fas ${post.status === 'published' ? 'fa-circle-check' : 'fa-pen'}`} aria-hidden="true"></i>
                            {post.status === 'published' ? 'Published' : 'Draft'}
                          </span>
                        </td>
                        <td>{post.category || <span className="admin-muted">—</span>}</td>
                        <td>
                          <div className={`admin-seo-score${seo.score >= 75 ? ' is-good' : seo.score >= 50 ? ' is-ok' : ' is-low'}`}>
                            <span>{seo.score}%</span>
                            <div className="admin-seo-bar"><span style={{ width: `${seo.score}%` }}></span></div>
                          </div>
                        </td>
                        <td>{formatDate(post.updatedAt)}</td>
                        <td>
                          <div className="admin-row-actions">
                            <Link href={`/admin/blog/edit/${post._id}`} className="admin-icon-btn" title="Edit post" aria-label={`Edit ${post.title}`}>
                              <i className="fas fa-pen" aria-hidden="true"></i>
                            </Link>
                            {post.status === 'published' && (
                              <Link href={`/blog/${post.slug}`} className="admin-icon-btn" title="View post" aria-label={`View ${post.title}`} target="_blank" rel="noopener noreferrer">
                                <i className="fas fa-eye" aria-hidden="true"></i>
                              </Link>
                            )}
                            <button
                              type="button"
                              className="admin-icon-btn"
                              title={post.status === 'published' ? 'Unpublish' : 'Publish'}
                              aria-label={post.status === 'published' ? `Unpublish ${post.title}` : `Publish ${post.title}`}
                              onClick={() => handleToggleStatus(post)}
                              disabled={busy}
                            >
                              <i className={`fas ${post.status === 'published' ? 'fa-eye-slash' : 'fa-upload'}`} aria-hidden="true"></i>
                            </button>
                            <button
                              type="button"
                              className="admin-icon-btn"
                              title="Duplicate post"
                              aria-label={`Duplicate ${post.title}`}
                              onClick={() => handleDuplicate(post)}
                              disabled={busy}
                            >
                              <i className="fas fa-copy" aria-hidden="true"></i>
                            </button>
                            <button
                              type="button"
                              className="admin-icon-btn admin-icon-btn--danger"
                              title="Delete post"
                              aria-label={`Delete ${post.title}`}
                              onClick={() => handleDelete(post)}
                              disabled={busy}
                            >
                              <i className="fas fa-trash" aria-hidden="true"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
