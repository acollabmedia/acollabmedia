'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { creators, profileDataNote, profileDataUpdated } from '../../data/creatorsData.js';
import Footer from '../../components/layout/Footer.jsx';
import MobileNavMenu from '../../components/layout/MobileNavMenu.jsx';
import { whatsappLink } from '../../lib/contact.js';
import '../CreatorLanding/CreatorLanding.css';
import './CreatorDetail.css';

const acollalogo = '/logo.webp';

const mobileNavLinks = [
  { href: '/influencer-marketing-agency-india', label: 'For Brands' },
  { href: '/blog', label: 'Blog' },
  { href: '/#why', label: 'Why Creators' },
  { href: '/#creators', label: 'Creators' },
  { href: '/#faqs', label: 'FAQs' },
  { href: '/#results', label: 'Ready to Join?' },
];

function getReelEmbedUrl(url) {
  const match = String(url).match(/^https:\/\/(?:www\.)?instagram\.com\/(?:[\w.]+\/)?(?:reels?|p)\/([\w-]+)/);
  return match ? `https://www.instagram.com/reel/${match[1]}/embed/` : null;
}

function CountUp({ value }) {
  const text = String(value);
  const match = text.match(/^([\d,.]+)(.*)$/);
  const hasNumber = Boolean(match);
  const numericPart = match ? match[1].replace(/,/g, '') : '0';
  const target = Number.parseFloat(numericPart);
  const suffix = match ? match[2] : text;
  const usesGrouping = Boolean(match && match[1].includes(','));
  const decimals = match && match[1].includes('.') ? match[1].split('.')[1].length : 0;
  const [display, setDisplay] = useState(() => (
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? target : 0
  ));
  const ref = useRef(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || !hasNumber) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let frameId = null;
    let started = false;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting || started) return;
        started = true;
        const startTime = performance.now();
        const duration = 1400;
        const tick = (now) => {
          const progress = Math.min((now - startTime) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          setDisplay(target * eased);
          if (progress < 1) frameId = requestAnimationFrame(tick);
        };
        frameId = requestAnimationFrame(tick);
        observer.disconnect();
      });
    }, { threshold: 0.4 });
    observer.observe(element);
    return () => {
      observer.disconnect();
      if (frameId !== null) cancelAnimationFrame(frameId);
    };
  }, [target, hasNumber]);

  if (!hasNumber || Number.isNaN(target)) return value;
  const formatted = usesGrouping
    ? display.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
    : display.toFixed(decimals);
  return <span ref={ref}>{formatted}{suffix}</span>;
}

function DetailNav() {
  return (
    <nav className="lp-nav">
      <div className="lp-nav-inner">
        <Link href="/" className="lp-logo" aria-label="A Collab Media home">
          <Image
            src={acollalogo}
            alt="A Collab Media logo"
            width={120}
            height={59}
            loading="eager"
            fetchPriority="low"
            decoding="async"
            style={{ width: '120px', height: 'auto' }}
          />
        </Link>
        <div className="lp-nav-links" aria-label="Site sections">
          <Link href="/influencer-marketing-agency-india">For Brands</Link>
          <Link href="/blog">Blog</Link>
          <a href="/#why">Why Creators</a>
          <a href="/#creators">Creators</a>
          <a href="/#faqs">FAQs</a>
          <a href="/#results">Ready to Join?</a>
        </div>
        <MobileNavMenu links={mobileNavLinks} />
      </div>
    </nav>
  );
}

