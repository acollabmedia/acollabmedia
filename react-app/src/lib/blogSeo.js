export function slugify(value) {
  return String(value || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/['"]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90);
}

export function countWords(markdown) {
  const plain = String(markdown || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_~-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!plain) return 0;
  return plain.split(' ').filter(Boolean).length;
}

export function estimateReadingTime(wordCount) {
  return Math.max(1, Math.ceil(wordCount / 200));
}

export function analyzePostSeo(post) {
  const seo = post?.seo || {};
  const title = String(post?.title || '').trim();
  const metaTitle = String(seo.metaTitle || (title ? `${title} | A Collab Media` : '')).trim();
  const metaDescription = String(seo.metaDescription || post?.excerpt || '').trim();
  const focusKeyword = String(seo.focusKeyword || '').trim();
  const keyword = focusKeyword.toLowerCase();
  const slug = String(post?.slug || '').trim().toLowerCase();
  const content = String(post?.content || '').toLowerCase();
  const words = countWords(post?.content || '');

  const checks = [
    {
      id: 'title',
      label: 'Post title is set',
      pass: title.length > 0,
      detail: title.length > 0 ? `${title.length} chars` : 'Required',
    },
    {
      id: 'slug',
      label: 'URL slug is set',
      pass: slug.length > 0,
      detail: slug || 'Required',
    },
    {
      id: 'excerpt',
      label: 'Excerpt is set',
      pass: String(post?.excerpt || '').trim().length > 0,
      detail: `${String(post?.excerpt || '').trim().length} chars`,
    },
    {
      id: 'metaTitle',
      label: 'Meta title is 30–60 characters',
      pass: metaTitle.length >= 30 && metaTitle.length <= 60,
      detail: `${metaTitle.length}/60`,
    },
    {
      id: 'metaDescription',
      label: 'Meta description is 120–160 characters',
      pass: metaDescription.length >= 120 && metaDescription.length <= 160,
      detail: `${metaDescription.length}/160`,
    },
    {
      id: 'focusKeyword',
      label: 'Focus keyword is set',
      pass: keyword.length > 0,
      detail: focusKeyword || 'Add a keyword',
    },
    {
      id: 'keywordTitle',
      label: 'Focus keyword in meta title',
      pass: Boolean(keyword) && metaTitle.toLowerCase().includes(keyword),
      detail: keyword ? 'Check title' : 'Set keyword first',
    },
    {
      id: 'keywordDescription',
      label: 'Focus keyword in meta description',
      pass: Boolean(keyword) && metaDescription.toLowerCase().includes(keyword),
      detail: keyword ? 'Check description' : 'Set keyword first',
    },
    {
      id: 'keywordSlug',
      label: 'Focus keyword in URL slug',
      pass: Boolean(keyword) && slug.includes(keyword.replace(/\s+/g, '-')),
      detail: keyword ? 'Check slug' : 'Set keyword first',
    },
    {
      id: 'keywordContent',
      label: 'Focus keyword in content',
      pass: Boolean(keyword) && content.includes(keyword),
      detail: keyword ? 'Check content' : 'Set keyword first',
    },
    {
      id: 'contentLength',
      label: 'Content has 300+ words',
      pass: words >= 300,
      detail: `${words} words`,
    },
    {
      id: 'coverAlt',
      label: 'Cover image alt text is set',
      pass: String(post?.coverImageAlt || '').trim().length > 0,
      detail: post?.coverImageAlt ? 'Alt text added' : 'Missing alt text',
    },
  ];

  const passed = checks.filter((check) => check.pass).length;
  return {
    checks,
    passed,
    total: checks.length,
    score: Math.round((passed / checks.length) * 100),
    wordCount: words,
    readingTime: estimateReadingTime(words),
  };
}

export function formatDateTimeLocal(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}
