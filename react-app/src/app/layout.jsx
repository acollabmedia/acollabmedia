import { Outfit, Space_Grotesk, Syne } from 'next/font/google';
import '../index.css';
import ScrollToTop from '@/components/ScrollToTop.jsx';
import SmoothScroll from '@/components/SmoothScroll.jsx';
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from '@/lib/seo.js';

const syne = Syne({
  subsets: ['latin'],
  weight: ['700', '800'],
  variable: '--font-syne',
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-outfit',
  display: 'swap',
});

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
      { url: '/favicon-48x48.png', sizes: '48x48', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
    ],
    shortcut: ['/favicon.ico'],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
  },
  other: {
    'msapplication-TileColor': '#0e0e69',
    'msapplication-TileImage': '/android-chrome-192x192.png',
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0e0e69',
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en-IN"
      className={`${syne.variable} ${spaceGrotesk.variable} ${outfit.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <link
          rel="preload"
          as="font"
          type="font/woff2"
          href="/vendor/font-awesome/webfonts/fa-solid-900.woff2"
          crossOrigin="anonymous"
        />
        <link rel="stylesheet" href="/vendor/font-awesome/css/all.css" />
      </head>
      <body suppressHydrationWarning>
        {children}
        <SmoothScroll />
        <ScrollToTop />
      </body>
    </html>
  );
}
