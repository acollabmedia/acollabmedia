import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Footer from '../../components/layout/Footer.jsx';
import acollalogo from '../../assets/acollalogo.png';
import '../CreatorLanding/CreatorLanding.css';
import './ForBrandsPage.css';

const reasons = [
  {
    icon: 'fa-user-check',
    title: 'Real creators',
    text: 'We check engagement, not just followers. We match your brand with micro and mid-size Indian creators whose audience actually trusts them.',
  },
  {
    icon: 'fa-chart-line',
    title: 'More reach',
    text: 'We boost creator reels with paid partnership ads, so your product reaches more buyers beyond the creator’s organic audience.',
  },
  {
    icon: 'fa-wallet',
    title: 'Flexible budgets',
    text: 'Barter, paid or a mix — we shape the collaboration around your budget and campaign goals.',
  },
  {
    icon: 'fa-headset',
    title: 'One contact',
    text: 'We manage creators, briefs, timelines and approvals for you, so you have one point of contact from start to finish.',
  },
];

const steps = [
  {
    n: '01',
    icon: 'fa-bullseye',
    title: 'Tell us your goal',
    desc: 'Share your product, budget and what you want the campaign to achieve.',
  },
  {
    n: '02',
    icon: 'fa-handshake-angle',
    title: 'We match you',
    desc: 'We shortlist creators who fit your niche, audience and budget.',
  },
  {
    n: '03',
    icon: 'fa-film',
    title: 'Creators make reels',
    desc: 'Natural, honest collab reels with a clear brief and agreed deliverables.',
  },
  {
    n: '04',
    icon: 'fa-chart-line',
    title: 'We boost and report',
    desc: 'We boost the reels with paid partnership ads and share views and reach.',
  },
];

const niches = [
  { icon: 'fa-sparkles', label: 'Beauty & Skincare' },
  { icon: 'fa-shirt', label: 'Fashion & Lifestyle' },
  { icon: 'fa-dumbbell', label: 'Fitness & Wellness' },
  { icon: 'fa-plane-departure', label: 'Travel & Hospitality' },
  { icon: 'fa-house', label: 'Home Decor' },
  { icon: 'fa-child-reaching', label: 'Kids Fashion' },
  { icon: 'fa-bag-shopping', label: 'D2C & Lifestyle' },
  { icon: 'fa-utensils', label: 'Food & Beverage' },
];

const deliverables = [
  {
    icon: 'fa-list-check',
    title: 'Creator shortlist',
    text: 'A curated list of creators matched to your niche, budget and campaign objective.',
  },
  {
    icon: 'fa-film',
    title: 'Collab reels',
    text: 'Creator-made reels that show your product naturally and honestly.',
  },
  {
    icon: 'fa-rectangle-ad',
    title: 'Paid partnership ads',
    text: 'We boost the best-performing reels as ads to reach more of your target buyers.',
  },
  {
    icon: 'fa-chart-simple',
    title: 'Campaign report',
    text: 'A clear summary of views, reach and delivery after the campaign goes live.',
  },
];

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

