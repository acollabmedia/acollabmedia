'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import {
  apiUrl,
  createPost,
  deletePost,
  fetchAdminPost,
  getStoredPassword,
  updatePost,
  uploadImage,
} from '../../lib/blogApi.js';
import {
  analyzePostSeo,
  formatDateTimeLocal,
  slugify,
} from '../../lib/blogSeo.js';
import { useAdminAuth } from './adminAuth.js';
import './Admin.css';

const acollalogo = '/logo.webp';

const CATEGORY_SUGGESTIONS = [
  'Influencer Marketing',
  'Brand Guides',
  'Creator Tips',
  'Instagram Growth',
  'Collab Reels',
  'Paid Partnership Ads',
  'Beauty & Skincare',
  'Fashion & Lifestyle',
  'Fitness & Wellness',
  'Travel',
];

function emptySeo() {
  return {
    metaTitle: '',
    metaDescription: '',
    focusKeyword: '',
    canonicalUrl: '',
    ogTitle: '',
    ogDescription: '',
    ogImage: '',
    noIndex: false,
    schemaType: 'BlogPosting',
    keywords: '',
  };
}

function emptyForm() {
  return {
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    coverImage: '',
    coverImageAlt: '',
    category: '',
    tags: '',
    author: 'A Collab Media',
    status: 'draft',
    featured: false,
    publishedAt: '',
    readingTime: '',
    seo: emptySeo(),
  };
}

function postToForm(post) {
  return {
    title: post.title || '',
    slug: post.slug || '',
    excerpt: post.excerpt || '',
    content: post.content || '',
    coverImage: post.coverImage || '',
    coverImageAlt: post.coverImageAlt || '',
    category: post.category || '',
    tags: (post.tags || []).join(', '),
    author: post.author || 'A Collab Media',
    status: post.status || 'draft',
    featured: Boolean(post.featured),
    publishedAt: formatDateTimeLocal(post.publishedAt),
    readingTime: post.readingTime || '',
    seo: { ...emptySeo(), ...(post.seo || {}) },
  };
}

function counterClass(value, min, max) {
  const length = String(value || '').length;
  if (length > max) return 'is-over';
  if (length >= min) return 'is-good';
  return 'is-warn';
}

