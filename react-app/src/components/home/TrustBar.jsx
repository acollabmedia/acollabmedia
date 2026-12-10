import { trustLogos } from '../../data.js';

export default function TrustBar() {
  const doubled = [...trustLogos, ...trustLogos];

  return (
    <section className="trust-bar">
      <div className="container">
        <div className="trust-inner" data-reveal>
          <span className="trust-label">Campaign-ready brands already active across the marketplace</span>
          <div className="trust-logos">
            <div className="trust-logos-track">
              {doubled.map((logo, i) => (
                <div className="trust-logo-pill" key={i}>
                  <img src={logo.src} alt={logo.alt} />
                </div>
              ))}
            </div>
          </div>
          <div className="trust-stats">
            <div className="trust-stat"><strong>100+</strong><span>Marketplace Creators</span></div>
            <div className="trust-divider"></div>
            <div className="trust-stat"><strong>250+</strong><span>Campaign Matches</span></div>
            <div className="trust-divider"></div>
            <div className="trust-stat"><strong>₹12L+</strong><span>Creator Payouts</span></div>
            <div className="trust-divider"></div>
            <div className="trust-stat"><strong>4.9 ★</strong><span>Brand Satisfaction</span></div>
          </div>
        </div>
      </div>
    </section>
  );
}