function CreatorDetailView({ creator }) {
  const [lightbox, setLightbox] = useState(null);
  const [copied, setCopied] = useState(false);
  const [showFloating, setShowFloating] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const rootRef = useRef(null);
  const frameRef = useRef(null);
  const railRef = useRef(null);
  const swipeStartRef = useRef(null);
  const copiedTimerRef = useRef(null);
  const gallery = creator.gallery;
  const canBrowseGallery = gallery.length > 1;
  const otherCreators = creators.filter((item) => item.slug !== creator.slug);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const items = root.querySelectorAll('.cd-reveal');
    if (!items.length) return undefined;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('cd-in');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let frame = null;
    const update = () => {
      frame = null;
      const scrollTop = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(maxScroll > 0 ? Math.min(100, (scrollTop / maxScroll) * 100) : 0);
      setShowFloating(scrollTop > 460);
    };
    const onScroll = () => {
      if (frame === null) frame = requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (lightbox === null) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setLightbox(null);
      if (event.key === 'ArrowRight') setLightbox((index) => (index + 1) % gallery.length);
      if (event.key === 'ArrowLeft') setLightbox((index) => (index - 1 + gallery.length) % gallery.length);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightbox, gallery.length]);

  useEffect(() => {
    document.body.style.overflow = lightbox !== null ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [lightbox]);

  useEffect(() => () => {
    if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
  }, []);

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${creator.name} | A Collab Media`,
          text: creator.tagline,
          url,
        });
        return;
      } catch {
        setCopied(false);
      }
    }
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      window.prompt('Copy this profile link', url);
      return;
    }
    setCopied(true);
    if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
    copiedTimerRef.current = setTimeout(() => setCopied(false), 2200);
  };

  const handleHeroMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`);
  };

  const handleTiltMove = (event) => {
    const frame = frameRef.current;
    if (!frame) return;
    const rect = frame.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    frame.style.setProperty('--ry', `${((px - 0.5) * 14).toFixed(2)}deg`);
    frame.style.setProperty('--rx', `${((0.5 - py) * 10).toFixed(2)}deg`);
    frame.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
    frame.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
  };

  const resetTilt = () => {
    const frame = frameRef.current;
    if (!frame) return;
    frame.style.setProperty('--rx', '0deg');
    frame.style.setProperty('--ry', '0deg');
  };

  const scrollRail = (direction) => {
    const rail = railRef.current;
    if (!rail) return;
    rail.scrollBy({ left: direction * Math.min(rail.clientWidth * 0.8, 460), behavior: 'smooth' });
  };

  const statItems = [
    { label: 'Followers', value: creator.stats.followers, icon: 'fa-users' },
    { label: 'Typical reel views', value: creator.stats.typicalViews, icon: 'fa-eye' },
    { label: 'Avg. of last 9 reels', value: creator.stats.avgViews, icon: 'fa-chart-line' },
    { label: 'Best reel', value: creator.stats.bestReel, icon: 'fa-bolt' },
  ];

  const inquiryLink = whatsappLink(`Hi, I want to work with ${creator.name} for my brand. My product is: `);
  const reelEmbeds = (creator.reels || []).map(getReelEmbedUrl).filter(Boolean);

  return (
    <div className="lp cd" ref={rootRef}>
      <div className="cd-progress" style={{ transform: `scaleX(${scrollProgress / 100})` }} aria-hidden="true"></div>

      <div className="lp-bg" aria-hidden="true">
        <div className="lp-bg-mesh"></div>
        <div className="lp-bg-orb orb-a"></div>
        <div className="lp-bg-orb orb-b"></div>
        <div className="lp-bg-orb orb-c"></div>
        <div className="lp-bg-grid"></div>
      </div>

      <DetailNav />

      <main className="cd-main">
        <section className="cd-hero" onMouseMove={handleHeroMove}>
          <div className="cd-hero-glow" aria-hidden="true"></div>

          <div className="cd-hero-copy">
            <nav className="cd-breadcrumb" aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <i className="fas fa-chevron-right" aria-hidden="true"></i>
              <a href="/#creators">Creators</a>
              <i className="fas fa-chevron-right" aria-hidden="true"></i>
              <span>{creator.name}</span>
            </nav>

            <div className="lp-pill">
              <span className="lp-pill-dot"></span>
              {creator.niche}
            </div>

            <h1>{creator.name}</h1>
            <p className="cd-tagline">{creator.tagline}</p>
            <p className="cd-bio">{creator.bio}</p>

            <div className="cd-meta">
              {creator.location && (
                <span><i className="fas fa-location-dot" aria-hidden="true"></i>{creator.location === 'Not listed' ? 'Location not listed' : creator.location}</span>
              )}
              <a href={creator.instagramUrl} target="_blank" rel="noopener noreferrer"><i className="fab fa-instagram" aria-hidden="true"></i>{creator.handle}</a>
              <span><i className="fas fa-calendar-check" aria-hidden="true"></i>Updated {profileDataUpdated}</span>
            </div>

            <div className="cd-hero-actions">
              <a className="cd-btn cd-btn-primary" href={inquiryLink} target="_blank" rel="noopener noreferrer">
                <i className="fab fa-whatsapp" aria-hidden="true"></i>
                Invite to campaign
              </a>
              <button type="button" className="cd-btn cd-btn-ghost" onClick={handleShare}>
                <i className={`fas ${copied ? 'fa-check' : 'fa-share-nodes'}`} aria-hidden="true"></i>
                {copied ? 'Link copied' : 'Share profile'}
              </button>
              <Link className="cd-btn cd-btn-ghost" href="/#creators">
                <i className="fas fa-arrow-left" aria-hidden="true"></i>
                All creators
              </Link>
            </div>
          </div>

          <div className="cd-hero-visual">
            <div
              className="cd-photo-frame"
              ref={frameRef}
              onMouseMove={handleTiltMove}
              onMouseLeave={resetTilt}
            >
              <Image
                src={creator.cover}
                alt={creator.imageAlt || `${creator.name}, ${creator.niche} creator`}
                fill
                preload
                loading="eager"
                fetchPriority="high"
                decoding="async"
                sizes="(max-width: 1024px) 90vw, 470px"
              />
              <div className="cd-availability">
                <span className="cd-pulse" aria-hidden="true"></span>
                A Collab Media creator
              </div>
              {/^[\d.,]/.test(String(creator.stats.bestReel)) && (
                <div className="cd-photo-badge">
                  <strong><CountUp value={creator.stats.bestReel} /></strong>
                  <span>Best performing reel</span>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="cd-stats" aria-label="Creator reach overview">
          {statItems.map((stat) => (
            <div className="cd-stat-card" key={stat.label}>
              <div className="cd-stat-icon"><i className={`fas ${stat.icon}`} aria-hidden="true"></i></div>
              <strong className={/^[\d.,]/.test(String(stat.value)) ? undefined : 'cd-stat-text'}><CountUp value={stat.value} /></strong>
              <span>{stat.label}</span>
            </div>
          ))}
        </section>

        <section className="cd-section" data-num="01">
          <div className="cd-section-head cd-reveal">
            <div className="lp-pill">Creator profile</div>
            <h2>Content, brands and <em>collab history.</em></h2>
            <p>A closer look at what {creator.name} creates, the brands on her profile, and the collaboration with A Collab Media.</p>
          </div>

          <div className="cd-insights">
            <div className="cd-panel cd-reveal">
              <h3>Content style</h3>
              {creator.contentStyle.length > 0 ? (
                <ul className="cd-content-list">
                  {creator.contentStyle.map((item) => (
                    <li key={item}>
                      <i className="fas fa-circle-check" aria-hidden="true"></i>{item}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="cd-status-note">{creator.statusNote}</p>
              )}
              {creator.contentStyle.length > 0 && creator.statusNote && (
                <p className="cd-status-note">{creator.statusNote}</p>
              )}
            </div>

            <div className="cd-panel cd-reveal" style={{ transitionDelay: '90ms' }}>
              <h3>At a glance</h3>
              <dl className="cd-fact-list">
                <div><dt>Followers</dt><dd>{creator.stats.followers}</dd></div>
                <div><dt>Posts</dt><dd>{creator.stats.posts}</dd></div>
                <div><dt>Niche</dt><dd>{creator.niche}</dd></div>
                {creator.location && (
                  <div><dt>Based in</dt><dd>{creator.location === 'Not listed' ? 'Not listed' : creator.location}</dd></div>
                )}
                <div><dt>Top reels</dt><dd>{creator.topReels.join(' · ')}</dd></div>
              </dl>

              {creator.brands.length > 0 && (
                <>
                  <h3 className="cd-panel-subtitle">Brands on profile</h3>
                  <div className="cd-chip-list">
                    {creator.brands.map((brand) => (
                      <span className="cd-chip" key={brand}>
                        <i className="fas fa-star" aria-hidden="true"></i>{brand}
                      </span>
                    ))}
                  </div>
                </>
              )}
            </div>

            <div className="cd-panel cd-panel-dark cd-reveal" style={{ transitionDelay: '180ms' }}>
              <div className="cd-panel-badge"><i className="fas fa-handshake" aria-hidden="true"></i> With A Collab Media</div>
              {creator.collab ? (
                <>
                  <h3>{creator.collab.title}</h3>
                  <p className="cd-panel-text">{creator.collab.text}</p>
                </>
              ) : (
                <>
                  <h3>Want to work with {creator.name}?</h3>
                  <p className="cd-panel-text">Tell us about your product and goal. We will check if {creator.name} is free and a good fit.</p>
                </>
              )}
              <div className="cd-response">
                <span>Profile data updated</span>
                <strong>{profileDataUpdated}</strong>
              </div>
            </div>
          </div>

          <p className="cd-data-note cd-reveal">{profileDataNote}</p>
        </section>

        {reelEmbeds.length > 0 && (
          <section className="cd-section cd-reels-section" data-num="02">
            <div className="cd-section-head cd-reveal">
              <div className="lp-pill">Reels</div>
              <h2>Watch her <em>best reels.</em></h2>
              <p>See how {creator.name} could show your product.</p>
            </div>

            <div className="cd-reels">
              {reelEmbeds.map((src, index) => (
                <iframe
                  key={src}
                  className="cd-reel"
                  src={src}
                  title={`${creator.name} reel ${index + 1}`}
                  loading="lazy"
                  allow="encrypted-media; picture-in-picture"
                  allowFullScreen
                />
              ))}
            </div>
          </section>
        )}

        {canBrowseGallery && (
          <section className="cd-section cd-gallery-section" data-num={reelEmbeds.length > 0 ? '03' : '02'}>
            <div className="cd-section-head cd-reveal">
              <div className="lp-pill">Portfolio</div>
              <h2>More from <em>{creator.name}.</em></h2>
              <p>Tap any photo to open the full-size gallery. Swipe or use the arrow keys to browse.</p>
            </div>

            <div className={`cd-gallery${gallery.length === 2 ? ' cd-gallery-duo' : ''}`}>
              {gallery.map((image, index) => (
                <button
                  type="button"
                  className="cd-shot cd-reveal"
                  key={`${creator.slug}-${index}`}
                  style={{ transitionDelay: `${Math.min(index * 70, 420)}ms` }}
                  onClick={() => setLightbox(index)}
                  aria-label={`Open photo ${index + 1} of ${gallery.length}`}
                >
                  <Image
                    src={image}
                    alt={`${creator.name}, ${creator.niche} creator, portfolio photo ${index + 1}`}
                    fill
                    loading="lazy"
                    fetchPriority="low"
                    decoding="async"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                  <span className="cd-shot-index">{String(index + 1).padStart(2, '0')}</span>
                  <span className="cd-shot-zoom"><i className="fas fa-expand" aria-hidden="true"></i></span>
                </button>
              ))}
            </div>
          </section>
        )}

        <section className="cd-section cd-more-section" data-num={reelEmbeds.length > 0 ? '04' : '03'}>
          <div className="cd-more-head cd-reveal">
            <div>
              <div className="lp-pill">More creators</div>
              <h2>Discover more <em>creator stories.</em></h2>
            </div>
            <div className="cd-more-nav">
              <button type="button" onClick={() => scrollRail(-1)} aria-label="Scroll creators left">
                <i className="fas fa-arrow-left" aria-hidden="true"></i>
              </button>
              <button type="button" onClick={() => scrollRail(1)} aria-label="Scroll creators right">
                <i className="fas fa-arrow-right" aria-hidden="true"></i>
              </button>
            </div>
          </div>

          <div className="cd-more-rail cd-reveal" ref={railRef}>
            {otherCreators.map((other) => (
              <Link
                key={other.slug}
                href={`/creators/${other.slug}`}
                className="cd-more-card"
                aria-label={`View ${other.name}'s profile`}
              >
                <Image
                  src={other.cover}
                  alt={other.imageAlt || `${other.name}, ${other.niche} creator`}
                  fill
                  loading="lazy"
                  fetchPriority="low"
                  decoding="async"
                  sizes="230px"
                />
                <div className="cd-more-overlay">
                  <strong>{other.name}</strong>
                  <span>{other.niche}</span>
                  <span className="cd-more-link">View profile <i className="fas fa-arrow-right" aria-hidden="true"></i></span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="cd-cta cd-reveal">
          <div className="lp-pill light">Ready to collaborate?</div>
          <h2>Work with {creator.name} on your next campaign.</h2>
          <p>Share your brief with A Collab Media and we will match you with {creator.name} or another creator in your niche.</p>
          <a className="cd-btn cd-btn-light" href={inquiryLink} target="_blank" rel="noopener noreferrer">
            <i className="fab fa-whatsapp" aria-hidden="true"></i>
            Start a campaign
          </a>
        </section>
      </main>

      <Footer />

      <div className={`cd-floating${showFloating && lightbox === null ? ' is-visible' : ''}`}>
        <div className="cd-floating-profile">
          <Image
            src={creator.cover}
            alt=""
            width={40}
            height={40}
            loading="lazy"
            fetchPriority="low"
            decoding="async"
          />
          <div>
            <strong>{creator.name}</strong>
            <span>{creator.niche}</span>
          </div>
        </div>
        <div className="cd-floating-actions">
          <button type="button" className="cd-floating-share" onClick={handleShare} aria-label="Share profile">
            <i className={`fas ${copied ? 'fa-check' : 'fa-share-nodes'}`} aria-hidden="true"></i>
          </button>
          <a className="cd-floating-cta" href={inquiryLink} target="_blank" rel="noopener noreferrer">
            <i className="fab fa-whatsapp" aria-hidden="true"></i>
            Invite to campaign
          </a>
        </div>
      </div>

      {lightbox !== null && (
        <div className="cd-lightbox" role="dialog" aria-modal="true" aria-label={`${creator.name} gallery`} onClick={() => setLightbox(null)}>
          <button type="button" className="cd-lightbox-close" onClick={() => setLightbox(null)} aria-label="Close gallery">
            <i className="fas fa-xmark" aria-hidden="true"></i>
          </button>
          {canBrowseGallery && (
            <button
              type="button"
              className="cd-lightbox-nav cd-lightbox-prev"
              onClick={(event) => {
                event.stopPropagation();
                setLightbox((index) => (index - 1 + gallery.length) % gallery.length);
              }}
              aria-label="Previous photo"
            >
              <i className="fas fa-chevron-left" aria-hidden="true"></i>
            </button>
          )}
          <Image
            key={lightbox}
            src={gallery[lightbox]}
            alt={`${creator.name}, ${creator.niche} creator, portfolio photo ${lightbox + 1}`}
            width={800}
            height={1100}
            loading="eager"
            fetchPriority="high"
            decoding="async"
            sizes="100vw"
            style={{ width: 'auto', height: 'auto', maxWidth: '100%', maxHeight: '100%' }}
            onClick={(event) => event.stopPropagation()}
            onPointerDown={(event) => {
              swipeStartRef.current = event.clientX;
            }}
            onPointerUp={(event) => {
              if (swipeStartRef.current === null) return;
              const delta = event.clientX - swipeStartRef.current;
              swipeStartRef.current = null;
              if (!canBrowseGallery || Math.abs(delta) < 50) return;
              setLightbox((index) => (delta < 0 ? (index + 1) % gallery.length : (index - 1 + gallery.length) % gallery.length));
            }}
            onPointerCancel={() => {
              swipeStartRef.current = null;
            }}
          />
          {canBrowseGallery && (
            <button
              type="button"
              className="cd-lightbox-nav cd-lightbox-next"
              onClick={(event) => {
                event.stopPropagation();
                setLightbox((index) => (index + 1) % gallery.length);
              }}
              aria-label="Next photo"
            >
              <i className="fas fa-chevron-right" aria-hidden="true"></i>
            </button>
          )}
          <div className="cd-lightbox-count">{lightbox + 1} / {gallery.length}</div>
        </div>
      )}
    </div>
  );
}

export default function CreatorDetail({ creator = null }) {
  if (!creator) {
    return (
      <div className="lp cd">
        <div className="lp-bg" aria-hidden="true">
          <div className="lp-bg-mesh"></div>
          <div className="lp-bg-orb orb-a"></div>
          <div className="lp-bg-orb orb-b"></div>
          <div className="lp-bg-grid"></div>
        </div>
        <DetailNav />
        <main className="cd-main">
          <section className="cd-not-found">
            <div className="lp-pill">Creator not found</div>
            <h1>This creator profile does not exist.</h1>
            <p>The profile may have moved. Explore all creators on the A Collab Media homepage.</p>
            <Link className="cd-btn cd-btn-primary" href="/#creators">
              <i className="fas fa-arrow-left" aria-hidden="true"></i>
              Back to creators
            </Link>
          </section>
        </main>
        <Footer />
      </div>
    );
  }

  return <CreatorDetailView key={creator.slug} creator={creator} />;
}
