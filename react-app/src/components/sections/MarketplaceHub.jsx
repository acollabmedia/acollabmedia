import { hiringFilters, marketplaceTracks } from '../../data.js';

export default function MarketplaceHub() {
  return (
    <section className="section" id="creator-marketplace">
      <div className="container">
        <div className="section-heading" data-reveal>
          <span className="tag">Marketplace model</span>
          <h2>One platform where <em>creators get hired</em> and brands hire with confidence.</h2>
          <p>This is not just a portfolio site. It is a managed marketplace for discovery, hiring, approvals, and payouts.</p>
        </div>

        <div className="marketplace-layout">
          <div className="marketplace-grid" data-reveal-grid>
            {marketplaceTracks.map(track => (
              <article className="marketplace-card" key={track.title} data-reveal>
                <span className="marketplace-tag">{track.tag}</span>
                <h3>{track.title}</h3>
                <p>{track.desc}</p>
                <ul className="marketplace-list">
                  {track.bullets.map(item => (
                    <li key={item}>
                      <i className="fas fa-check-circle"></i>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <aside className="marketplace-panel" data-reveal>
            <span className="tag">What brands can filter by</span>
            <h3>Shortlist creators by real hiring criteria</h3>
            <p>Brands should not be hunting manually. The marketplace lets them review creators by commercial fit, not guesswork.</p>
            <div className="filter-cloud">
              {hiringFilters.map(filter => (
                <span className="filter-pill" key={filter}>{filter}</span>
              ))}
            </div>
            <div className="panel-metrics">
              <div>
                <strong>24 hrs</strong>
                <span>Typical first shortlist</span>
              </div>
              <div>
                <strong>1 brief</strong>
                <span>Shared once, reused across hiring</span>
              </div>
              <div>
                <strong>0 chaos</strong>
                <span>Structured offers, approvals, payouts</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
