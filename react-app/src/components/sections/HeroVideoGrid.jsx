import { useEffect, useRef } from 'react';
import './HeroVideoGrid.css';

const HERO_IMAGES = [
  'https://lh3.googleusercontent.com/d/1JDHdrqrOy3-Ns3zfbx6QKtBRtl94_DRl',
  'https://lh3.googleusercontent.com/d/19PRlRWl2IsLLDR6nVWlA1G8YzgD59ioM',
  'https://lh3.googleusercontent.com/d/17bBRTFXXheYzcVlPGddSw34gYsOrPqHZ',
  'https://lh3.googleusercontent.com/d/1gv5Hh4qZ8siKScVI-hrHEkGWZ8SioBK5',
  'https://lh3.googleusercontent.com/d/1xVMbmEk-jfItxxYfg90b7NsfTZzBmOde',
  'https://lh3.googleusercontent.com/d/1f-wsT3Ymn0mqdRPIgssNsT3ODB8uPnVX',
  'https://lh3.googleusercontent.com/d/19WR-2x0qrE3qQF68-cLTYs2NgoU-qYKd',
  'https://lh3.googleusercontent.com/d/1dT8Z5ZslVd1tvJypHlnMpfJnN5LiwfBo',
  'https://lh3.googleusercontent.com/d/1vJ11sLfHUoGuNJKlQegOncvhua55S9lo',
  'https://lh3.googleusercontent.com/d/1l365VcdOmCvidLjlubBQbv0GmsOmWNT9',
  'https://lh3.googleusercontent.com/d/1aCY3gEeaFBMLjspiJfn7NGBAoB9iIuAg',
  'https://lh3.googleusercontent.com/d/1L-4CrvU8eysGbhwgzZU_O1_hsZGqrYe_',
];

// 6 columns — each has 3 cards, all 9:16
// Masonry feel comes from even columns being offset down
const COLUMNS = [
  [0, 6, 11],
  [1, 7, 0],
  [2, 8, 5],
  [3, 9, 4],
  [4, 10, 2],
  [5, 11, 7],
];

// Center columns stay bright, edge columns dim
const BRIGHT_COLS = new Set([1, 2, 3, 4]);

function ImageCard({ src, dim, index }) {
  return (
    <div className={`hvg-card${dim ? ' hvg-card--dim' : ''}`}>
      <img
        src={src}
        alt={`Creator showcase ${index + 1}`}
        loading="lazy"
        referrerPolicy="no-referrer"
      />
    </div>
  );
}

export default function HeroVideoGrid() {
  const stageRef = useRef(null);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const t = setTimeout(() => el.classList.add('hvg-center-stage--visible'), 120);
    return () => clearTimeout(t);
  }, []);

  const handleScroll = () => {
    window.scrollTo({ top: window.innerHeight * 5.65, behavior: 'smooth' });
  };

  return (
    <section className="hvg-section">
      <div className="hvg-scrim" aria-hidden="true" />

      <div className="hvg-masonry" aria-hidden="true">
        {COLUMNS.map((col, colIndex) => (
          <div className="hvg-col" key={colIndex}>
            {col.map((imageIndex, cardIndex) => (
              <ImageCard
                key={`${colIndex}-${cardIndex}`}
                src={HERO_IMAGES[imageIndex]}
                dim={!BRIGHT_COLS.has(colIndex)}
                index={imageIndex}
              />
            ))}
          </div>
        ))}
      </div>

      <div className="hvg-center-stage" ref={stageRef}>
        <div className="hvg-title-mask">
          <h1 className="hvg-title" style={{ color: "#0e0e69ff" }}>A <span style={{ color: "#10b92fff" }}>Collab</span> Media</h1>
        </div>
        <p className="hvg-tagline">ACollab connects creators with top brand deals in a simple, transparent platform.</p>
        <button className="hvg-btn-primary" onClick={handleScroll}>
          Get Started
        </button>
        {/* <div className="hvg-footer-area">
          <p className="hvg-subtext">
            Explore <a href="#">Google AI Subscriptions.</a> See <a href="#">FAQ.</a>
          </p>
          <button className="hvg-scroll-btn" onClick={handleScroll}>
            <span>Scroll to Explore</span>
            <div className="hvg-scroll-line" />
          </button>
        </div> */}
      </div>
    </section>
  );
}