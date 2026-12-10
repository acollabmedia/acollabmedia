import './sections.css';

export default function HowItWorks() {
  const steps = [
    {
      num: '01',
      icon: 'fa-user-pen',
      title: 'Creators Build Profiles',
      desc: 'Set niche, audience quality, content style, rates, and availability so brands can hire from real signals.',
    },
    {
      num: '02',
      icon: 'fa-bullhorn',
      title: 'Brands Post Campaigns',
      desc: 'Share deliverables, budget, geography, usage rights, and timelines in one structured brief.',
    },
    {
      num: '03',
      icon: 'fa-handshake',
      title: 'We Match & Shortlist',
      desc: 'The platform surfaces aligned creators and helps brands move from browse to hire faster.',
    },
    {
      num: '04',
      icon: 'fa-indian-rupee-sign',
      title: 'Deliver & Get Paid',
      desc: 'Once hired, creators track deliverables and get paid through a cleaner managed workflow.',
      highlight: true,
    },
  ];

  return (
    <section className="section hiw-section" id="how-it-works">
      <div className="container">
        <div className="section-heading" data-reveal>
          <span className="tag">How it works</span>
          <h2>From campaign brief to <em>creator hire</em> in days.</h2>
          <p>A four-step workflow for both sides of the marketplace, not just a one-sided signup funnel.</p>
        </div>

        <div className="hiw-grid" data-reveal-grid>
          {steps.map((s, i) => (
            <article className={`hiw-card${s.highlight ? ' hiw-card--highlight' : ''}`} key={s.num} data-reveal>
              {/* Connector line between steps */}
              {i < steps.length - 1 && <span className="hiw-connector" aria-hidden="true" />}

              <div className="hiw-top">
                <span className="hiw-num">{s.num}</span>
                <span className={`hiw-icon-wrap${s.highlight ? ' hiw-icon-wrap--highlight' : ''}`}>
                  <i className={`fas ${s.icon}`}></i>
                </span>
              </div>

              <h3>{s.title}</h3>
              <p>{s.desc}</p>

              {s.highlight && (
                <span className="hiw-end-badge">
                  <i className="fas fa-check"></i> Final step
                </span>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
