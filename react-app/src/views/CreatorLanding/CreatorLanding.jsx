'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import HeroVideoGrid from '../../components/sections/HeroVideoGrid.jsx';
import Footer from '../../components/layout/Footer.jsx';
import MobileNavMenu from '../../components/layout/MobileNavMenu.jsx';
import { creators } from '../../data/creatorsData.js';

import './CreatorLanding.css';

const acollalogo = '/logo.webp';

const marqueeRowOne = [
  { icon: 'fa-sparkles', label: 'Beauty & Skincare' },
  { icon: 'fa-shirt', label: 'Fashion & Apparel' },
  { icon: 'fa-bag-shopping', label: 'D2C & Lifestyle' },
  { icon: 'fa-plane-departure', label: 'Travel & Stay' },
  { icon: 'fa-house', label: 'Home Decor' },
  { icon: 'fa-child-reaching', label: 'Kids Fashion' },
];

const marqueeRowTwo = [
  { icon: 'fa-rocket', label: 'Influencer Marketing Agency in India', highlight: true },
  { icon: 'fa-rectangle-ad', label: 'Paid Partnership Ads' },
  { icon: 'fa-users', label: 'Micro & Mid-size Creators' },
  { icon: 'fa-film', label: 'Collab Reels' },
  { icon: 'fa-heart', label: 'Real Engagement' },
  { icon: 'fa-wallet', label: 'Flexible Budgets' },
];

const aboutText = 'A Collab Media (Acollabmedia) is an Instagram influencer marketing agency based in India. We match brands with micro and mid-size Indian creators in beauty, skincare, fashion, travel, home decor and kids fashion. Reels are posted as collabs and boosted as paid partnership ads for more reach.';

const dotTones = ['pink', 'lime', 'violet', 'lime', 'violet', 'amber'];

const nicheFilters = ['All', 'Beauty', 'Fashion', 'Lifestyle', 'Travel', 'Home Decor', 'Motherhood', 'Kids Fashion'];

const ageFilters = [
  { value: 'all', label: 'All' },
  { value: 'kids', label: 'Kids' },
  { value: 'adult', label: 'Adults' },
];

const mobileNavLinks = [
  { href: '/influencer-marketing-agency-india', label: 'For Brands' },
  { href: '/blog', label: 'Blog' },
  { href: '#brands', label: 'Why Brands' },
  { href: '#why', label: 'Why Creators' },
  { href: '#how', label: 'How It Works' },
  { href: '#creators', label: 'Creators' },
  { href: '#faqs', label: 'FAQs' },
];

const creatorReasons = [
  {
    label: 'Payment',
    title: 'Clear payment terms',
    text: 'Payment, deliverables and timeline are agreed before work starts, so you always know what you’ll get.',
  },
  {
    label: 'Match',
    title: 'Brands that fit you',
    text: 'We only bring you brands that match your niche and style.',
  },
  {
    label: 'Growth',
    title: 'Repeat work',
    text: 'Good work brings more invites from brands and better rates over time.',
  },
];

const brandReasons = [
  {
    icon: 'fa-user-check',
    title: 'Real creators',
    text: 'We check engagement, not just followers.',
  },
  {
    icon: 'fa-chart-line',
    title: 'More reach',
    text: 'We boost creator reels with paid partnership ads.',
  },
  {
    icon: 'fa-wallet',
    title: 'Flexible budgets',
    text: 'Barter, paid or a mix — we work with what fits your brand.',
  },
  {
    icon: 'fa-headset',
    title: 'One contact',
    text: 'We manage creators, briefs and timelines for you.',
  },
];

const steps = [
  {
    n: '01',
    icon: 'fa-bullseye',
    title: 'Tell us your goal',
    desc: 'Brands share their product and budget. Creators share their profile and niche.',
  },
  {
    n: '02',
    icon: 'fa-handshake-angle',
    title: 'We match you',
    desc: 'We pick creators who fit the brand.',
  },
  {
    n: '03',
    icon: 'fa-film',
    title: 'Creators make reels',
    desc: 'Natural, honest reels with a clear brief.',
  },
  {
    n: '04',
    icon: 'fa-chart-line',
    title: 'We boost and report',
    desc: 'We boost reels with ads and share views and reach.',
  },
];

