'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import './HeroVideoGrid.css';

const HERO_IMAGES = [
  {
    src: '/images/creators/priyanka-park.webp',
    alt: 'Priyanka, Delhi beauty creator, applying skincare in a brand collab reel',
  },
  {
    src: '/images/creators/riya-mountain-bench.webp',
    alt: 'Riya, Kolkata fashion creator, styling a travel outfit for a brand collab',
  },
  {
    src: '/images/creators/gauri-saree.webp',
    alt: 'Gauri, Delhi beauty creator, showing a festive saree look for a brand',
  },
  {
    src: '/images/creators/jiya.webp',
    alt: 'Jiya Kapoor, Mumbai travel creator, filming a mountain travel campaign',
  },
  {
    src: '/images/creators/dianna-1.webp',
    alt: 'Dianna, kids fashion model managed by A Collab Media, on a brand outfit shoot',
  },
  {
    src: '/images/creators/kajal-1.webp',
    alt: 'Kajal, makeup creator, filming a UGC beauty reel for a brand',
  },
  {
    src: '/images/creators/priyanka-3.webp',
    alt: 'Priyanka, Delhi lifestyle creator, shooting an everyday fashion reel for a brand',
  },
  {
    src: '/images/creators/riya-1.webp',
    alt: 'Riya, Kolkata fashion creator, sharing a festive outfit look for a collab',
  },
  {
    src: '/images/creators/gauri-2.webp',
    alt: 'Gauri, Delhi beauty creator, testing makeup in a get-ready-with-me video',
  },
  {
    src: '/images/creators/dianna-2.webp',
    alt: 'Dianna, kids fashion model, unboxing a brand outfit for a collab reel',
  },
  {
    src: '/images/creators/kajal-2.webp',
    alt: 'Kajal, UGC creator, creating a makeup tutorial for a brand campaign',
  },
  {
    src: '/images/creators/riya-4.webp',
    alt: 'Riya, lifestyle creator, filming a travel diary for a brand collaboration',
  },
];

const COLUMNS = [
  [0, 6],
  [1, 7],
  [2, 8],
  [3, 9],
  [4, 10],
  [5, 11],
];

const BRIGHT_COLS = new Set([1, 2, 3, 4]);

function ImageCard({ image, dim, index }) {
  return (
    <div className={`hvg-card${dim ? ' hvg-card--dim' : ''}`}>
      <Image
        src={image.src}
        alt={image.alt}
        fill
        priority={index < 2}
        sizes="(max-width: 768px) 32vw, 16vw"
        style={{ objectFit: 'cover', objectPosition: 'center top' }}
      />
    </div>
  );
}

export default function HeroVideoGrid() {
  const stageRef = useRef(null);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return undefined;
    const t = setTimeout(() => el.classList.add('hvg-center-stage--visible'), 120);
    return () => clearTimeout(t);
  }, []);

  return (
    <section className="hvg-section">
      <div className="hvg-scrim" aria-hidden="true" />

      <div className="hvg-masonry">
        {COLUMNS.map((col, colIndex) => (
          <div className="hvg-col" key={colIndex}>
            {col.map((imageIndex, cardIndex) => (
              <ImageCard
                key={`${colIndex}-${cardIndex}`}
                image={HERO_IMAGES[imageIndex]}
                dim={!BRIGHT_COLS.has(colIndex)}
                index={imageIndex}
              />
            ))}
          </div>
        ))}
      </div>

      <div className="hvg-center-stage" ref={stageRef}>
        <h1 className="hvg-title">
          A <span className="hvg-title-accent">Collab</span> Media
          <span className="hvg-title-sub">– Influencer Marketing Agency Connecting Brands and Creators in India</span>
        </h1>
        <p className="hvg-tagline">
          We help brands grow on Instagram with real creators. Creators make reels using your product, and we boost them with ads so more buyers see them.
        </p>
        <div className="hvg-hero-actions">
          <Link className="hvg-btn-primary" href="/influencer-marketing-agency-india">
            I’m a Brand
          </Link>
          <a className="hvg-btn-secondary" href="#results">
            I’m a Creator
          </a>
        </div>
      </div>
    </section>
  );
}
