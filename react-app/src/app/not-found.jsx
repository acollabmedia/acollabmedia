import Image from 'next/image';
import Link from 'next/link';
import styles from './not-found.module.css';

export const metadata = {
  title: 'Page not found | A Collab Media',
  description: 'The page you are looking for could not be found. Explore A Collab Media creators, blog and brand services.',
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link href="/" aria-label="A Collab Media home">
          <Image
            src="/logo.webp"
            alt="A Collab Media logo"
            width={120}
            height={59}
            loading="eager"
            fetchPriority="low"
            decoding="async"
          />
        </Link>
      </header>
      <main className={styles.main}>
        <p className={styles.eyebrow}>404</p>
        <h1 className={styles.title}>Page not found</h1>
        <p className={styles.copy}>
          This page may have moved or no longer exists. Explore our creators, blog or brand services instead.
        </p>
        <div className={styles.actions}>
          <Link className={styles.primary} href="/">
            Back to home
          </Link>
          <Link className={styles.secondary} href="/blog">
            Read the blog
          </Link>
        </div>
      </main>
    </div>
  );
}
