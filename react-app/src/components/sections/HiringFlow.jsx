import { hiringSteps } from '../../data.js';

export default function HiringFlow() {
  return (
    <section className="section">
      <div className="container">
        <div className="section-heading" data-reveal>
          <span className="tag">Hiring flow</span>
          <h2>From profile to campaign hire in <em>one marketplace loop.</em></h2>
          <p>The experience should make hiring easy for brands and predictable for creators, without moving the whole process into DMs.</p>
        </div>

        <div className="hiring-flow" data-reveal-grid>
          {hiringSteps.map(item => (
            <article className="hiring-step" key={item.step} data-reveal>
              <div className="hiring-step-num">{item.step}</div>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
