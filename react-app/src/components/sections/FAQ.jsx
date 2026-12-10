import './sections.css';
import { useState } from 'react';

const faqs = [
  {
    q: 'Do creators need a large following to join?',
    a: 'No. The marketplace is designed for brands to evaluate niche fit, audience trust, and content quality, not just follower count.',
  },
  {
    q: 'How do brands hire creators here?',
    a: 'Brands post a campaign brief, review shortlisted creators, confirm the right matches, and then move into managed delivery and approvals.',
  },
  {
    q: 'Is joining free for creators?',
    a: 'Yes. Creators can join, build a profile, and enter campaign shortlists without any onboarding fee.',
  },
  {
    q: 'Can brands post campaigns directly?',
    a: 'Yes. Brands can share budget, deliverables, audience requirements, and timelines so the marketplace can surface the right creators.',
  },
  {
    q: 'How do creators get paid after being hired?',
    a: 'Once deliverables are approved, payouts are processed according to campaign terms, with the platform helping keep timelines and communication clear.',
  },
];

export default function FAQ() {
  const [active, setActive] = useState(0);

  const toggle = i => setActive(prev => (prev === i ? null : i));

  return (
    <section className="faq-enhanced-section" id="faq">
      <div className="container faq-enhanced-wrap">

        {/* Left: heading panel */}
        <div className="faq-enhanced-left" data-reveal>
          <div className="faq-enhanced-heading">
            <span className="tag">FAQ</span>
            <h2>Common marketplace questions, <em>clear answers.</em></h2>
            <p>Quick answers for creators joining the platform and brands planning to hire through it.</p>
            <div className="faq-enhanced-meta">
              <div className="faq-meta-item">
                <strong>5</strong>
                <span>Questions</span>
              </div>
              <div className="faq-meta-item">
                <strong>Free</strong>
                <span>To join</span>
              </div>
              <div className="faq-meta-item">
                <strong>Both</strong>
                <span>Sides covered</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: accordion */}
        <div className="faq-enhanced-list" data-reveal>
          {faqs.map((f, i) => (
            <div key={i} className={`faq-enhanced-item${active === i ? ' active' : ''}`}>
              <button
                className="faq-enhanced-question"
                type="button"
                onClick={() => toggle(i)}
              >
                <span>{f.q}</span>
                <span className="faq-toggle-icon">
                  <i className="fas fa-plus"></i>
                </span>
              </button>
              <div className="faq-enhanced-answer">{f.a}</div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