const faqs = [
  {
    q: 'What is A Collab Media?',
    a: 'A Collab Media is an Instagram influencer marketing agency in India that connects brands with creators for collab reels and boosts them with ads.',
  },
  {
    q: 'How can brands start a campaign?',
    a: 'Call or WhatsApp +91 9999200004, or DM us on Instagram. We’ll share a creator plan that fits your budget.',
  },
  {
    q: 'How many creators will I get?',
    a: 'We usually start with 2 creators who fit your product and audience. You see their profiles and say yes before any work starts.',
  },
  {
    q: 'Can I use the reels in my ads?',
    a: 'Yes, if ad rights are agreed before the shoot. We confirm this with the creator in writing.',
  },
  {
    q: 'How long does a campaign take?',
    a: 'It depends on the creators and how fast your product reaches them. We share a clear timeline before work starts.',
  },
  {
    q: 'How does payment work for brands?',
    a: 'We agree the full cost and deliverables in writing first. For paid campaigns, we take a 50% advance before work starts.',
  },
  {
    q: 'How can I join as a creator?',
    a: 'DM us on Instagram @acollabmedia.in or email acollabmedia@gmail.com with your profile link and niche.',
  },
  {
    q: 'Do I need a lot of followers?',
    a: 'No. We look for good content and real engagement. Small creators are welcome.',
  },
  {
    q: 'Is it free to join?',
    a: 'Yes. Creators never pay to join A Collab Media.',
  },
  {
    q: 'Will I get paid?',
    a: 'It depends on the campaign. Some are paid, some are barter, and some are both. You see the details before you say yes.',
  },
];

function MarqueeRow({ items, reverse }) {
  const repeated = Array(4).fill(items).flat();

  return (
    <div className="lp-niche-row">
      <div className={`lp-niche-track${reverse ? ' lp-niche-track--reverse' : ''}`}>
        {repeated.map((item, index) => {
          const tone = dotTones[index % items.length];

          return (
            <span key={`${item.label}-${index}`} className="lp-niche-item">
              {item.label}
              <span className={`lp-niche-dot lp-niche-dot--${tone}`} aria-hidden="true" />
            </span>
          );
        })}
      </div>
    </div>
  );
}

function ManifestoText({ text }) {
  const words = text.split(' ');

  return words.map((word, index) => (
    <span key={`${word}-${index}`}>
      <span className="lp-about-word" style={{ '--i': index }}>
        {word}
      </span>
      {index < words.length - 1 ? ' ' : ''}
    </span>
  ));
}

