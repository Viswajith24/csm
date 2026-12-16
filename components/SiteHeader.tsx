'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Menu, X, ArrowUpRight } from 'lucide-react';

const links = [
  { label: 'The gap', href: '#why' },
  { label: 'Why now', href: '#signals' },
  { label: 'Our solution', href: '#solution' },
  { label: 'Ecosystem', href: '#ecosystem' },
  { label: 'For you', href: '#audiences' },
  { label: 'Trust', href: '#trust-layer' },
];

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  /* The header is transparent over the hero photograph (no glass veil);
     once the page scrolls it gains a clean solid warm-paper background
     so the bold nav buttons stay crisp over every section below. */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}${open ? ' is-open' : ''}`}>
      <a href="#top" className="brand" aria-label="CareerStarts home">
        <Image src="/assets/careerstarts-logo.webp" alt="CareerStarts" width={240} height={80} priority />
      </a>
      <nav className={open ? 'nav nav-open' : 'nav'} aria-label="Main navigation">
        {links.map((l) => (
          <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
            {l.label}
          </a>
        ))}
        <a className="nav-mobile-cta" href="#finale" onClick={() => setOpen(false)}>
          Let&apos;s connect <ArrowUpRight size={17} aria-hidden="true" />
        </a>
      </nav>
      <div className="header-actions">
        <a className="header-cta" href="#finale">
          Let&apos;s connect <ArrowUpRight size={17} aria-hidden="true" />
        </a>
        <button
          className="menu-toggle"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </div>
    </header>
  );
}
