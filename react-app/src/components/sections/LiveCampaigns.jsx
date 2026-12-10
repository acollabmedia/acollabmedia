import { liveCampaigns } from '../../data.js';

/* ── Brand logo SVG icons ──────────────────────── */
function SparkleIcon({ color }) {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 2 L13.4 8.6 L20 10 L13.4 11.4 L12 18 L10.6 11.4 L4 10 L10.6 8.6 Z"
        fill={color}
        opacity="0.9"
      />
      <path
        d="M19 2 L19.9 5.1 L23 6 L19.9 6.9 L19 10 L18.1 6.9 L15 6 L18.1 5.1 Z"
        fill={color}
        opacity="0.55"
      />
      <path
        d="M5 15 L5.6 17.4 L8 18 L5.6 18.6 L5 21 L4.4 18.6 L2 18 L4.4 17.4 Z"
        fill={color}
        opacity="0.45"
      />
    </svg>
  );
}

function LightningIcon({ color }) {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
      <path
        d="M13 2L4.5 13.5H11L9 22L20.5 10.5H14L13 2Z"
        fill={color}
        opacity="0.9"
      />
    </svg>
  );
}

function LeafIcon({ color }) {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
      <path
        d="M17 8C8 10 5.9 16.17 3.82 21.34L5.71 22l1-2.3A4.49 4.49 0 0 0 8 20C19 20 22 3 22 3C21 5 14 5.25 9 6.25c-2.2.44-4.5 2-4.5 2S7 3 17 8Z"
        fill={color}
        opacity="0.9"
      />
      <path d="M3.82 21.34C4.5 19 6 17 9 15" stroke={color} strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
    </svg>
  );
}

const logoComponents = {
  sparkle: SparkleIcon,
  lightning: LightningIcon,
  leaf: LeafIcon,
};

export default function LiveCampaigns() {
  return (
    <section className="section campaign-board-section" id="campaign-board">
      <div className="container">
        <div className="section-heading campaign-heading" data-reveal>
          <span className="tag">Live campaign board</span>
          <h2>Campaign cards that feel like <em>real hiring briefs.</em></h2>
          <p>Brands should be able to post clear requirements, and creators should instantly understand budget, fit, deliverables, and urgency.</p>
        </div>

        <div className="campaign-grid" data-reveal-grid>
          {liveCampaigns.map((campaign) => {
            const { theme, logoIcon } = campaign;
            const LogoIcon = logoComponents[logoIcon] || SparkleIcon;

            return (
              <article
                className="campaign-card"
                key={campaign.brand + campaign.role}
                data-reveal
                style={{
                  background: theme.bg,
                  border: `1.5px solid ${theme.cardBorder}`,
                  boxShadow: `0 8px 40px ${theme.glow}, 0 2px 12px rgba(0,0,0,0.06)`,
                }}
              >
                {/* ── Subtle corner glow ── */}
                <div
                  className="campaign-card-glow"
                  style={{ background: `radial-gradient(circle at 10% 10%, ${theme.primary}22, transparent 60%)` }}
                />

                <div className="campaign-shell">
                  {/* Top line: badge + budget */}
                  <div className="campaign-card-topline">
                    <span
                      className="campaign-live"
                      style={{
                        background: theme.badgeBg,
                        color: theme.badgeColor,
                        border: `1px solid ${theme.cardBorder}`,
                      }}
                    >
                      <span
                        className="campaign-live-dot"
                        style={{ background: theme.liveIndicator }}
                      />
                      {campaign.badge}
                    </span>
                    <span className="campaign-budget">{campaign.budget}</span>
                  </div>

                  {/* Brand logo mark + name + role */}
                  <div className="campaign-hero">
                    <div
                      className="campaign-brand-mark"
                      style={{
                        background: theme.markBg,
                        boxShadow: theme.markShadow,
                      }}
                    >
                      <LogoIcon color="#fff" />
                    </div>
                    <div className="campaign-brand-copy">
                      <div
                        className="campaign-brand"
                        style={{ color: theme.accentText }}
                      >
                        {campaign.brand}
                      </div>
                      <h3>{campaign.role}</h3>
                    </div>
                  </div>

                  {/* Best fit panel */}
                  <div
                    className="campaign-fit-panel"
                    style={{
                      background: theme.fitBg,
                      border: `1px solid ${theme.fitBorder}`,
                    }}
                  >
                    <span
                      className="campaign-fit-label"
                      style={{ color: theme.accentText }}
                    >
                      Best fit
                    </span>
                    <p>{campaign.fit}</p>
                  </div>

                  {/* Meta */}
                  <div className="campaign-meta">
                    <span><i className="fas fa-layer-group" style={{ color: theme.primary }} /> {campaign.niche}</span>
                    <span><i className="fas fa-location-dot" style={{ color: theme.primary }} /> {campaign.location}</span>
                    <span><i className="fas fa-clock" style={{ color: theme.primary }} /> {campaign.timeline}</span>
                  </div>

                  {/* Deliverables */}
                  <div className="campaign-deliverables">
                    <div className="campaign-deliverables-label">Deliverables</div>
                    <div className="deliverable-list">
                      {campaign.deliverables.map(item => (
                        <span
                          key={item}
                          style={{
                            border: `1px solid ${theme.cardBorder}`,
                            color: theme.accentText,
                            background: theme.badgeBg,
                          }}
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="campaign-actions">
                    <a
                      className="btn campaign-btn-hire"
                      href="#signup"
                      style={{
                        background: `linear-gradient(135deg, ${theme.primary} 0%, ${theme.primaryDeep} 100%)`,
                        boxShadow: `0 10px 24px ${theme.glow}`,
                      }}
                    >
                      Hire Creators <i className="fas fa-arrow-right" />
                    </a>
                    <a
                      className="campaign-link"
                      href="#top"
                      style={{ color: theme.accentText }}
                    >
                      View Matches <i className="fas fa-chevron-right" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