export default function ForBrandsPage() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add('in')),
      { threshold: 0.12 }
    );

    document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const previousTitle = document.title;
    const canonical = document.querySelector('link[rel="canonical"]');
    const previousCanonical = canonical?.getAttribute('href');
    const metaDescription = document.querySelector('meta[name="description"]');
    const previousDescription = metaDescription?.getAttribute('content');

    document.title = 'For Brands | Influencer Marketing Agency in India | A Collab Media';
    canonical?.setAttribute('href', `${window.location.origin}/influencer-marketing-agency-india/`);
    metaDescription?.setAttribute(
      'content',
      'A Collab Media is an Instagram influencer marketing agency in India. We connect brands with real creators for collab reels and boost them with ads for more reach.'
    );

    return () => {
      document.title = previousTitle;
      if (canonical && previousCanonical) canonical.setAttribute('href', previousCanonical);
      if (metaDescription && previousDescription) metaDescription.setAttribute('content', previousDescription);
    };
  }, []);

  return (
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
          <Link to="/" className="lp-logo" aria-label="A Collab Media home">
            <img src={acollalogo} alt="A Collab Media logo" style={{ width: '120px' }} />
          </Link>
          <div className="lp-nav-links" aria-label="For Brands page sections">
            <Link to="/">Home</Link>
            <Link to="/blog">Blog</Link>
            <a href="#why-brands">Why Brands</a>
            <a href="#process">How It Works</a>
            <a href="#brand-faqs">FAQs</a>
            <a href="#results">Start a Campaign</a>
          </div>
        </div>
      </nav>

      <main className="fb-main">
        <section className="fb-hero">
          <div className="fb-hero-copy">
            <nav className="fb-breadcrumb" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <i className="fas fa-chevron-right" aria-hidden="true"></i>
              <span>For Brands</span>
            </nav>

            <div className="lp-pill">
              <span className="lp-pill-dot"></span>
              For Brands
            </div>

            <h1>Influencer Marketing Agency in India for <em>Brands</em></h1>
            <p className="fb-hero-lead">
              A Collab Media connects your brand with real Indian creators for collab reels, then boosts them with paid partnership ads so more buyers see your product.
            </p>

            <div className="fb-hero-actions">
              <a
                className="lp-cta-primary"
                href="https://wa.me/919999200004"
                target="_blank"
                rel="noopener noreferrer"
              >
                <i className="fab fa-whatsapp" aria-hidden="true"></i>
                WhatsApp Us
              </a>
              <a className="lp-cta-secondary" href="mailto:acollabmedia@gmail.com">
                <i className="fas fa-envelope" aria-hidden="true"></i>
                Email Us
              </a>
            </div>
          </div>

          <div className="fb-hero-card">
            <div className="fb-hero-card-badge">
              <i className="fas fa-bolt" aria-hidden="true"></i>
              What your campaign includes
            </div>
            <ul>
              <li><i className="fas fa-circle-check" aria-hidden="true"></i>Curated creator shortlist for your niche</li>
              <li><i className="fas fa-circle-check" aria-hidden="true"></i>Natural collab reels with your product</li>
              <li><i className="fas fa-circle-check" aria-hidden="true"></i>Paid partnership ad boosting</li>
              <li><i className="fas fa-circle-check" aria-hidden="true"></i>One contact for briefs and timelines</li>
              <li><i className="fas fa-circle-check" aria-hidden="true"></i>Barter, paid or mixed budgets</li>
            </ul>
            <div className="fb-hero-card-foot">
              <span>Talk to us</span>
              <strong>+91 9999200004</strong>
            </div>
          </div>
        </section>

        <section className="lp-section">
          <div className="lp-section-head reveal">
            <div className="lp-pill">What we do</div>
            <h2>Instagram influencer marketing that goes <em>beyond posting.</em></h2>
            <p>
              We do not just hand over a list of creators. We match your brand with creators who fit, manage the collaboration from brief to delivery, and put ad spend behind the reels that perform. That means more reach, more trust and more buyers seeing your product.
            </p>
          </div>

          <div className="fb-deliverables reveal">
            {deliverables.map((item) => (
              <article className="fb-deliverable-card" key={item.title}>
                <div className="lp-reason-icon">
                  <i className={`fas ${item.icon}`} aria-hidden="true"></i>
                </div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="why-brands" className="lp-section lp-section-alt">
          <div className="lp-section-head reveal">
            <div className="lp-pill">Why brands choose us</div>
            <h2>Why brands choose <em>A Collab Media</em></h2>
          </div>

          <div className="lp-reasons reveal">
            {reasons.map((reason) => (
              <article className="lp-reason-card" key={reason.title}>
                <div className="lp-reason-icon">
                  <i className={`fas ${reason.icon}`} aria-hidden="true"></i>
                </div>
                <h3>{reason.title}</h3>
                <p>{reason.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="process" className="lp-section">
          <div className="lp-section-head reveal">
            <div className="lp-pill">How it works</div>
            <h2>How it works <em>for brands</em></h2>
            <p>From your first brief to boosted reels and a campaign report in four simple steps.</p>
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

        <section className="lp-section">
          <div className="lp-section-head reveal">
            <div className="lp-pill">Creator categories</div>
            <h2>Creators across the niches <em>your buyers follow.</em></h2>
            <p>Beauty, skincare, fashion, fitness, travel, home decor, kids fashion and more. If your product fits a niche, we can find creators who speak to that audience.</p>
          </div>

          <div className="fb-niche-grid reveal">
            {niches.map((niche) => (
              <div className="fb-niche-chip" key={niche.label}>
                <i className={`fas ${niche.icon}`} aria-hidden="true"></i>
                {niche.label}
              </div>
            ))}
          </div>
        </section>

        <section id="brand-faqs" className="lp-section lp-faq-section">
          <div className="lp-section-head reveal">
            <div className="lp-pill">Brand FAQs</div>
            <h2>Questions brands <em>ask us.</em></h2>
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

        <section id="results" className="lp-final-cta">
          <div className="lp-cta-inner reveal">
            <div className="lp-cta-bg-orb"></div>
            <div className="lp-pill light">Start a campaign</div>
            <h2>Ready to work with real Indian creators?</h2>
            <p>Tell us your product, budget and goal. We will share a creator plan that fits your brand.</p>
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
  );
}
