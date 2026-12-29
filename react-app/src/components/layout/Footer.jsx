import Image from 'next/image';
import Link from 'next/link';

const acollalogo = '/logo.webp';

const socialLinks = [
  {
    label: 'Instagram',
    icon: 'fa-instagram',
    href: 'https://www.instagram.com/acollabmedia.in/',
  },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-copy">
            <Link href="/" className="brand">
              <Image
                src={acollalogo}
                alt="A Collab Media logo"
                width={120}
                height={59}
                loading="lazy"
                fetchPriority="low"
                decoding="async"
                style={{ height: 'auto', width: '120px' }}
              />
            </Link>
            <p style={{ marginTop: '18px' }}>
              A Collab Media – Influencer marketing agency in India
            </p>
            <p className="footer-follow">Follow us:</p>
            <div className="footer-socials">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  className="footer-social-link"
                  target={social.href.startsWith('http') ? '_blank' : undefined}
                  rel={social.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                  aria-label={social.label}
                >
                  <i className={`fab ${social.icon}`} aria-hidden="true"></i>
                  {social.label}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="footer-title">Links</h3>
            <div className="footer-links">
              <Link href="/">Home</Link>
              <Link href="/influencer-marketing-agency-india">For Brands</Link>
              <Link href="/blog">Blog</Link>
              <Link href="/#creators">Creators</Link>
              <Link href="/#faqs">FAQs</Link>
            </div>
          </div>

          <div>
            <h3 className="footer-title">Contact</h3>
            <div className="footer-links">
              <span>
                Email: <a href="mailto:acollabmedia@gmail.com">acollabmedia@gmail.com</a>
              </span>
              <span>
                Phone: <a href="tel:+919999200004">+91 9999200004</a>
              </span>
              <span>
                Instagram: <a href="https://www.instagram.com/acollabmedia.in/" target="_blank" rel="noopener noreferrer">@acollabmedia.in</a>
              </span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="footer-note">© {year} A Collab Media. All rights reserved.</div>
          <div className="footer-note">Influencer marketing agency in India</div>
        </div>

        <span className="footer-wordmark" aria-hidden="true">A Collab Media</span>
      </div>
    </footer>
  );
}
