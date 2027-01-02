'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { BRAND_WHATSAPP_MESSAGE, whatsappLink } from '../../lib/contact.js';
import './HeroVideoGrid.css';

const HERO_IMAGES = [
  {
    src: '/images/creators/jiya0.webp',
    alt: 'Jiya Kapoor, Mumbai travel creator, portrait for a brand collaboration',
  },
  {
    src: '/images/creators/priyanka0.webp',
    alt: 'Priyanka, Delhi lifestyle and beauty creator, portrait for a brand collaboration',
  },
  {
    src: '/images/creators/riya1.webp',
    alt: 'Riya, Kolkata fashion creator, styling an outfit for a brand collab',
  },
  {
    src: '/images/creators/gauri-6.webp',
    alt: 'Gauri, Delhi beauty and lifestyle creator, portrait for a brand collaboration',
  },
  {
    src: '/images/creators/dianna-1.webp',
    alt: 'Dianna, kids fashion model managed by A Collab Media, on a brand outfit shoot',
  },
  {
    src: '/images/creators/jiya1.webp',
    alt: 'Jiya Kapoor, Mumbai travel creator, filming a travel campaign',
  },
  {
    src: '/images/creators/priyanka1.webp',
    alt: 'Priyanka, Delhi lifestyle creator, shooting a fashion reel for a brand',
  },
  {
    src: '/images/creators/riya2.webp',
    alt: 'Riya, Kolkata lifestyle creator, filming a travel diary for a brand collaboration',
  },
  {
    src: '/images/creators/gauri-7.webp',
    alt: 'Gauri, Delhi beauty creator, sunset travel portrait for a brand collaboration',
  },
  {
    src: '/images/creators/jiya2.webp',
    alt: 'Jiya Kapoor, travel creator, sharing a destination story for a brand',
  },
  {
    src: '/images/creators/riya3.webp',
    alt: 'Riya, Kolkata fashion and travel creator, portrait for a brand collaboration',
  },
  {
    src: '/images/creators/priyanka2.webp',
    alt: 'Priyanka, Delhi beauty creator, creating a lifestyle reel for a brand campaign',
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
  const isPrimary = index === 0;

  return (
    <div className={`hvg-card${dim ? ' hvg-card--dim' : ''}`}>
      <Image
        src={image.src}
        alt={image.alt}
        fill
        preload={isPrimary}
        loading={isPrimary ? 'eager' : 'lazy'}
        fetchPriority={isPrimary ? 'high' : 'low'}
        decoding="async"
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
          A <span className="hvg-title-accent">Collab</span> Media{' '}
          <span className="hvg-title-sub">– Connecting Indian Brands with Instagram Creators</span>
        </h1>
        <p className="hvg-tagline">
          Get 2 creators who fit your brand, reels made with your product, and ads to reach more buyers. You deal with one person from start to finish.
        </p>
        <div className="hvg-hero-actions">
          <a
            className="hvg-btn-primary"
            href={whatsappLink(BRAND_WHATSAPP_MESSAGE)}
            target="_blank"
            rel="noopener noreferrer"
          >
            Get Creators for My Brand
          </a>
          <a className="hvg-btn-secondary" href="#results">
            I’m a Creator
          </a>
        </div>
      </div>
    </section>
  );
}
