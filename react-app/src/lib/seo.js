export function setMetaByName(name, content) {
  let tag = document.querySelector(`meta[name="${name}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute('name', name);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

export function setMetaByProperty(property, content) {
  let tag = document.querySelector(`meta[property="${property}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute('property', property);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

export function setCanonical(href) {
  let tag = document.querySelector('link[rel="canonical"]');
  if (!tag) {
    tag = document.createElement('link');
    tag.setAttribute('rel', 'canonical');
    document.head.appendChild(tag);
  }
  tag.setAttribute('href', href);
}

export function setJsonLd(id, data) {
  let script = document.getElementById(id);
  if (!script) {
    script = document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = data ? JSON.stringify(data) : '';
}

export function setRobots(content) {
  setMetaByName('robots', content);
}

export function snapshotHead() {
  const title = document.title;
  const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute('href');
  const description = document.querySelector('meta[name="description"]')?.getAttribute('content');
  const robots = document.querySelector('meta[name="robots"]')?.getAttribute('content');
  const og = {};
  for (const key of ['og:title', 'og:description', 'og:url', 'og:image', 'og:type']) {
    og[key] = document.querySelector(`meta[property="${key}"]`)?.getAttribute('content');
  }
  const twitter = {};
  for (const key of ['twitter:title', 'twitter:description', 'twitter:image']) {
    twitter[key] = document.querySelector(`meta[name="${key}"]`)?.getAttribute('content');
  }
  return { title, canonical, description, robots, og, twitter };
}

export function restoreHead(snapshot) {
  if (!snapshot) return;
  document.title = snapshot.title;
  if (snapshot.canonical) setCanonical(snapshot.canonical);
  if (snapshot.description != null) setMetaByName('description', snapshot.description);
  if (snapshot.robots != null) setRobots(snapshot.robots);
  for (const [key, value] of Object.entries(snapshot.og)) {
    if (value != null) setMetaByProperty(key, value);
  }
  for (const [key, value] of Object.entries(snapshot.twitter)) {
    if (value != null) setMetaByName(key, value);
  }
}

export function applyPostSeo(post, { siteUrl = 'https://acollabmedia.com' } = {}) {
  const seo = post.seo || {};
  const base = siteUrl.replace(/\/+$/, '');
  const canonical = seo.canonicalUrl || `${base}/blog/${post.slug}`;
  const metaTitle = seo.metaTitle || `${post.title} | A Collab Media`;
  const metaDescription =
    seo.metaDescription ||
    post.excerpt ||
    `Read ${post.title} on the A Collab Media blog.`;

  const cover = seo.ogImage || post.coverImage || `${base}/og-cover.png`;
  const ogImage = /^https?:\/\//i.test(cover) ? cover : `${base}${cover.startsWith('/') ? '' : '/'}${cover}`;
  const ogTitle = seo.ogTitle || metaTitle;
  const ogDescription = seo.ogDescription || metaDescription;

  document.title = metaTitle;
  setCanonical(canonical);
  setMetaByName('description', metaDescription);
  setRobots(seo.noIndex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large');

  setMetaByProperty('og:type', 'article');
  setMetaByProperty('og:title', ogTitle);
  setMetaByProperty('og:description', ogDescription);
  setMetaByProperty('og:url', canonical);
  setMetaByProperty('og:image', ogImage);
  setMetaByProperty('og:image:alt', post.coverImageAlt || post.title);
  if (post.publishedAt) setMetaByProperty('article:published_time', post.publishedAt);
  if (post.updatedAt) setMetaByProperty('article:modified_time', post.updatedAt);

  setMetaByName('twitter:title', ogTitle);
  setMetaByName('twitter:description', ogDescription);
  setMetaByName('twitter:image', ogImage);
  setMetaByName('twitter:image:alt', post.coverImageAlt || post.title);

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': seo.schemaType || 'BlogPosting',
        '@id': `${canonical}#article`,
        headline: post.title,
        description: metaDescription,
        image: [ogImage],
        datePublished: post.publishedAt || undefined,
        dateModified: post.updatedAt || post.publishedAt || undefined,
        author: { '@type': 'Organization', name: post.author || 'A Collab Media' },
        publisher: {
          '@type': 'Organization',
          name: 'A Collab Media',
          logo: { '@type': 'ImageObject', url: `${base}/logo.png` },
        },
        mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
        keywords: seo.keywords || post.tags?.join(', ') || undefined,
        articleSection: post.category || undefined,
        inLanguage: 'en-IN',
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${canonical}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${base}/` },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: `${base}/blog` },
          { '@type': 'ListItem', position: 3, name: post.title, item: canonical },
        ],
      },
    ],
  };
  setJsonLd('blog-post-schema', schema);
}
