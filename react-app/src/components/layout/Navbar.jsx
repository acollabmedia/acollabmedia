'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import Link from 'next/link';

const acollalogo = '/logo.webp';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const { currentUser, userRole, openAuthModal, logout } = useAuth();

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
      <div className="container nav">
        <a href="#top" className="brand">
          <img
            src={acollalogo}
            alt="A Collab Media logo"
            loading="eager"
            fetchPriority="low"
            decoding="async"
            style={{ height: '70px', width: 'auto' }}
          />
          
        </a>
        <nav className="nav-links">
          <a href="#top">Creators</a>
          <a href="#campaign-board">Campaigns</a>
          <a href="#how-it-works">How it Works</a>
          <a href="#brands">For Brands</a>
          <a href="#faq">FAQ</a>
        </nav>
        <div className="nav-actions">
          <a className="pill-link" href="#campaign-board">
            <i className="fas fa-briefcase" style={{ fontSize: '.75rem', color: 'var(--accent)' }}></i> Live Campaigns
          </a>
          
          {currentUser ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Link href={userRole === 'brand' ? '/brand/dashboard' : '/creator/marketplace'} style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--ink)', textDecoration: 'none' }}>
                {userRole === 'brand' ? 'Brand Dashboard' : 'Marketplace'}
              </Link>
              <button className="btn btn-secondary" onClick={logout} style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
                Logout
              </button>
            </div>
          ) : (
            <button className="btn btn-primary" onClick={() => openAuthModal('creator')}>
              Post or Apply <i className="fas fa-arrow-right"></i>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
