import './sections.css';

const testimonials = [
  {
    quote: "I thought brand deals were only for bigger pages. My first paid campaign came within weeks, and the process felt structured instead of random.",
    name: "Riya S.",
    role: "Fashion creator, Mumbai",
    initials: "RS",
    gradient: "linear-gradient(135deg, #2563eb, #7c3aed)",
    proof: "₹12,000 paid",
    proofIcon: "fa-indian-rupee-sign",
  },
  {
    quote: "We needed creators with real audience trust, not inflated numbers. The shortlist was cleaner and saved us enormous amounts of time and budget.",
    name: "Campaign Lead",
    role: "D2C skincare brand",
    initials: "CL",
    gradient: "linear-gradient(135deg, #0f766e, #059669)",
    proof: "11 creators activated",
    proofIcon: "fa-users",
  },
  {
    quote: "The biggest difference was the support. I always knew what the brand wanted, when payment would arrive, and how to perform better each time.",
    name: "Arjun K.",
    role: "Micro lifestyle creator",
    initials: "AK",
    gradient: "linear-gradient(135deg, #b45309, #d97706)",
    proof: "3 repeat campaigns",
    proofIcon: "fa-repeat",
  },
];

function Stars() {
  return (
    <div className="tcard-stars">
      {[...Array(5)].map((_, i) => (
        <i key={i} className="fas fa-star"></i>
      ))}
    </div>
  );
}

export default function Testimonials() {
  return (
    <section className="section tcard-section" id="testimonials">
      <div className="container">
        <div className="section-heading" data-reveal>
          <span className="tag">Testimonials</span>
          <h2>Creators and brands <em>using the marketplace.</em></h2>
          <p>Real outcomes from both sides of the hiring flow, not vague marketplace claims.</p>
        </div>

        <div className="tcard-grid" data-reveal-grid>
          {testimonials.map((t, i) => (
            <article className="tcard" key={t.name} data-reveal>
              <Stars />
              <p className="tcard-quote">&ldquo;{t.quote}&rdquo;</p>

              <div className="tcard-footer">
                <div className="tcard-author">
                  <span
                    className="tcard-avatar"
                    style={{ background: t.gradient }}
                    aria-hidden="true"
                  >
                    {t.initials}
                  </span>
                  <div>
                    <strong>{t.name}</strong>
                    <span>{t.role}</span>
                  </div>
                </div>
                <div className="tcard-proof">
                  <i className={`fas ${t.proofIcon}`}></i>
                  {t.proof}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
