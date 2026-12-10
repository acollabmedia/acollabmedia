export default function Earnings() {
  const earnCards = [
    { icon: 'fa-users', title: 'No Minimum Followers', desc: 'Engagement, niche clarity, and reliability matter more than vanity metrics when brands hire.' },
    { icon: 'fa-door-open', title: 'Beginner Friendly', desc: 'Creators can enter the marketplace and start getting shortlisted without previous deal history.' },
    { icon: 'fa-file-contract', title: 'Clear Expectations', desc: 'Campaign briefs, deliverables, payouts, and timelines are defined before work begins.' },
    { icon: 'fa-chart-line', title: 'Scales With You', desc: 'Strong delivery and responsive communication unlock repeat brand work and larger campaigns.' },
  ];

  return (
    <section className="section">
      <div className="container">
        <div className="section-heading" data-reveal>
          <span className="tag">Creator side</span>
          <h2>Real income for <em>creators brands can hire.</em></h2>
          <p>You do not need celebrity scale. You need a credible niche, strong content, and a marketplace where brands can find you.</p>
        </div>
        <div className="earnings-grid">
          <div className="highlight-panel" data-reveal>
            <span className="tag">Typical marketplace outcomes</span>
            <h3>Creators can turn profiles into recurring brand revenue.</h3>
            <p>Niche trust, responsiveness, and clean delivery matter more than raw follower count when brands hire through a structured marketplace.</p>
            <div className="income-list">
              <div>
                <div>
                  <strong>UGC / First Collab</strong>
                  <div style={{ fontSize: '.78rem', color: 'rgba(148,163,184,.7)', marginTop: '2px' }}>No prior brand deal experience needed</div>
                </div>
                <span>₹5K-12K</span>
              </div>
              <div>
                <div>
                  <strong>Micro Creator Campaign</strong>
                  <div style={{ fontSize: '.78rem', color: 'rgba(148,163,184,.7)', marginTop: '2px' }}>1K-50K with strong niche engagement</div>
                </div>
                <span>₹12K-25K</span>
              </div>
              <div>
                <div>
                  <strong>Recurring Brand Work</strong>
                  <div style={{ fontSize: '.78rem', color: 'rgba(148,163,184,.7)', marginTop: '2px' }}>Consistent creators with repeat partnerships</div>
                </div>
                <span>₹25K-50K+</span>
              </div>
            </div>
          </div>
          <div className="earn-stack" data-reveal-grid>
            {earnCards.map(c => (
              <article className="earn-card" key={c.title} data-reveal>
                <div className="usp-icon"><i className={`fas ${c.icon}`}></i></div>
                <h3>{c.title}</h3>
                <p>{c.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
