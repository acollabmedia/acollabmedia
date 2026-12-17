import { useEffect, useRef, useState } from 'react';
import HeroVideoGrid from '../../components/sections/HeroVideoGrid.jsx';
import Footer from '../../components/layout/Footer.jsx';
import acollalogo from '../../assets/acollalogo.png';

import './CreatorLanding.css';

const earningsSeries = [
  { label: 'Mon', value: 52, amount: '₹8.4K' },
  { label: 'Tue', value: 66, amount: '₹9.8K' },
  { label: 'Wed', value: 38, amount: '₹6.2K' },
  { label: 'Thu', value: 74, amount: '₹10.9K' },
  { label: 'Fri', value: 58, amount: '₹8.7K' },
  { label: 'Sat', value: 77, amount: '₹11.6K' },
  { label: 'Sun', value: 61, amount: '₹9.2K' },
];

const creatorStories = [
  { name: 'Jiya Kapoor', image: '/images/jiya.jpg', niche: 'Travel Creator' },
  { name: 'Sample Creator 01', initials: '01', niche: 'Lifestyle & Beauty' },
  { name: 'Sample Creator 02', initials: '02', niche: 'Fitness & Wellness' },
];

export default function CreatorLanding() {
  const observerRef = useRef(null);
  const earningsCardRef = useRef(null);
  const chartRef = useRef(null);
  const mosaicRef = useRef(null);
  const [activePoint, setActivePoint] = useState(earningsSeries.length - 1);

  useEffect(() => {
    observerRef.current = new IntersectionObserver(
      entries => entries.forEach(entry => entry.isIntersecting && entry.target.classList.add('in')),
      { threshold: 0.12 }
    );

    document.querySelectorAll('.reveal').forEach(element => observerRef.current.observe(element));

    function handleGlobalScroll() {
      if (mosaicRef.current) {
        mosaicRef.current.style.setProperty('--scroll-y', `${window.scrollY}px`);
      }
    }

    window.addEventListener('scroll', handleGlobalScroll, { passive: true });
    handleGlobalScroll();

    return () => {
      observerRef.current?.disconnect();
      window.removeEventListener('scroll', handleGlobalScroll);
    };
  }, []);

  function handleCardMove(event) {
    const card = earningsCardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    const rotateY = (px - 0.5) * 10;
    const rotateX = (0.5 - py) * 8;

    card.style.setProperty('--card-rx', `${rotateX.toFixed(2)}deg`);
    card.style.setProperty('--card-ry', `${rotateY.toFixed(2)}deg`);
  }

  function resetCardMove() {
    const card = earningsCardRef.current;
    if (!card) return;
    card.style.setProperty('--card-rx', '0deg');
    card.style.setProperty('--card-ry', '0deg');
  }

  function updateCursorPosition(index, width) {
    const chart = chartRef.current;
    if (!chart) return;
    const x = (width / earningsSeries.length) * (index + 0.5);
    chart.style.setProperty('--cursor-x', `${x}px`);
  }

  function handleCanvasMove(event) {
    const chart = chartRef.current;
    if (!chart) return;

    const rect = chart.getBoundingClientRect();
    const x = Math.max(0, Math.min(event.clientX - rect.left, rect.width));
    const progress = rect.width === 0 ? 0 : x / rect.width;
    const index = Math.min(earningsSeries.length - 1, Math.floor(progress * earningsSeries.length));

    chart.style.setProperty('--cursor-x', `${x}px`);
    setActivePoint(index);
  }

  function resetCanvasMove() {
    const chart = chartRef.current;
    if (!chart) return;
    updateCursorPosition(activePoint, chart.clientWidth || 0);
  }

  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;
    updateCursorPosition(activePoint, chart.clientWidth || 0);
  }, [activePoint]);

  return (
    <>
      <div className="lp">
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
              <img src={acollalogo} alt="ACollab Logo" style={{ width: '120px' }} />
            </a>
            <div className="lp-nav-links" aria-label="Landing page sections">
              <a href="#why">Why Join</a>
              <a href="#how">How It Works</a>
              <a href="#results">Ready to Join?</a>
            </div>
          </div>
        </nav>

        <section className="lp-hero" id="top">
          {/* Hero Video Grid */}
          <HeroVideoGrid />
        </section>

        {/* ── BRAND PARTNERSHIPS COMING SOON STRIP ── */}
        <div className="lp-brand-mosaic lp-strip-clean" ref={mosaicRef}>
          {[
            [
              { icon: 'fa-sparkles', label: 'Beauty & Skincare' },
              { icon: 'fa-mobile-screen-button', label: 'Tech & Gadgets' },
              { icon: 'fa-shirt', label: 'Fashion & Apparel' },
              { icon: 'fa-utensils', label: 'Food & Beverage' },
              { icon: 'fa-dumbbell', label: 'Fitness & Wellness' },
              { icon: 'fa-bag-shopping', label: 'D2C & Lifestyle' },
              { icon: 'fa-plane-departure', label: 'Travel & Stay' },
              { icon: 'fa-wallet', label: 'Fintech & Apps' },
            ],
            [
              { icon: 'fa-rocket', label: 'Brand Collaborations Coming Soon', highlight: true },
              { icon: 'fa-shield-halved', label: '100% Escrow Protected' },
              { icon: 'fa-bolt', label: 'Direct Brand Briefs' },
              { icon: 'fa-circle-check', label: 'Verified Campaigns' },
              { icon: 'fa-indian-rupee-sign', label: 'Fast Creator Payouts' },
              { icon: 'fa-wand-magic-sparkles', label: 'Zero Agency Fees' },
            ],
          ].map((items, rowIndex) => {
            const repeated = Array(4).fill(items).flat();
            return (
              <div className="lp-strip-row" key={rowIndex}>
                <div className={`lp-strip-track ${rowIndex === 1 ? 'lp-strip-track--reverse' : ''}`}>
                  {repeated.map((item, i) => (
                    <span
                      key={`${rowIndex}-${i}`}
                      className={`lp-strip-pill${item.highlight ? ' lp-strip-pill--accent' : ''}`}
                    >
                      <i className={`fas ${item.icon}`} aria-hidden="true" />
                      {item.label}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <section className="lp-stats reveal">
          {[
            { value: '25+', label: 'Active creators' },
            { value: '120+', label: 'Brand campaigns' },
            { value: '₹80K+', label: 'Creator payouts' },
            { value: '24 hrs', label: 'Avg. first match' },
          ].map(stat => (
            <div className="lp-stat" key={stat.label}>
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </div>
          ))}
        </section>

        <section id="why" className="lp-section">
          <div className="lp-section-head reveal">
            <div className="lp-pill">Why creators choose us</div>
            <h2>A marketplace designed around <em>creator success.</em></h2>
            <p>We did not bolt on creator features. We built from the ground up to solve the exact friction points creators face when working with brands.</p>
          </div>

          <div className="lp-bento reveal">
            <div className="lp-bento-card bento-span2 bento-dark">
              <div className="bento-label">Discovery</div>
              <h3>Get shortlisted. Not ignored.</h3>
              <p>Your profile is built for campaign hiring. Brands filter by niche, audience quality, content style, and past performance - not follower count alone.</p>
              <div className="lp-feature-tags">
                <span>Niche filter</span><span>Audience quality</span><span>UGC-ready</span>
              </div>
            </div>

            <div className="lp-bento-card bento-highlight">
              <div className="bento-label">Trust</div>
              <h3>Secure escrow. Always paid.</h3>
              <p>Brand funds are locked before work begins. You get paid automatically after content approval.</p>
              <div className="lp-shield">
                <i className="fas fa-shield-halved"></i>
              </div>
            </div>

            <div className="lp-bento-card">
              <div className="bento-label">Clarity</div>
              <h3>Know terms before you say yes.</h3>
              <p>Budget, deliverables, timeline, and revision expectations are visible before you commit to any campaign.</p>
            </div>

            <div className="lp-bento-card">
              <div className="bento-label">Speed</div>
              <h3>From match to payout in one flow.</h3>
              <p>No scattered DMs or missed emails. Everything lives in one workspace - brief, revisions, approval, payment.</p>
            </div>

            <div className="lp-bento-card bento-glass">
              <div className="bento-label">Growth</div>
              <h3>Build repeat brand revenue.</h3>
              <p>Strong delivery earns you direct re-invites from brands. The platform rewards loyalty with better rates over time.</p>
              <div className="lp-growth-line">
                <svg viewBox="0 0 200 60" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M0 55 Q40 50 60 35 T120 20 T200 5" stroke="url(#grad)" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                  <defs>
                    <linearGradient id="grad" x1="0" y1="0" x2="200" y2="0" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#2563eb" />
                      <stop offset="1" stopColor="#7c3aed" />
                    </linearGradient>
                  </defs>
                  <circle cx="200" cy="5" r="4" fill="#7c3aed" />
                </svg>
              </div>
            </div>
          </div>
        </section>
        <section id="how" className="lp-section lp-section-alt">
          <div className="lp-section-head reveal">
            <div className="lp-pill">The process</div>
            <h2>From profile to payout in <em>4 simple steps.</em></h2>
          </div>

          <div className="lp-steps reveal">
            {[
              {
                n: '01', icon: 'fa-user-circle', title: 'Build your creator profile',
                desc: 'Add your niche, audience quality, content strengths, and the kinds of campaigns you want to work on.',
              },
              {
                n: '02', icon: 'fa-bullseye', title: 'Get matched to campaigns',
                desc: 'Get shortlisted for relevant briefs instead of wasting time pitching random brands manually.',
              },
              {
                n: '03', icon: 'fa-film', title: 'Create with clear expectations',
                desc: 'See the brief, review deliverables, and track approvals in a cleaner workflow from start to finish.',
              },
              {
                n: '04', icon: 'fa-wallet', title: 'Get paid and grow repeat income',
                desc: 'Funds unlock instantly after approval. Strong delivery earns you better rates and direct re-invites.',
              },
            ].map((step, index) => (
              <div className="lp-step-card" key={step.n} style={{ '--di': index }}>
                <div className="lp-step-n">{step.n}</div>
                <div className="lp-step-icon"><i className={`fas ${step.icon}`}></i></div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="lp-section">
          <div className="lp-section-head reveal">
            <div className="lp-pill">Creator stories</div>
            <h2>Creator highlights. <em>Made for collaboration.</em></h2>
          </div>

          <div className="lp-creators reveal">
            {creatorStories.map((creator, index) => (
              <div className={`lp-creator-card lp-creator-card-${index + 1}`} key={creator.name} style={{ '--di': index }}>
                <div className="lp-creator-img">
                  {creator.image ? (
                    <img src={creator.image} alt={creator.name} />
                  ) : (
                    <div className="lp-creator-placeholder" aria-hidden="true">
                      <span>{creator.initials}</span>
                    </div>
                  )}
                  <div className="lp-creator-overlay">
                    <strong>{creator.name}</strong>
                    <span>{creator.niche}</span>
                  </div>
                </div>
              </div>
            ))}
            <div className="lp-creator-join">
              <div className="lp-join-inner">
                <i className="fas fa-plus-circle"></i>
                <p>Your profile could be here.</p>
                {/* <button onClick={() => openAuthModal('creator')}>Apply Now</button> */}
              </div>
            </div>
          </div>
        </section>

        <section id="results" className="lp-final-cta">
          <div className="lp-cta-inner reveal">
            <div className="lp-cta-bg-orb"></div>
            <div className="lp-pill light">Ready to join?</div>
            <h2>Explore the creator and brand experience.</h2>
            <p>See how creators can showcase their work and brands can find the right collaborators.</p>

            <div className="lp-cta-cards">
              <div className="lp-path-card creator-path">
                <div className="lp-path-top">
                  <div className="lp-path-icon creator-icon"><i className="fas fa-camera"></i></div>
                  <i className="fas fa-chevron-right lp-path-arrow"></i>
                </div>
                <strong>For Creators</strong>
                <span>Profiles designed to help brands discover your work</span>
              </div>

              <div className="lp-path-card brand-path">
                <div className="lp-path-top">
                  <div className="lp-path-icon brand-icon"><i className="fas fa-building"></i></div>
                  <i className="fas fa-chevron-right lp-path-arrow"></i>
                </div>
                <strong>For Brands</strong>
                <span>Campaign tools to find creators who fit your brief</span>
              </div>
            </div>

            <p className="lp-legal">More creator and brand features coming soon.</p>
          </div>
        </section>

        <Footer />
      </div></>
  );
}