export default function CreatorLanding() {
  const observerRef = useRef(null);
  const [activeNiche, setActiveNiche] = useState('All');
  const [activeAge, setActiveAge] = useState('all');

  const filteredCreators = creators.filter((creator) => {
    const matchesNiche = activeNiche === 'All' || (creator.categories || []).includes(activeNiche);
    const matchesAge = activeAge === 'all' || creator.ageGroup === activeAge;
    return matchesNiche && matchesAge;
  });

  const clearFilters = () => {
    setActiveNiche('All');
    setActiveAge('all');
  };

  useEffect(() => {
    observerRef.current = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add('in')),
      { threshold: 0.12 }
    );

    document.querySelectorAll('.reveal').forEach((element) => observerRef.current.observe(element));

    return () => {
      observerRef.current?.disconnect();
    };
  }, []);

  return (
    <>
      <div className="lp lp-home">
        <div className="lp-bg" aria-hidden="true">
          <div className="lp-bg-mesh"></div>
          <div className="lp-bg-orb orb-a"></div>
          <div className="lp-bg-orb orb-b"></div>
          <div className="lp-bg-orb orb-c"></div>
          <div className="lp-bg-grid"></div>
        </div>

        <nav className="lp-nav">
          <div className="lp-nav-inner">
            <a href="#top" className="lp-logo" aria-label="Back to top">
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
            </a>
            <div className="lp-nav-links" aria-label="Landing page sections">
              <Link href="/influencer-marketing-agency-india">For Brands</Link>
              <Link href="/blog">Blog</Link>
              <a href="#brands">Why Brands</a>
              <a href="#why">Why Creators</a>
              <a href="#how">How It Works</a>
              <a href="#creators">Creators</a>
              <a href="#faqs">FAQs</a>
            </div>
            <MobileNavMenu links={mobileNavLinks} />
          </div>
        </nav>

        <main id="main-content">
        <section className="lp-hero" id="top">
          <HeroVideoGrid />
        </section>

        <section className="lp-niche-slider" aria-label="What we cover">
          <div className="lp-niche-rows" aria-hidden="true">
            <MarqueeRow items={marqueeRowOne} />
            <MarqueeRow items={marqueeRowTwo} reverse />
          </div>
        </section>

        <section id="about" className="lp-section lp-about-section reveal" aria-labelledby="about-title">
          <div className="lp-about-stage">
            <span className="lp-about-blob lp-about-blob--a" aria-hidden="true"></span>
            <span className="lp-about-blob lp-about-blob--b" aria-hidden="true"></span>
            <span className="lp-about-dots" aria-hidden="true"></span>
            <i className="fas fa-asterisk lp-about-burst lp-about-burst--one" aria-hidden="true"></i>
            <i className="fas fa-asterisk lp-about-burst lp-about-burst--two" aria-hidden="true"></i>
            <div className="lp-about-head">
              <div className="lp-pill lp-about-pill">About A Collab Media</div>
              <h2 id="about-title">What is <em>A Collab Media?</em></h2>
            </div>
            <div className="lp-about-note">
              <p>
                <ManifestoText text={aboutText} />
              </p>
            </div>
          </div>
        </section>

        <section id="brands" className="lp-section lp-section-alt" data-num="01">
          <div className="lp-section-head reveal">
            <div className="lp-pill">For brands</div>
            <h2>Why brands choose <em>A Collab Media</em></h2>
          </div>

          <div className="lp-reasons reveal">
            {brandReasons.map((reason) => (
              <article className="lp-reason-card" key={reason.title}>
                <div className="lp-reason-icon">
                  <i className={`fas ${reason.icon}`} aria-hidden="true"></i>
                </div>
                <h3>{reason.title}</h3>
                <p>{reason.text}</p>
              </article>
            ))}
          </div>

          <div className="lp-section-cta reveal">
            <Link className="lp-cta-primary" href="/influencer-marketing-agency-india">
              See how it works for brands <i className="fas fa-arrow-right" aria-hidden="true"></i>
            </Link>
          </div>
        </section>

        <section id="why" className="lp-section" data-num="02">
          <div className="lp-section-head reveal">
            <div className="lp-pill">Why creators choose us</div>
            <h2>Why creators choose <em>A Collab Media</em></h2>
          </div>

          <div className="lp-bento reveal">
            {creatorReasons.map((reason, index) => (
              <div
                className={`lp-bento-card${index === 0 ? ' bento-dark' : index === 2 ? ' bento-glass' : ''}`}
                key={reason.title}
              >
                <div className="bento-label">{reason.label}</div>
                <h3>{reason.title}</h3>
                <p>{reason.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="how" className="lp-section" data-num="03">
          <div className="lp-section-head reveal">
            <div className="lp-pill">The process</div>
            <h2>How it <em>works</em></h2>
            <p>From first brief to boosted reels in four simple steps.</p>
          </div>

          <div className="lp-steps reveal">
            {steps.map((step, index) => (
              <div className="lp-step-card" key={step.n} style={{ '--di': index }}>
                <div className="lp-step-n">{step.n}</div>
                <div className="lp-step-icon"><i className={`fas ${step.icon}`} aria-hidden="true"></i></div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="creators" className="lp-section" data-num="04">
          <div className="lp-section-head reveal">
            <div className="lp-pill">Creator stories</div>
            <h2>Creator highlights <em>made for collaboration.</em></h2>
          </div>

          <div className="lp-creator-filters reveal" role="group" aria-label="Filter creators">
            <div className="lp-filter-group">
              <span className="lp-filter-label">Niche</span>
              <div className="lp-filter-chips">
                {nicheFilters.map((niche) => (
                  <button
                    type="button"
                    key={niche}
                    className={`lp-filter-chip${activeNiche === niche ? ' is-active' : ''}`}
                    aria-pressed={activeNiche === niche}
                    onClick={() => setActiveNiche(niche)}
                  >
                    {niche}
                  </button>
                ))}
              </div>
            </div>

            <div className="lp-filter-group">
              <span className="lp-filter-label">Age</span>
              <div className="lp-filter-chips">
                {ageFilters.map((age) => (
                  <button
                    type="button"
                    key={age.value}
                    className={`lp-filter-chip${activeAge === age.value ? ' is-active' : ''}`}
                    aria-pressed={activeAge === age.value}
                    onClick={() => setActiveAge(age.value)}
                  >
                    {age.label}
                  </button>
                ))}
              </div>
            </div>

            <p className="lp-filter-count" aria-live="polite">
              Showing <strong>{filteredCreators.length}</strong> of {creators.length} creators
            </p>
          </div>

          <div className={`lp-creators reveal${filteredCreators.length === 0 ? ' lp-creators-filter-empty' : ''}`}>
            {filteredCreators.length > 0 ? (
              filteredCreators.map((creator, index) => (
                <Link
                  href={`/creators/${creator.slug}`}
                  className={`lp-creator-card lp-creator-card-${(index % 4) + 1}`}
                  key={creator.slug}
                  style={{ '--di': index }}
                  aria-label={`View ${creator.name}'s profile`}
                >
                  <div className="lp-creator-img">
                    <Image
                      src={creator.cover}
                      alt={creator.imageAlt || `${creator.name}, ${creator.niche} creator`}
                      fill
                      loading="lazy"
                      fetchPriority="low"
                      decoding="async"
                      sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 30vw"
                    />
                    <div className="lp-creator-overlay">
                      <strong>{creator.name}</strong>
                      <span>{creator.cardLine || creator.niche}</span>
                      <span className="lp-creator-view">View profile <i className="fas fa-arrow-right" aria-hidden="true"></i></span>
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              <div className="lp-creators-empty">
                <i className="fas fa-user-slash" aria-hidden="true"></i>
                <strong>No creators in this mix yet.</strong>
                <p>Try another niche or age group.</p>
                <button type="button" className="lp-filter-chip" onClick={clearFilters}>Clear filters</button>
              </div>
            )}
            <div className="lp-creator-join">
              <div className="lp-join-inner">
                <i className="fas fa-plus-circle" aria-hidden="true"></i>
                <p>Your profile could be here.</p>
                <a href="#results" className="lp-join-btn">Apply as Creator</a>
              </div>
            </div>
          </div>
        </section>

        <section id="faqs" className="lp-section lp-faq-section" data-num="05">
          <div className="lp-section-head reveal">
            <div className="lp-pill">FAQs</div>
            <h2>Frequently asked <em>questions</em></h2>
          </div>

          <div className="lp-faq reveal">
            {faqs.map((faq) => (
              <details className="lp-faq-item" key={faq.q}>
                <summary>
                  <span>{faq.q}</span>
                  <i className="fas fa-plus" aria-hidden="true"></i>
                </summary>
                <p>{faq.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section id="results" className="lp-final-cta" data-num="06">
          <div className="lp-cta-inner reveal">
            <div className="lp-cta-bg-orb"></div>
            <div className="lp-pill light">Ready to join?</div>
            <h2>Ready to join A Collab Media?</h2>
            <p>Brands: start a campaign with real Indian creators. Creators: join our network and get matched with brands.</p>

            <div className="lp-cta-actions">
              <a
                className="lp-cta-action lp-cta-whatsapp"
                href="https://wa.me/919999200004"
                target="_blank"
                rel="noopener noreferrer"
              >
                <i className="fab fa-whatsapp" aria-hidden="true"></i>
                WhatsApp Us
              </a>
              <a
                className="lp-cta-action"
                href="https://www.instagram.com/acollabmedia.in/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <i className="fab fa-instagram" aria-hidden="true"></i>
                DM on Instagram
              </a>
              <a className="lp-cta-action" href="mailto:acollabmedia@gmail.com">
                <i className="fas fa-envelope" aria-hidden="true"></i>
                Email Us
              </a>
            </div>
          </div>
        </section>
        </main>

        <Footer />
      </div>
    </>
  );
}
