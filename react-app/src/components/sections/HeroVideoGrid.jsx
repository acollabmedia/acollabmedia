import { useEffect, useRef } from 'react';
import './HeroVideoGrid.css';

const videos = [
  'https://ijgfcgnweytchxmynrtb.supabase.co/storage/v1/object/public/acollabmedia/video%20(2).mp4',
  'https://ijgfcgnweytchxmynrtb.supabase.co/storage/v1/object/public/acollabmedia/video3.mp4',
  'https://ijgfcgnweytchxmynrtb.supabase.co/storage/v1/object/public/acollabmedia/video4.mp4',
  'https://ijgfcgnweytchxmynrtb.supabase.co/storage/v1/object/public/acollabmedia/video5.mp4',
  'https://ijgfcgnweytchxmynrtb.supabase.co/storage/v1/object/public/acollabmedia/video6.mp4',
  'https://ijgfcgnweytchxmynrtb.supabase.co/storage/v1/object/public/acollabmedia/video%20(2).mp4',
  'https://ijgfcgnweytchxmynrtb.supabase.co/storage/v1/object/public/acollabmedia/video3.mp4',
  'https://ijgfcgnweytchxmynrtb.supabase.co/storage/v1/object/public/acollabmedia/video4.mp4',
  'https://ijgfcgnweytchxmynrtb.supabase.co/storage/v1/object/public/acollabmedia/video5.mp4',
  'https://ijgfcgnweytchxmynrtb.supabase.co/storage/v1/object/public/acollabmedia/video6.mp4',
  'https://ijgfcgnweytchxmynrtb.supabase.co/storage/v1/object/public/acollabmedia/video%20(2).mp4',
  'https://ijgfcgnweytchxmynrtb.supabase.co/storage/v1/object/public/acollabmedia/video3.mp4',
  'https://ijgfcgnweytchxmynrtb.supabase.co/storage/v1/object/public/acollabmedia/video4.mp4',
  'https://ijgfcgnweytchxmynrtb.supabase.co/storage/v1/object/public/acollabmedia/video5.mp4',
  'https://ijgfcgnweytchxmynrtb.supabase.co/storage/v1/object/public/acollabmedia/video6.mp4',
];

// 6 columns — each has 3 cards, all 9:16
// Masonry feel comes from even columns being offset down
const COLUMNS = [
  [0, 4, 8],
  [1, 5, 9],
  [2, 6, 10],
  [3, 7, 11],
  [4, 0, 6],
  [5, 11, 2],
];

// Center columns stay bright, edge columns dim
const BRIGHT_COLS = new Set([1, 2, 3, 4]);

function VideoCard({ src, dim }) {
  return (
    <div className={`hvg-card${dim ? ' hvg-card--dim' : ''}`}>
      <video
        src={src}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        crossOrigin="anonymous"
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
            {col.map((videoIndex, cardIndex) => (
              <VideoCard
                key={`${colIndex}-${cardIndex}`}
                src={videos[videoIndex]}
                dim={!BRIGHT_COLS.has(colIndex)}
              />
            ))}
          </div>
        ))}
      </div>

      <div className="hvg-center-stage" ref={stageRef}>
        <div className="hvg-title-mask">
          <h1 className="hvg-title" style={{color: "#0e0e69ff"}}>A <span style={{color: "#10b92fff"}}>Collab</span> Media</h1>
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