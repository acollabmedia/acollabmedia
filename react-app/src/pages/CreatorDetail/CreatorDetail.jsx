import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getCreatorBySlug } from '../../data/creatorsData.js';
import Footer from '../../components/layout/Footer.jsx';
import acollalogo from '../../assets/acollalogo.png';
import './CreatorDetail.css';

function DetailNav() {
  return (
    <nav className="lp-nav">
      <div className="lp-nav-inner">
        <Link to="/" className="lp-logo" aria-label="A Collab Media home">
          <img src={acollalogo} alt="A Collab Media logo" style={{ width: '120px' }} />
        </Link>
        <div className="lp-nav-links" aria-label="Site sections">
          <a href="/#why">Why Join</a>
          <a href="/#how">How It Works</a>
          <a href="/#creators">Creators</a>
          <a href="/#results">Ready to Join?</a>
        </div>
      </div>
    </nav>
  );
}

function CreatorDetailView({ creator }) {
  const [lightbox, setLightbox] = useState(null);
  const gallery = creator.gallery;
  const canBrowseGallery = gallery.length > 1;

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

  const statItems = [
    { label: 'Followers', value: creator.stats.followers, icon: 'fa-users' },
    { label: 'Avg. campaign reach', value: creator.stats.avgReach, icon: 'fa-eye' },
    { label: 'Engagement rate', value: creator.stats.engagement, icon: 'fa-heart' },
    { label: 'Brand campaigns', value: creator.stats.campaigns, icon: 'fa-briefcase' },
  ];

  const inquiryLink = `mailto:acollabmedia@gmail.com?subject=${encodeURIComponent(`Campaign enquiry for ${creator.name}`)}&body=${encodeURIComponent(`Hi A Collab Media team,\n\nWe would like to collaborate with ${creator.name} on a campaign. Please share the media kit and availability.\n\nBrand:\nCampaign:\nTimeline:\n`)}`;

  return (
    <div className="lp cd">
      <div className="lp-bg" aria-hidden="true">
        <div className="lp-bg-mesh"></div>
        <div className="lp-bg-orb orb-a"></div>
        <div className="lp-bg-orb orb-b"></div>
        <div className="lp-bg-orb orb-c"></div>
        <div className="lp-bg-grid"></div>
      </div>

      <DetailNav />

      <main className="cd-main">
        <section className="cd-hero">
          <div className="cd-hero-copy">
            <nav className="cd-breadcrumb" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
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
              <span><i className="fas fa-location-dot" aria-hidden="true"></i>{creator.location}</span>
              <span><i className="fab fa-instagram" aria-hidden="true"></i>{creator.handle}</span>
              <span><i className="fas fa-clock" aria-hidden="true"></i>Replies {creator.responseTime.toLowerCase()}</span>
            </div>

            <div className="cd-hero-actions">
              <a className="cd-btn cd-btn-primary" href={inquiryLink}>
                <i className="fas fa-paper-plane" aria-hidden="true"></i>
                Invite to campaign
              </a>
              <Link className="cd-btn cd-btn-ghost" to="/#creators">
                <i className="fas fa-arrow-left" aria-hidden="true"></i>
                All creators
              </Link>
            </div>
          </div>

          <div className="cd-hero-visual">
            <div className="cd-photo-frame">
              <img src={creator.cover} alt={`${creator.name}, ${creator.niche}`} />
              <div className="cd-photo-badge">
                <strong>{creator.stats.avgReach}</strong>
                <span>Avg. campaign reach</span>
              </div>
            </div>
          </div>
        </section>

        <section className="cd-stats" aria-label="Creator reach overview">
          {statItems.map((stat) => (
            <div className="cd-stat-card" key={stat.label}>
              <div className="cd-stat-icon"><i className={`fas ${stat.icon}`} aria-hidden="true"></i></div>
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </div>
          ))}
        </section>

        <section className="cd-section">
          <div className="cd-section-head">
            <div className="lp-pill">Audience insights</div>
            <h2>Reach that actually <em>converts.</em></h2>
            <p>A quick look at who follows {creator.name}, where they are, and the content formats that perform best for brand campaigns.</p>
          </div>

          <div className="cd-insights">
            <div className="cd-panel">
              <h3>Audience mix</h3>
              <div className="cd-gender-bar" aria-label={`Audience gender split: ${creator.audience.gender.female}% female, ${creator.audience.gender.male}% male`}>
                <span style={{ width: `${creator.audience.gender.female}%` }}></span>
                <span style={{ width: `${creator.audience.gender.male}%` }}></span>
              </div>
              <div className="cd-gender-legend">
                <span><i className="cd-dot cd-dot-female"></i>Female {creator.audience.gender.female}%</span>
                <span><i className="cd-dot cd-dot-male"></i>Male {creator.audience.gender.male}%</span>
              </div>

              <h3 className="cd-panel-subtitle">Age groups</h3>
              <div className="cd-age-list">
                {creator.audience.ageGroups.map((group) => (
                  <div className="cd-age-row" key={group.label}>
                    <span>{group.label}</span>
                    <div className="cd-age-track"><i style={{ width: `${group.value}%` }}></i></div>
                    <strong>{group.value}%</strong>
                  </div>
                ))}
              </div>
            </div>

            <div className="cd-panel">
              <h3>Top cities</h3>
              <div className="cd-chip-list">
                {creator.audience.topCities.map((city) => (
                  <span className="cd-chip" key={city}>
                    <i className="fas fa-location-dot" aria-hidden="true"></i>{city}
                  </span>
                ))}
              </div>

              <h3 className="cd-panel-subtitle">Languages</h3>
              <div className="cd-chip-list">
                {creator.audience.languages.map((language) => (
                  <span className="cd-chip cd-chip-soft" key={language}>
                    <i className="fas fa-language" aria-hidden="true"></i>{language}
                  </span>
                ))}
              </div>

              <h3 className="cd-panel-subtitle">Content categories</h3>
              <div className="cd-chip-list">
                {creator.categories.map((category) => (
                  <span className="cd-chip cd-chip-accent" key={category}>{category}</span>
                ))}
              </div>
            </div>

            <div className="cd-panel cd-panel-dark">
              <div className="cd-panel-badge"><i className="fas fa-bolt" aria-hidden="true"></i> Campaign ready</div>
              <h3>What {creator.name} can deliver</h3>
              <ul className="cd-deliverables">
                {creator.deliverables.map((item) => (
                  <li key={item}>
                    <i className="fas fa-circle-check" aria-hidden="true"></i>{item}
                  </li>
                ))}
              </ul>
              <div className="cd-response">
                <span>Typical response time</span>
                <strong>{creator.responseTime}</strong>
              </div>
            </div>
          </div>
        </section>

        {canBrowseGallery && (
          <section className="cd-section cd-gallery-section">
            <div className="cd-section-head">
              <div className="lp-pill">Portfolio</div>
              <h2>More from <em>{creator.name}.</em></h2>
              <p>Tap any photo to open the full-size gallery.</p>
            </div>

            <div className={`cd-gallery${gallery.length === 2 ? ' cd-gallery-duo' : ''}`}>
              {gallery.map((image, index) => (
                <button
                  type="button"
                  className="cd-shot"
                  key={`${creator.slug}-${index}`}
                  onClick={() => setLightbox(index)}
                  aria-label={`Open photo ${index + 1} of ${gallery.length}`}
                >
                  <img src={image} alt={`${creator.name} portfolio ${index + 1}`} loading="lazy" />
                  <span className="cd-shot-zoom"><i className="fas fa-expand" aria-hidden="true"></i></span>
                </button>
              ))}
            </div>
          </section>
        )}

        <section className="cd-cta">
          <div className="lp-pill light">Ready to collaborate?</div>
          <h2>Work with {creator.name} on your next campaign.</h2>
          <p>Share your brief with A Collab Media and we will match you with {creator.name} or another creator in your niche.</p>
          <a className="cd-btn cd-btn-light" href={inquiryLink}>
            <i className="fas fa-paper-plane" aria-hidden="true"></i>
            Start a campaign
          </a>
        </section>
      </main>

      <Footer />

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
          <img
            src={gallery[lightbox]}
            alt={`${creator.name} portfolio ${lightbox + 1}`}
            onClick={(event) => event.stopPropagation()}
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

export default function CreatorDetail() {
  const { slug } = useParams();
  const creator = getCreatorBySlug(slug);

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
            <Link className="cd-btn cd-btn-primary" to="/#creators">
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
