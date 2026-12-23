export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL || 'https://acollabmedia.com').replace(/\/+$/, '');
export const SITE_NAME = 'A Collab Media';
export const SITE_TITLE = 'A Collab Media | Influencer Marketing Agency in India for Brands & Creators';
export const SITE_DESCRIPTION =
  'A Collab Media is an Instagram influencer marketing agency in India. We connect brands with real creators for collab reels and boost them with ads for more reach.';
export const DEFAULT_OG_IMAGE = '/og-cover.png';

export function absoluteUrl(path) {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith('/') ? '' : '/'}${path}`;
}

export function pageMetadata({
  title,
  description,
  path = '/',
  image = DEFAULT_OG_IMAGE,
  imageAlt = 'A Collab Media - Influencer marketing agency in India',
  type = 'website',
  robots = 'index, follow, max-image-preview:large',
  publishedTime,
  modifiedTime,
  authors,
}) {
  const url = /^https?:\/\//i.test(path) ? path : `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
  const imageUrl = absoluteUrl(image);
  const openGraph = {
    type,
    siteName: SITE_NAME,
    title,
    description,
    url,
    locale: 'en_IN',
    images: [{ url: imageUrl, width: 1200, height: 630, alt: imageAlt }],
  };
  if (type === 'article') {
    if (publishedTime) openGraph.publishedTime = publishedTime;
    if (modifiedTime) openGraph.modifiedTime = modifiedTime;
    if (authors?.length) openGraph.authors = authors;
  }
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    robots,
    alternates: { canonical: url },
    openGraph,
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [{ url: imageUrl, alt: imageAlt }],
    },
  };
}

export function postMetadata(post) {
  if (!post) {
    return pageMetadata({
      title: 'Article not found | A Collab Media',
      description: 'This article may have been moved or unpublished.',
      path: '/blog',
      robots: 'noindex, follow',
    });
  }
  const seo = post.seo || {};
  const canonical = seo.canonicalUrl || `${SITE_URL}/blog/${post.slug}`;
  const title = seo.metaTitle || `${post.title} | A Collab Media`;
  const description = seo.metaDescription || post.excerpt || `Read ${post.title} on the A Collab Media blog.`;
  const image = seo.ogImage || post.coverImage || DEFAULT_OG_IMAGE;
  const ogTitle = seo.ogTitle || title;
  const ogDescription = seo.ogDescription || description;
  const imageUrl = absoluteUrl(image);

  const metadata = pageMetadata({
    title,
    description,
    path: canonical,
    image,
    imageAlt: post.coverImageAlt || post.title,
    type: 'article',
    robots: seo.noIndex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large',
    publishedTime: post.publishedAt || undefined,
    modifiedTime: post.updatedAt || post.publishedAt || undefined,
    authors: [post.author || SITE_NAME],
  });

  metadata.openGraph.title = ogTitle;
  metadata.openGraph.description = ogDescription;
  metadata.openGraph.images = [{ url: imageUrl, width: 1200, height: 630, alt: post.coverImageAlt || post.title }];
  metadata.twitter.title = ogTitle;
  metadata.twitter.description = ogDescription;
  metadata.twitter.images = [{ url: imageUrl, alt: post.coverImageAlt || post.title }];

  return metadata;
}

export function buildPostJsonLd(post, faqs = []) {
  const seo = post.seo || {};
  const canonical = seo.canonicalUrl || `${SITE_URL}/blog/${post.slug}`;
  const description = seo.metaDescription || post.excerpt || `Read ${post.title} on the A Collab Media blog.`;
  const image = absoluteUrl(seo.ogImage || post.coverImage || DEFAULT_OG_IMAGE);
  const graph = [
    {
      '@type': seo.schemaType || 'BlogPosting',
      '@id': `${canonical}#article`,
      headline: post.title,
      description,
      image: [image],
      datePublished: post.publishedAt || undefined,
      dateModified: post.updatedAt || post.publishedAt || undefined,
      author: { '@type': 'Organization', name: post.author || SITE_NAME },
      publisher: {
        '@type': 'Organization',
        name: SITE_NAME,
        logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo.webp` },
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
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/blog` },
        { '@type': 'ListItem', position: 3, name: post.title, item: canonical },
      ],
    },
  ];

  if (faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${canonical}#faq`,
      mainEntity: faqs.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer },
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