export default function BlogEditorPage({ id = null }) {
  const router = useRouter();
  const { logout } = useAdminAuth();
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

  const [form, setForm] = useState(emptyForm);
  const [savedId, setSavedId] = useState(id || null);
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [tab, setTab] = useState('content');
  const [preview, setPreview] = useState(false);
  const [slugTouched, setSlugTouched] = useState(Boolean(id));
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return undefined;
    }
    let active = true;
    setLoading(true);
    setError('');
    fetchAdminPost(id, getStoredPassword())
      .then((post) => {
        if (!active) return;
        if (!post) {
          setError('Post not found.');
          return;
        }
        setForm(postToForm(post));
        setSavedId(post._id);
        setSlugTouched(true);
        setDirty(false);
      })
      .catch((err) => {
        if (!active) return;
        if (err.status === 401) {
          logout();
          return;
        }
        setError(err.message || 'Could not load post.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, logout]);

  useEffect(() => {
    const handler = (event) => {
      if (!dirty) return;
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);

  const updateForm = (patch) => {
    setForm((current) => ({ ...current, ...patch }));
    setDirty(true);
    setSuccess('');
  };

  const updateSeo = (patch) => {
    setForm((current) => ({ ...current, seo: { ...current.seo, ...patch } }));
    setDirty(true);
    setSuccess('');
  };

  const handleTitleChange = (value) => {
    setForm((current) => ({
      ...current,
      title: value,
      slug: slugTouched ? current.slug : slugify(value),
    }));
    setDirty(true);
    setSuccess('');
  };

  const tagsArray = useMemo(
    () =>
      form.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
    [form.tags]
  );

  const analysis = useMemo(
    () => analyzePostSeo({ ...form, tags: tagsArray }),
    [form, tagsArray]
  );

  const previewHtml = useMemo(() => {
    if (!preview) return '';
    const raw = marked.parse(form.content || '', { gfm: true, breaks: false });
    return DOMPurify.sanitize(typeof raw === 'string' ? raw : '');
  }, [preview, form.content]);

  const effectiveMetaTitle = form.seo.metaTitle || (form.title ? `${form.title} | A Collab Media` : '');
  const effectiveMetaDescription = form.seo.metaDescription || form.excerpt;
  const effectiveSlug = form.slug || 'your-post-slug';
  const previewUrl = form.seo.canonicalUrl || `https://acollabmedia.com/blog/${effectiveSlug}`;
  const socialImage = apiUrl(form.seo.ogImage || form.coverImage);

  const insertMarkdown = (before, after = '', placeholder = 'text') => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart ?? form.content.length;
    const end = el.selectionEnd ?? form.content.length;
    const selected = form.content.slice(start, end) || placeholder;
    const next = `${form.content.slice(0, start)}${before}${selected}${after}${form.content.slice(end)}`;
    updateForm({ content: next });
    requestAnimationFrame(() => {
      el.focus();
      const cursorStart = start + before.length;
      el.setSelectionRange(cursorStart, cursorStart + selected.length);
    });
  };

  const handleUpload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const media = await uploadImage(file, getStoredPassword());
      setForm((current) => ({
        ...current,
        coverImage: media.url,
        coverImageAlt:
          current.coverImageAlt ||
          (current.title ? `${current.title} cover image` : file.name.replace(/\.[^.]+$/, '')),
      }));
      setDirty(true);
    } catch (err) {
      if (err.status === 401) {
        logout();
        return;
      }
      setError(err.message || 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const buildPayload = (statusOverride) => {
    const status = statusOverride || form.status;
    return {
      title: form.title,
      slug: form.slug,
      excerpt: form.excerpt,
      content: form.content,
      coverImage: form.coverImage,
      coverImageAlt: form.coverImageAlt,
      category: form.category,
      tags: tagsArray,
      author: form.author,
      status,
      featured: form.featured,
      publishedAt: form.publishedAt ? new Date(form.publishedAt).toISOString() : null,
      readingTime: form.readingTime ? Number(form.readingTime) : undefined,
      seo: form.seo,
    };
  };

  const handleSave = async (statusOverride) => {
    if (!form.title.trim()) {
      setError('Title is required before saving.');
      setTab('content');
      return;
    }
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const payload = buildPayload(statusOverride);
      const saved = savedId
        ? await updatePost(savedId, payload, getStoredPassword())
        : await createPost(payload, getStoredPassword());
      if (!saved) throw new Error('The server did not return the saved post.');
      setForm(postToForm(saved));
      setSavedId(saved._id);
      setDirty(false);
      setSuccess(saved.status === 'published' ? 'Post published successfully.' : 'Draft saved successfully.');
      if (!savedId) router.push(`/admin/blog/edit/${saved._id}`, { replace: true });
    } catch (err) {
      if (err.status === 401) {
        logout();
        return;
      }
      setError(err.message || 'Could not save post.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!savedId) return;
    const confirmed = window.confirm(`Delete “${form.title}”? This cannot be undone.`);
    if (!confirmed) return;
    setSaving(true);
    setError('');
    try {
      await deletePost(savedId, getStoredPassword());
      setDirty(false);
      router.push('/admin/blog', { replace: true });
    } catch (err) {
      if (err.status === 401) {
        logout();
        return;
      }
      setError(err.message || 'Could not delete post.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-shell">
        <div className="admin-loading admin-loading--page">
          <i className="fas fa-circle-notch fa-spin" aria-hidden="true"></i> Loading editor…
        </div>
      </div>
    );
  }

  if (error && !form.title && savedId) {
    return (
      <div className="admin-shell">
        <div className="admin-empty admin-empty--page">
          <i className="fas fa-triangle-exclamation" aria-hidden="true"></i>
          <h2>Could not open post</h2>
          <p>{error}</p>
          <Link href="/admin/blog" className="admin-btn admin-btn--primary">Back to posts</Link>
        </div>
      </div>
    );
  }

  const isPublished = form.status === 'published';

  return (
    <div className="admin-shell">
      <header className="admin-topbar admin-topbar--editor">
        <div className="admin-topbar-inner">
          <div className="admin-editor-head-left">
            <Link href="/admin/blog" className="admin-icon-btn" title="Back to all posts" aria-label="Back to all posts">
              <i className="fas fa-arrow-left" aria-hidden="true"></i>
            </Link>
            <Link href="/" className="admin-brand" aria-label="A Collab Media home">
              <img src={acollalogo} alt="A Collab Media logo" />
              <span>{savedId ? 'Edit Post' : 'New Post'}</span>
            </Link>
          </div>
          <div className="admin-topbar-actions">
            {savedId && isPublished && (
              <Link href={`/blog/${form.slug}`} className="admin-btn admin-btn--ghost" target="_blank" rel="noopener noreferrer">
                <i className="fas fa-eye" aria-hidden="true"></i> View Post
              </Link>
            )}
            {!isPublished ? (
              <>
                <button type="button" className="admin-btn admin-btn--ghost" onClick={() => handleSave('draft')} disabled={saving}>
                  <i className="fas fa-floppy-disk" aria-hidden="true"></i> Save Draft
                </button>
                <button type="button" className="admin-btn admin-btn--primary" onClick={() => handleSave('published')} disabled={saving}>
                  {saving ? <i className="fas fa-circle-notch fa-spin" aria-hidden="true"></i> : <i className="fas fa-upload" aria-hidden="true"></i>}
                  Publish
                </button>
              </>
            ) : (
              <>
                <button type="button" className="admin-btn admin-btn--ghost" onClick={() => handleSave('draft')} disabled={saving}>
                  <i className="fas fa-eye-slash" aria-hidden="true"></i> Unpublish
                </button>
                <button type="button" className="admin-btn admin-btn--primary" onClick={() => handleSave('published')} disabled={saving}>
                  {saving ? <i className="fas fa-circle-notch fa-spin" aria-hidden="true"></i> : <i className="fas fa-floppy-disk" aria-hidden="true"></i>}
                  Update Post
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="admin-main admin-main--editor">
        {error && (
          <div className="admin-alert admin-alert--error" role="alert">
            <i className="fas fa-circle-exclamation" aria-hidden="true"></i> {error}
          </div>
        )}
        {success && (
          <div className="admin-alert admin-alert--success" role="status">
            <i className="fas fa-circle-check" aria-hidden="true"></i> {success}
          </div>
        )}

        <div className="admin-editor-grid">
          <section className="admin-editor-main">
            <div className="admin-editor-title-row">
              <label className="admin-field admin-field--title">
                <span className="sr-only">Post title</span>
                <input
                  type="text"
                  value={form.title}
                  onChange={(event) => handleTitleChange(event.target.value)}
                  placeholder="Post title…"
                  maxLength={240}
                />
              </label>
              <div className="admin-title-meta">
                <span>{form.title.length}/240 characters</span>
                <span className={`admin-status admin-status--${form.status}`}>
                  {form.status === 'published' ? 'Published' : 'Draft'}
                </span>
              </div>
            </div>

            <div className="admin-tabs" role="tablist" aria-label="Editor sections">
              <button type="button" role="tab" aria-selected={tab === 'content'} className={`admin-tab${tab === 'content' ? ' is-active' : ''}`} onClick={() => setTab('content')}>
                <i className="fas fa-pen-nib" aria-hidden="true"></i> Content
              </button>
              <button type="button" role="tab" aria-selected={tab === 'seo'} className={`admin-tab${tab === 'seo' ? ' is-active' : ''}`} onClick={() => setTab('seo')}>
                <i className="fas fa-magnifying-glass-chart" aria-hidden="true"></i> SEO
                <span className={`admin-tab-dot${analysis.score >= 75 ? ' is-good' : ''}`}>{analysis.score}%</span>
              </button>
              <button type="button" role="tab" aria-selected={tab === 'social'} className={`admin-tab${tab === 'social' ? ' is-active' : ''}`} onClick={() => setTab('social')}>
                <i className="fas fa-share-nodes" aria-hidden="true"></i> Social &amp; Schema
              </button>
            </div>

            {tab === 'content' && (
              <div className="admin-tab-panel">
                <div className="admin-card">
                  <div className="admin-card-head">
                    <h2>Article content</h2>
                    <button type="button" className="admin-btn admin-btn--small admin-btn--ghost" onClick={() => setPreview((value) => !value)}>
                      <i className={`fas ${preview ? 'fa-pen' : 'fa-eye'}`} aria-hidden="true"></i>
                      {preview ? 'Edit Markdown' : 'Preview'}
                    </button>
                  </div>

                  {preview ? (
                    <div className="admin-preview blog-prose">
                      {previewHtml ? (
                        <div dangerouslySetInnerHTML={{ __html: previewHtml }} />
                      ) : (
                        <p className="admin-muted">Nothing to preview yet. Start writing in Markdown.</p>
                      )}
                    </div>
                  ) : (
                    <>
                      <div className="admin-md-toolbar" aria-label="Markdown formatting">
                        <button type="button" title="Heading 2" onClick={() => insertMarkdown('\n## ', '\n', 'Heading')}>H2</button>
                        <button type="button" title="Heading 3" onClick={() => insertMarkdown('\n### ', '\n', 'Subheading')}>H3</button>
                        <button type="button" title="Bold" onClick={() => insertMarkdown('**', '**', 'bold text')}><i className="fas fa-bold" aria-hidden="true"></i></button>
                        <button type="button" title="Italic" onClick={() => insertMarkdown('*', '*', 'italic text')}><i className="fas fa-italic" aria-hidden="true"></i></button>
                        <button type="button" title="Link" onClick={() => insertMarkdown('[', '](https://)', 'link text')}><i className="fas fa-link" aria-hidden="true"></i></button>
                        <button type="button" title="Image" onClick={() => insertMarkdown('![', '](https://)', 'alt text')}><i className="fas fa-image" aria-hidden="true"></i></button>
                        <button type="button" title="Bullet list" onClick={() => insertMarkdown('\n- ', '', 'List item')}><i className="fas fa-list-ul" aria-hidden="true"></i></button>
                        <button type="button" title="Numbered list" onClick={() => insertMarkdown('\n1. ', '', 'List item')}><i className="fas fa-list-ol" aria-hidden="true"></i></button>
                        <button type="button" title="Quote" onClick={() => insertMarkdown('\n> ', '\n', 'Quote')}><i className="fas fa-quote-left" aria-hidden="true"></i></button>
                        <button type="button" title="Code block" onClick={() => insertMarkdown('\n```\n', '\n```\n', 'code')}><i className="fas fa-code" aria-hidden="true"></i></button>
                        <button type="button" title="Divider" onClick={() => insertMarkdown('\n---\n', '', '')}><i className="fas fa-minus" aria-hidden="true"></i></button>
                      </div>
                      <textarea
                        ref={textareaRef}
                        className="admin-content-textarea"
                        value={form.content}
                        onChange={(event) => updateForm({ content: event.target.value })}
                        placeholder="Write your article in Markdown…&#10;&#10;Use ## for section headings so the table of contents and SEO structure stay clean."
                        rows={22}
                      />
                    </>
                  )}

                  <div className="admin-content-meta">
                    <span><i className="fas fa-align-left" aria-hidden="true"></i> {analysis.wordCount} words</span>
                    <span><i className="fas fa-clock" aria-hidden="true"></i> {analysis.readingTime} min read</span>
                    <span><i className="fas fa-code" aria-hidden="true"></i> Markdown supported</span>
                  </div>
                </div>

                <div className="admin-card">
                  <div className="admin-card-head">
                    <h2>Excerpt &amp; URL</h2>
                  </div>
                  <label className="admin-field">
                    <span>Excerpt <small>Shown on blog cards and used as fallback meta description.</small></span>
                    <textarea
                      value={form.excerpt}
                      onChange={(event) => updateForm({ excerpt: event.target.value })}
                      rows={3}
                      maxLength={600}
                      placeholder="A short summary of the article…"
                    />
                    <span className={`admin-counter ${counterClass(form.excerpt, 120, 160)}`}>
                      {form.excerpt.length}/160 recommended · {form.excerpt.length}/600 max
                    </span>
                  </label>
                  <label className="admin-field">
                    <span>URL slug</span>
                    <div className="admin-slug-row">
                      <span className="admin-slug-prefix">/blog/</span>
                      <input
                        type="text"
                        value={form.slug}
                        onChange={(event) => {
                          setSlugTouched(true);
                          updateForm({ slug: slugify(event.target.value) });
                        }}
                        placeholder="your-post-slug"
                      />
                      <button
                        type="button"
                        className="admin-btn admin-btn--small admin-btn--ghost"
                        onClick={() => {
                          setSlugTouched(true);
                          updateForm({ slug: slugify(form.title) });
                        }}
                      >
                        Generate
                      </button>
                    </div>
                    <span className="admin-hint">Final URL: https://acollabmedia.com/blog/{effectiveSlug}</span>
                  </label>
                </div>

                <div className="admin-card">
                  <div className="admin-card-head">
                    <h2>Cover image</h2>
                  </div>
                  <div className="admin-cover-grid">
                    <div className="admin-cover-preview">
                      {form.coverImage ? (
                        <img src={apiUrl(form.coverImage)} alt={form.coverImageAlt || 'Cover preview'} />
                      ) : (
                        <span><i className="fas fa-image" aria-hidden="true"></i> No cover image</span>
                      )}
                    </div>
                    <div className="admin-cover-fields">
                      <label className="admin-field">
                        <span>Image URL</span>
                        <input
                          type="url"
                          value={form.coverImage}
                          onChange={(event) => updateForm({ coverImage: event.target.value })}
                          placeholder="https://… or upload an image"
                        />
                      </label>
                      <div className="admin-upload-row">
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          onChange={handleUpload}
                          style={{ display: 'none' }}
                        />
                        <button
                          type="button"
                          className="admin-btn admin-btn--small admin-btn--ghost"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={uploading}
                        >
                          {uploading ? <i className="fas fa-circle-notch fa-spin" aria-hidden="true"></i> : <i className="fas fa-upload" aria-hidden="true"></i>}
                          {uploading ? 'Uploading…' : 'Upload image'}
                        </button>
                        {form.coverImage && (
                          <button
                            type="button"
                            className="admin-btn admin-btn--small admin-btn--danger-ghost"
                            onClick={() => updateForm({ coverImage: '' })}
                          >
                            Remove
                          </button>
                        )}
                        <span className="admin-hint">Stored in MongoDB · max 8 MB</span>
                      </div>
                      <label className="admin-field">
                        <span>Cover image alt text <small>Important for image SEO and accessibility.</small></span>
                        <input
                          type="text"
                          value={form.coverImageAlt}
                          onChange={(event) => updateForm({ coverImageAlt: event.target.value })}
                          placeholder="Describe the image, e.g. Indian creator filming a collab reel"
                          maxLength={240}
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {tab === 'seo' && (
              <div className="admin-tab-panel">
                <div className="admin-card">
                  <div className="admin-card-head">
                    <h2>Search engine optimization</h2>
                    <span className={`admin-score-pill${analysis.score >= 75 ? ' is-good' : analysis.score >= 50 ? ' is-ok' : ' is-low'}`}>
                      SEO score {analysis.score}%
                    </span>
                  </div>

                  <label className="admin-field">
                    <span>Focus keyword <small>One main phrase you want this article to rank for.</small></span>
                    <input
                      type="text"
                      value={form.seo.focusKeyword}
                      onChange={(event) => updateSeo({ focusKeyword: event.target.value })}
                      placeholder="e.g. influencer marketing agency in India"
                      maxLength={120}
                    />
                  </label>

                  <label className="admin-field">
                    <span>
                      Meta title
                      <button type="button" className="admin-link-btn" onClick={() => updateSeo({ metaTitle: form.title ? `${form.title} | A Collab Media` : '' })}>
                        Use post title
                      </button>
                    </span>
                    <input
                      type="text"
                      value={form.seo.metaTitle}
                      onChange={(event) => updateSeo({ metaTitle: event.target.value })}
                      placeholder="SEO title shown in Google results (30–60 characters)"
                      maxLength={120}
                    />
                    <span className={`admin-counter ${counterClass(form.seo.metaTitle || (form.title ? `${form.title} | A Collab Media` : ''), 30, 60)}`}>
                      {effectiveMetaTitle.length}/60 recommended · 30–60 ideal
                    </span>
                  </label>

                  <label className="admin-field">
                    <span>
                      Meta description
                      <button type="button" className="admin-link-btn" onClick={() => updateSeo({ metaDescription: form.excerpt })}>
                        Use excerpt
                      </button>
                    </span>
                    <textarea
                      value={form.seo.metaDescription}
                      onChange={(event) => updateSeo({ metaDescription: event.target.value })}
                      rows={3}
                      maxLength={320}
                      placeholder="A compelling description shown in search results (120–160 characters)"
                    />
                    <span className={`admin-counter ${counterClass(effectiveMetaDescription, 120, 160)}`}>
                      {effectiveMetaDescription.length}/160 recommended · 120–160 ideal
                    </span>
                  </label>

                  <label className="admin-field">
                    <span>Canonical URL <small>Leave empty to use the default post URL.</small></span>
                    <input
                      type="url"
                      value={form.seo.canonicalUrl}
                      onChange={(event) => updateSeo({ canonicalUrl: event.target.value })}
                      placeholder={`https://acollabmedia.com/blog/${effectiveSlug}`}
                    />
                  </label>

                  <label className="admin-field">
                    <span>Additional keywords <small>Comma separated. Used in article schema.</small></span>
                    <input
                      type="text"
                      value={form.seo.keywords}
                      onChange={(event) => updateSeo({ keywords: event.target.value })}
                      placeholder="influencer marketing, collab reels, creator agency"
                      maxLength={300}
                    />
                  </label>

                  <label className="admin-checkbox">
                    <input
                      type="checkbox"
                      checked={form.seo.noIndex}
                      onChange={(event) => updateSeo({ noIndex: event.target.checked })}
                    />
                    <span>
                      <strong>Discourage search engines from indexing this post</strong>
                      <small>Adds noindex, nofollow to the page and removes it from the sitemap.</small>
                    </span>
                  </label>
                </div>

                <div className="admin-card">
                  <div className="admin-card-head">
                    <h2>Google search preview</h2>
                  </div>
                  <div className="admin-serp">
                    <div className="admin-serp-url">
                      <span className="admin-serp-favicon">A</span>
                      <div>
                        <span className="admin-serp-site">A Collab Media</span>
                        <span className="admin-serp-path">{previewUrl.replace(/^https?:\/\//, '')}</span>
                      </div>
                    </div>
                    <div className="admin-serp-title">{effectiveMetaTitle || 'Post title appears here'}</div>
                    <div className="admin-serp-desc">{effectiveMetaDescription || 'Your meta description appears here. Add a clear summary with your focus keyword.'}</div>
                  </div>
                </div>

                <div className="admin-card">
                  <div className="admin-card-head">
                    <h2>SEO checklist</h2>
                    <span className="admin-muted">{analysis.passed}/{analysis.total} passed</span>
                  </div>
                  <ul className="admin-checklist">
                    {analysis.checks.map((check) => (
                      <li key={check.id} className={check.pass ? 'is-pass' : 'is-fail'}>
                        <i className={`fas ${check.pass ? 'fa-circle-check' : 'fa-circle-xmark'}`} aria-hidden="true"></i>
                        <span>{check.label}</span>
                        <small>{check.detail}</small>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {tab === 'social' && (
              <div className="admin-tab-panel">
                <div className="admin-card">
                  <div className="admin-card-head">
                    <h2>Social sharing (Open Graph)</h2>
                  </div>
                  <label className="admin-field">
                    <span>
                      OG title
                      <button type="button" className="admin-link-btn" onClick={() => updateSeo({ ogTitle: effectiveMetaTitle })}>
                        Use meta title
                      </button>
                    </span>
                    <input
                      type="text"
                      value={form.seo.ogTitle}
                      onChange={(event) => updateSeo({ ogTitle: event.target.value })}
                      placeholder={effectiveMetaTitle || 'Title shown when shared on social media'}
                      maxLength={120}
                    />
                  </label>
                  <label className="admin-field">
                    <span>
                      OG description
                      <button type="button" className="admin-link-btn" onClick={() => updateSeo({ ogDescription: effectiveMetaDescription })}>
                        Use meta description
                      </button>
                    </span>
                    <textarea
                      value={form.seo.ogDescription}
                      onChange={(event) => updateSeo({ ogDescription: event.target.value })}
                      rows={3}
                      maxLength={320}
                      placeholder={effectiveMetaDescription || 'Description shown when shared on social media'}
                    />
                  </label>
                  <label className="admin-field">
                    <span>
                      OG image
                      <button type="button" className="admin-link-btn" onClick={() => updateSeo({ ogImage: form.coverImage })}>
                        Use cover image
                      </button>
                    </span>
                    <input
                      type="url"
                      value={form.seo.ogImage}
                      onChange={(event) => updateSeo({ ogImage: event.target.value })}
                      placeholder="https://… (defaults to cover image, then site OG image)"
                    />
                  </label>
                </div>

                <div className="admin-card">
                  <div className="admin-card-head">
                    <h2>Social preview</h2>
                  </div>
                  <div className="admin-social-preview">
                    <div className="admin-social-image">
                      {socialImage ? <img src={socialImage} alt="Social share preview" /> : <span><i className="fas fa-image" aria-hidden="true"></i></span>}
                    </div>
                    <div className="admin-social-body">
                      <span className="admin-social-domain">acollabmedia.com</span>
                      <strong>{form.seo.ogTitle || effectiveMetaTitle || 'Post title'}</strong>
                      <p>{form.seo.ogDescription || effectiveMetaDescription || 'Post description appears here.'}</p>
                    </div>
                  </div>
                </div>

                <div className="admin-card">
                  <div className="admin-card-head">
                    <h2>Structured data</h2>
                  </div>
                  <label className="admin-field">
                    <span>Schema type <small>Used for BlogPosting / Article JSON-LD on the published page.</small></span>
                    <select
                      value={form.seo.schemaType}
                      onChange={(event) => updateSeo({ schemaType: event.target.value })}
                    >
                      <option value="BlogPosting">BlogPosting</option>
                      <option value="Article">Article</option>
                      <option value="NewsArticle">NewsArticle</option>
                    </select>
                  </label>
                  <p className="admin-hint">
                    The published post automatically outputs {form.seo.schemaType || 'BlogPosting'} and BreadcrumbList schema with headline, image, author, publisher and dates.
                  </p>
                </div>
              </div>
            )}
          </section>

          <aside className="admin-editor-side">
            <div className="admin-card admin-side-card">
              <div className="admin-card-head">
                <h2>Publish settings</h2>
              </div>
              <label className="admin-field">
                <span>Status</span>
                <select
                  value={form.status}
                  onChange={(event) => updateForm({ status: event.target.value })}
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </label>
              <label className="admin-field">
                <span>Publish date</span>
                <input
                  type="datetime-local"
                  value={form.publishedAt}
                  onChange={(event) => updateForm({ publishedAt: event.target.value })}
                />
                <span className="admin-hint">Leave empty to use the time you publish.</span>
              </label>
              <label className="admin-field">
                <span>Author</span>
                <input
                  type="text"
                  value={form.author}
                  onChange={(event) => updateForm({ author: event.target.value })}
                  placeholder="A Collab Media"
                />
              </label>
              <label className="admin-field">
                <span>Category</span>
                <input
                  type="text"
                  list="admin-category-list"
                  value={form.category}
                  onChange={(event) => updateForm({ category: event.target.value })}
                  placeholder="e.g. Brand Guides"
                />
                <datalist id="admin-category-list">
                  {CATEGORY_SUGGESTIONS.map((category) => (
                    <option key={category} value={category} />
                  ))}
                </datalist>
              </label>
              <label className="admin-field">
                <span>Tags <small>Comma separated</small></span>
                <input
                  type="text"
                  value={form.tags}
                  onChange={(event) => updateForm({ tags: event.target.value })}
                  placeholder="influencer marketing, instagram, reels"
                />
              </label>
              {tagsArray.length > 0 && (
                <div className="admin-tag-list">
                  {tagsArray.map((tag) => (
                    <span className="admin-tag" key={tag}>{tag}</span>
                  ))}
                </div>
              )}
              <label className="admin-field">
                <span>Reading time override <small>Optional, minutes</small></span>
                <input
                  type="number"
                  min="1"
                  max="120"
                  value={form.readingTime}
                  onChange={(event) => updateForm({ readingTime: event.target.value })}
                  placeholder={`Auto: ${analysis.readingTime}`}
                />
              </label>
              <label className="admin-checkbox">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(event) => updateForm({ featured: event.target.checked })}
                />
                <span>
                  <strong>Feature on blog homepage</strong>
                  <small>Featured posts appear in the large hero card.</small>
                </span>
              </label>

              <div className="admin-side-actions">
                {!isPublished ? (
                  <>
                    <button type="button" className="admin-btn admin-btn--ghost admin-btn--full" onClick={() => handleSave('draft')} disabled={saving}>
                      <i className="fas fa-floppy-disk" aria-hidden="true"></i> Save Draft
                    </button>
                    <button type="button" className="admin-btn admin-btn--primary admin-btn--full" onClick={() => handleSave('published')} disabled={saving}>
                      {saving ? <i className="fas fa-circle-notch fa-spin" aria-hidden="true"></i> : <i className="fas fa-upload" aria-hidden="true"></i>}
                      Publish Post
                    </button>
                  </>
                ) : (
                  <>
                    <button type="button" className="admin-btn admin-btn--primary admin-btn--full" onClick={() => handleSave('published')} disabled={saving}>
                      {saving ? <i className="fas fa-circle-notch fa-spin" aria-hidden="true"></i> : <i className="fas fa-floppy-disk" aria-hidden="true"></i>}
                      Update Post
                    </button>
                    <button type="button" className="admin-btn admin-btn--ghost admin-btn--full" onClick={() => handleSave('draft')} disabled={saving}>
                      <i className="fas fa-eye-slash" aria-hidden="true"></i> Unpublish
                    </button>
                  </>
                )}
                {savedId && (
                  <button type="button" className="admin-btn admin-btn--danger-ghost admin-btn--full" onClick={handleDelete} disabled={saving}>
                    <i className="fas fa-trash" aria-hidden="true"></i> Delete Post
                  </button>
                )}
              </div>
            </div>

            <div className="admin-card admin-side-card">
              <div className="admin-card-head">
                <h2>SEO summary</h2>
                <span className={`admin-score-pill${analysis.score >= 75 ? ' is-good' : analysis.score >= 50 ? ' is-ok' : ' is-low'}`}>
                  {analysis.score}%
                </span>
              </div>
              <div className="admin-seo-bar admin-seo-bar--large"><span style={{ width: `${analysis.score}%` }}></span></div>
              <p className="admin-hint">
                {analysis.passed} of {analysis.total} checks passed · {analysis.wordCount} words · {analysis.readingTime} min read
              </p>
              <ul className="admin-checklist admin-checklist--compact">
                {analysis.checks.filter((check) => !check.pass).slice(0, 5).map((check) => (
                  <li key={check.id} className="is-fail">
                    <i className="fas fa-circle-xmark" aria-hidden="true"></i>
                    <span>{check.label}</span>
                  </li>
                ))}
                {analysis.checks.every((check) => check.pass) && (
                  <li className="is-pass">
                    <i className="fas fa-circle-check" aria-hidden="true"></i>
                    <span>All SEO checks passed!</span>
                  </li>
                )}
              </ul>
              <button type="button" className="admin-btn admin-btn--small admin-btn--ghost admin-btn--full" onClick={() => setTab('seo')}>
                Open SEO settings
              </button>
            </div>

            <div className="admin-card admin-side-card">
              <div className="admin-card-head">
                <h2>Post details</h2>
              </div>
              <p className="admin-hint">
                {savedId ? 'Post saved to MongoDB.' : 'New post — not saved yet.'}
              </p>
              {savedId && isPublished && (
                <Link href={`/blog/${form.slug}`} target="_blank" rel="noopener noreferrer" className="admin-btn admin-btn--small admin-btn--ghost admin-btn--full">
                  <i className="fas fa-arrow-up-right-from-square" aria-hidden="true"></i> View live post
                </Link>
              )}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
