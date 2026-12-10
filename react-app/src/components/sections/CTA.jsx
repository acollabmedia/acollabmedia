import { useAuth } from '../../contexts/AuthContext';

export default function CTA() {
  const { openAuthModal } = useAuth();

  return (
    <section className="section" id="signup">
      <div className="container">
        <div className="cta-panel" data-reveal>
          <div className="cta-badge"><i className="fas fa-bolt"></i> Marketplace onboarding open</div>
          <h2>Join as a creator.<br />Hire as a brand.</h2>
          <p>This product should make both actions obvious: creators join to get shortlisted, brands join to post briefs and hire aligned talent.</p>
          <div className="cta-actions">
            <button className="btn btn-primary" onClick={() => openAuthModal('creator')}>
              <i className="fas fa-user-plus"></i> Join as Creator
            </button>
            <button className="btn btn-secondary" onClick={() => openAuthModal('brand')}>
              <i className="fas fa-building"></i> Join as Brand
            </button>
          </div>
          <div className="cta-sub">Creator onboarding, brand briefs, and managed campaign hiring in one place.</div>
        </div>
      </div>
    </section>
  );
}