export function buildCreatorJsonLd(creator) {
  const url = `${SITE_URL}/creators/${creator.slug}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfilePage',
        '@id': `${url}#profile`,
        url,
        name: `${creator.name} | A Collab Media`,
        description: creator.bio,
        inLanguage: 'en-IN',
        mainEntity: { '@id': `${url}#person` },
        isPartOf: { '@id': `${SITE_URL}/#website` },
      },
      {
        '@type': 'Person',
        '@id': `${url}#person`,
        name: creator.name,
        description: creator.bio,
        image: absoluteUrl(creator.cover),
        url,
        jobTitle: creator.niche,
        sameAs: [creator.instagramUrl],
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Creators', item: `${SITE_URL}/#creators` },
          { '@type': 'ListItem', position: 3, name: creator.name, item: url },
        ],
      },
    ],
  };
}

export function buildForBrandsJsonLd() {
  const url = `${SITE_URL}/influencer-marketing-agency-india`;
  const faqs = [
    {
      q: 'What does A Collab Media do for brands?',
      a: 'We match your brand with Indian creators for collab reels, manage the collaboration from brief to delivery, and boost the reels with paid partnership ads for more reach.',
    },
    {
      q: 'What budget do I need to start?',
      a: 'We work with barter, paid or a mix of both. Tell us your product and budget and we will suggest a creator plan that fits.',
    },
    {
      q: 'How do you choose creators?',
      a: 'We look at niche fit, content quality and real engagement, not follower count alone. Small creators with trusted audiences are welcome.',
    },
    {
      q: 'How do we start a campaign?',
      a: 'Call or WhatsApp +91 9999200004, email acollabmedia@gmail.com, or DM us on Instagram @acollabmedia.in. We will share a creator plan for your budget.',
    },
  ];
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        '@id': `${url}#service`,
        name: 'Influencer Marketing Agency in India',
        serviceType: 'Instagram influencer marketing, collab reels and paid partnership ads',
        description:
          'A Collab Media connects Indian brands with real creators for collab reels and boosts the reels with paid partnership ads.',
        url,
        areaServed: { '@type': 'Country', name: 'India' },
        provider: {
          '@type': 'Organization',
          '@id': `${SITE_URL}/#org`,
          name: SITE_NAME,
          url: `${SITE_URL}/`,
          telephone: '+91 9999200004',
          email: 'acollabmedia@gmail.com',
          sameAs: ['https://www.instagram.com/acollabmedia.in/'],
        },
      },
      {
        '@type': 'FAQPage',
        '@id': `${url}#faq`,
        mainEntity: faqs.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a },
        })),
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'For Brands', item: url },
        ],
      },
    ],
  };
}

export function buildBlogListJsonLd() {
  const description =
    'Practical influencer marketing guides for Indian brands and creators: collab reels, paid partnership ads, pricing, pitching and Instagram growth tips.';
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Blog',
        '@id': `${SITE_URL}/blog#blog`,
        name: 'A Collab Media Blog',
        url: `${SITE_URL}/blog`,
        description,
        publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
        inLanguage: 'en-IN',
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${SITE_URL}/blog#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/blog` },
        ],
      },
    ],
  };
}

export function buildSiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#org`,
        name: SITE_NAME,
        alternateName: 'Acollabmedia',
        url: `${SITE_URL}/`,
        logo: `${SITE_URL}/logo.webp`,
        email: 'acollabmedia@gmail.com',
        telephone: '+91 9999200004',
        areaServed: 'IN',
        description:
          'Instagram influencer marketing agency in India connecting brands with creators for collab reels boosted with paid partnership ads.',
        sameAs: ['https://www.instagram.com/acollabmedia.in/'],
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        publisher: { '@id': `${SITE_URL}/#org` },
        inLanguage: 'en-IN',
      },
    ],
  };
}

export function buildFaqJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'What is A Collab Media?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'A Collab Media is an Instagram influencer marketing agency in India that connects brands with creators for collab reels and boosts them with ads.',
        },
      },
      {
        '@type': 'Question',
        name: 'How can I join as a creator?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'DM us on Instagram @acollabmedia.in or email acollabmedia@gmail.com with your profile link and niche.',
        },
      },
      {
        '@type': 'Question',
        name: 'Do I need a lot of followers?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'No. We look for good content and real engagement. Small creators are welcome.',
        },
      },
      {
        '@type': 'Question',
        name: 'Is it free to join?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes. Creators never pay to join A Collab Media.',
        },
      },
      {
        '@type': 'Question',
        name: 'Will I get paid?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'It depends on the campaign. Some are paid, some are barter, and some are both. You see the details before you say yes.',
        },
      },
      {
        '@type': 'Question',
        name: 'How can brands start a campaign?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Call or WhatsApp +91 9999200004, or DM us on Instagram. We share a creator plan that fits your budget.',
        },
      },
    ],
  };
}

export function jsonLdString(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
