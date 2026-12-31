'use client';

import { useEffect, useId, useState } from 'react';
import Link from 'next/link';

export default function MobileNavMenu({ links, buttonLabel = 'Open navigation menu' }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  useEffect(() => {
    if (!open) return undefined;

    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };

    const desktopQuery = window.matchMedia('(min-width: 769px)');
    const closeOnDesktop = (event) => {
      if (event.matches) setOpen(false);
    };

    document.addEventListener('keydown', closeOnEscape);
    desktopQuery.addEventListener('change', closeOnDesktop);

    return () => {
      document.removeEventListener('keydown', closeOnEscape);
      desktopQuery.removeEventListener('change', closeOnDesktop);
    };
  }, [open]);

  return (
    <div className="lp-mobile-nav">
      <button
        type="button"
        className="lp-mobile-menu-btn"
        aria-label={open ? 'Close navigation menu' : buttonLabel}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        <i className={`fas ${open ? 'fa-xmark' : 'fa-bars'}`} aria-hidden="true"></i>
      </button>

      <div id={panelId} className={`lp-mobile-menu${open ? ' is-open' : ''}`}>
        <nav aria-label="Mobile navigation">
          {links.map((link) =>
            link.href.startsWith('/') ? (
              <Link key={`${link.href}-${link.label}`} href={link.href} onClick={() => setOpen(false)}>
                {link.label}
              </Link>
            ) : (
              <a key={`${link.href}-${link.label}`} href={link.href} onClick={() => setOpen(false)}>
                {link.label}
              </a>
            )
          )}
        </nav>
      </div>
    </div>
  );
}
