import './sections.css';

export default function USP() {
  const usps = [
    {
      icon: 'fa-shield-halved',
      title: 'Verified Campaign Briefs',
      desc: 'Brands submit structured opportunities so creators engage with real commercial intent, not vague asks.',
      stat: '100%',
      statLabel: 'verified briefs',
    },
    {
      icon: 'fa-bolt',
      title: 'Faster Hiring',
      desc: 'Shortlists, approvals, and offers move faster because discovery and decision-making live in one flow.',
      stat: '3×',
      statLabel: 'faster than DMs',
    },
    {
      icon: 'fa-seedling',
      title: 'Micro-Creator Ready',
      desc: 'New and niche creators can still get hired when their audience fit is stronger than vanity metrics.',
      stat: '1K+',
      statLabel: 'min. follower count',
    },
    {
      icon: 'fa-headset',
      title: 'Managed Delivery',
      desc: 'The platform supports both sides through briefing, creator coordination, review, and payout.',
      stat: 'End-to-end',
      statLabel: 'campaign support',
    },
  ];

  return (
    <section className="section usp-section">
      <div className="container">
        <div className="section-heading" data-reveal>
          <span className="tag">Why choose us</span>
          <h2>Built as a hiring layer, <em>not just a directory.</em></h2>
          <p>The product helps brands discover, hire, and manage creators while helping creators convert visibility into paid work.</p>
        </div>

        <div className="usp-enhanced-grid" data-reveal-grid>
          {usps.map((u, i) => (
            <article className="usp-enhanced-card" key={u.title} data-reveal>
              <div className="usp-enhanced-icon">
                <i className={`fas ${u.icon}`}></i>
              </div>
              <div className="usp-enhanced-body">
                <h3>{u.title}</h3>
                <p>{u.desc}</p>
              </div>
              <div className="usp-enhanced-stat">
                <strong>{u.stat}</strong>
                <span>{u.statLabel}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
