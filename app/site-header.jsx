'use client';

import { useRef } from 'react';

const sections = [
  { id: 'products', label: 'Products' },
  { id: 'studio', label: 'Product gallery' },
  { id: 'about', label: 'About DVEKA' },
];

export function SiteHeader() {
  const disclosure = useRef(null);
  const summary = useRef(null);

  function closeMenu() {
    disclosure.current.open = false;
  }

  function handleKeyDown(event) {
    if (event.key !== 'Escape' || !disclosure.current.open) return;
    event.stopPropagation();
    closeMenu();
    summary.current.focus();
  }

  return (
    <header className="site-header"><a className="skip" href="#main">Skip to content</a>
      <div className="wrap header-inner">
        <a className="brand-home" href="/" aria-label="DVEKA home" onClick={closeMenu}>
          <span className="wordmark"><i aria-hidden="true" />DVEKA</span>
        </a>
        <nav className="primary-nav" aria-label="Main navigation">
          {sections.map(section => <a key={section.id} href={'/#' + section.id}>{section.label}</a>)}
        </nav>
        <div className="header-tools">
          <a className="button button-dark header-action" href="/#contact" onClick={closeMenu}>
            <span className="header-action-label">Trade enquiries</span>
            <span className="header-action-compact">Enquire</span>
          </a>
          <details ref={disclosure} className="mobile-menu" onKeyDown={handleKeyDown}>
            <summary ref={summary}><span className="menu-icon" aria-hidden="true" />Menu</summary>
            <nav className="mobile-links" aria-label="Mobile navigation">
              {sections.map(section => <a key={section.id} href={'/#' + section.id} onClick={closeMenu}>{section.label}</a>)}
              <a href="/#contact" onClick={closeMenu}>Contact</a>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
