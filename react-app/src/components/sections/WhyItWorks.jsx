import './sections.css';
import { useAuth } from '../../contexts/AuthContext';

export default function WhyItWorks() {
  const { openAuthModal } = useAuth();

  const problems = [
    { text: 'Creators stay invisible because brand hiring still depends on scattered DMs, referrals, and luck.' },
    { text: 'Brands waste time reviewing random inbound profiles with no clean shortlist or campaign-fit filters.' },
    { text: 'Even after a match, approvals, deadlines, and payouts become messy because the workflow is not centralized.' },
  ];

  const solutions = [
    { label: 'Structured discovery', text: 'Brands browse creators by niche, region, audience quality, and deliverable fit.' },
    { label: 'Real hiring flow', text: 'Campaign briefs, shortlists, offers, and approvals live in one journey.' },
    { label: 'Managed execution', text: 'Creators know exactly what is expected, and brands move faster with less risk.' },
  ];

  return (
    <section className="section wiw-section">
      <div className="container">
        <div className="section-heading" data-reveal>
          <span className="tag">Why this works</span>
          <h2>Creators need hiring access. <em>Brands need qualified creators.</em></h2>
          <p>The gap is not talent. It is discovery, structured hiring, and campaign execution. This marketplace solves all three.</p>
        </div>

        <div className="wiw-grid" data-reveal>
          {/* Problem Card */}
          <div className="wiw-card wiw-problem">
            <div className="wiw-card-header">
              <span className="wiw-badge wiw-badge-problem">
                <i className="fas fa-triangle-exclamation"></i> The Problem
              </span>
              <h3>What breaks without a marketplace</h3>
            </div>
            <div className="wiw-points">
              {problems.map((p, i) => (
                <div className="wiw-point" key={i}>
                  <span className="wiw-point-icon wiw-point-icon--x">
                    <i className="fas fa-xmark"></i>
                  </span>
                  <p>{p.text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Divider / Arrow */}
          <div className="wiw-divider">
            <div className="wiw-divider-line"></div>
            <span className="wiw-divider-icon"><i className="fas fa-arrow-right"></i></span>
            <div className="wiw-divider-line"></div>
          </div>

          {/* Solution Card */}
          <div className="wiw-card wiw-solution">
            <div className="wiw-card-header">
              <span className="wiw-badge wiw-badge-solution">
                <i className="fas fa-circle-check"></i> The Solution
              </span>
              <h3>What changes when both sides join</h3>
            </div>
            <div className="wiw-points">
              {solutions.map((s, i) => (
                <div className="wiw-point" key={i}>
                  <span className="wiw-point-icon wiw-point-icon--check">
                    <i className="fas fa-check"></i>
                  </span>
                  <p><strong>{s.label}</strong> — {s.text}</p>
                </div>
              ))}
            </div>
            <button
              className="btn btn-primary wiw-cta"
              onClick={() => openAuthModal('creator')}
            >
              Join the Marketplace <i className="fas fa-arrow-right"></i>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
