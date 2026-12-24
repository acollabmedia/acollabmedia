# A Collab Media

Next.js App Router website for A Collab Media, converting the original React/Vite marketing site and Express blog API into a single Next.js application.

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Copy `.env.example` to `.env.local` and fill in your MongoDB connection string and admin password. `SITE_URL` and optional Firebase client values can also be configured there.

3. Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Scripts

```bash
npm run dev     # start the Next.js development server
npm run build   # create an optimized production build
npm run start   # serve the production build
npm run lint    # run ESLint
```

## Routes

- `/` – creator landing page
- `/creators/[slug]` – creator profiles
- `/influencer-marketing-agency-india` – brand landing page
- `/blog` – blog listing with search and category filters
- `/blog/[slug]` – blog article
- `/admin/blog` – blog admin dashboard (password protected)
- `/admin/blog/analytics` – blog views and clicks analytics
- `/admin/blog/new` – create a post
- `/admin/blog/edit/[id]` – edit a post

## API Routes

- `GET /api/health`
- `GET /api/posts`
- `GET /api/posts/[slug]`
- `POST /api/admin/login`
- `GET /api/admin/me`
- `GET|POST /api/admin/posts`
- `GET|PUT|DELETE /api/admin/posts/[id]`
- `GET /api/admin/analytics?days=30`
- `POST /api/blog-analytics`
- `POST /api/admin/upload`
- `GET /api/media/[id]`
- `GET /api/sitemap.xml`

`sitemap.xml` is also generated from the App Router sitemap metadata route.
