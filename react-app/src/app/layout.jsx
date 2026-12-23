import '../index.css';
import ScrollToTop from '@/components/ScrollToTop.jsx';
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from '@/lib/seo.js';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: '%s',
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  manifest: '/site.webmanifest',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
  },
  other: {
    'msapplication-TileColor': '#0e0e69',
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0e0e69',
};

const FONT_STYLESHEET =
  'https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=Space+Grotesk:wght@400;500;600;700;800&family=Outfit:wght@300;400;500;600;700;800&display=swap';

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preload" as="style" href={FONT_STYLESHEET} />
        <link rel="stylesheet" href={FONT_STYLESHEET} />
        <link
          rel="preload"
          as="font"
          type="font/woff2"
          href="/vendor/font-awesome/webfonts/fa-solid-900.woff2"
          crossOrigin="anonymous"
        />
        <link rel="stylesheet" href="/vendor/font-awesome/css/all.css" />
      </head>
      <body>
        {children}
        <ScrollToTop />
      </body>
    </html>
  );
}
