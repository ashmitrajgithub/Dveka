'use client';

import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { categories, productPath, products } from './products';
import { Pack, percent } from './pack';

function updatePointer(event) {
  if (event.pointerType !== 'mouse' || !window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
  const target = event.currentTarget;
  const bounds = target.getBoundingClientRect();
  const horizontal = (event.clientX - bounds.left) / bounds.width - .5;
  const vertical = (event.clientY - bounds.top) / bounds.height - .5;
  target.style.setProperty('--tilt-x', (-vertical * 18) + 'deg');
  target.style.setProperty('--tilt-y', (horizontal * 24) + 'deg');
  target.style.setProperty('--light-x', percent(horizontal + .5));
  target.style.setProperty('--light-y', percent(vertical + .5));
}

function resetPointer({ currentTarget }) {
  for (const name of ['--tilt-x', '--tilt-y', '--light-x', '--light-y']) currentTarget.style.removeProperty(name);
}

export function ProductGallery() {
  const [product, setProduct] = useState(products[0]);

  return (
    <div className="product-gallery">
      <div className="gallery-feature" id="gallery-preview" style={{ '--gallery-tint': product.tint }}>
        <figure className="gallery-art">
          <div className="gallery-pack" key={product.id}><Pack product={product} /></div>
        </figure>
        <div className="gallery-info">
          <div className="gallery-product" key={product.id}>
            <p className="gallery-category">{product.price ? 'Flagship product · ' + product.category : product.category}</p>
            <h3>{product.name}</h3>
            <p>{product.description}</p>
            <dl className="gallery-specs">
              <div><dt>Pack size</dt><dd>{product.size}</dd></div>
              {product.price && <div><dt>MRP</dt><dd>₹{product.price}</dd></div>}
            </dl>
          </div>
          <a className="button gallery-link" href={productPath(product)}>View product details</a>
        </div>
      </div>
      <p className="gallery-status" role="status">{product.name} selected</p>
      <div className="gallery-picker" role="group" aria-label="Choose a product to preview">
        {products.map(item => (
          <button
            key={item.id}
            type="button"
            aria-pressed={product === item}
            aria-controls="gallery-preview"
            onClick={() => setProduct(item)}
            style={{ '--gallery-tint': item.tint }}
          >
            <span className="gallery-thumb" aria-hidden="true"><Pack product={item} /></span>
            <span>{item.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

const CatalogueContext = createContext(null);

export function CatalogueProvider({ children }) {
  const [category, setCategory] = useState(categories[0]);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const mobile = window.matchMedia('(max-width: 600px)');
    function resetSearch(event) {
      if (!event.matches) setQuery('');
    }
    mobile.addEventListener('change', resetSearch);
    return () => mobile.removeEventListener('change', resetSearch);
  }, []);

  return <CatalogueContext.Provider value={{ category, setCategory, query, setQuery }}>{children}</CatalogueContext.Provider>;
}

export function MobileCatalogueControls() {
  const { category, setCategory, query, setQuery } = useContext(CatalogueContext);

  return (
    <div className="wrap mobile-store-only mobile-catalogue-controls">
      <form role="search" aria-label="Search DVEKA products" className="mobile-search" onSubmit={event => {
        event.preventDefault();
        document.getElementById('products-title').focus();
      }}>
        <span className="search-icon" aria-hidden="true" />
        <input type="search" aria-label="Search products" placeholder="Search products" value={query} onChange={event => {
          setQuery(event.target.value);
          setCategory(categories[0]);
        }} />
        <button type="submit">Search</button>
      </form>
      <nav className="mobile-category-chips" aria-label="Product categories">
        {categories.map(item => (
          <a key={item} href="#products" aria-current={item === category && !query ? 'true' : undefined} onClick={() => {
            setQuery('');
            setCategory(item);
          }}>{item === categories[0] ? 'Catalogue' : item}</a>
        ))}
      </nav>
    </div>
  );
}

export function CategoryStrip() {
  const { category, setCategory } = useContext(CatalogueContext);

  return (
    <nav className="category-strip" aria-label="Browse by cleaning category">
      <div className="wrap category-strip-shell" data-reveal>
        <p className="category-strip-label">Browse categories</p>
        <div className="category-strip-inner">
          <div className="category-track">
            <div className="category-set">
              {categories.slice(1).map(item => (
                <a
                  key={item}
                  href="#products"
                  aria-current={item === category ? 'true' : undefined}
                  data-selected={item === category ? 'true' : undefined}
                  onClick={() => setCategory(item)}
                >
                  {item}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}

export function Collection() {
  const { category, setCategory, query, setQuery } = useContext(CatalogueContext);
  const [selected, setSelected] = useState(null);
  const dialog = useRef(null);
  const trigger = useRef(null);
  const close = useRef(null);
  const terms = query.trim().toLowerCase().split(/\s+/);
  const visible = products.filter(product =>
    (category === categories[0] || product.category === category) &&
    terms.every(term => [product.name, product.category, product.size, product.description].join(' ').toLowerCase().includes(term)),
  );
  const selectedIndex = visible.indexOf(selected);

  useEffect(() => {
    if (selected && !dialog.current.open) {
      dialog.current.showModal();
      close.current.focus();
    }
  }, [selected]);

  function stepProduct(offset) {
    setSelected(visible[(selectedIndex + offset + visible.length) % visible.length]);
  }

  function dismissProduct() {
    setSelected(null);
    trigger.current?.focus();
  }

  return (
    <>
      <div className="filter-row" data-reveal>
        <div className="filters" role="group" aria-label="Filter products">
          {categories.map(item => (
            <button key={item} type="button" aria-pressed={item === category} onClick={() => setCategory(item)}>{item}</button>
          ))}
        </div>
        <p className="result-count" role="status">{visible.length} {visible.length === 1 ? 'product' : 'products'}</p>
      </div>
      {visible.length === 0 && (
        <div className="empty-search">
          <p>No products match your search.</p>
          <button className="button button-outline" type="button" onClick={() => setQuery('')}>Clear search</button>
        </div>
      )}
      <div className={'product-grid' + (category === categories[0] ? ' product-grid-all' : '')}>
        {visible.map(product => (
          <a
            className="product-card"
            data-reveal
            href={productPath(product)} key={product.id} aria-haspopup="dialog"
            onClick={event => {
              if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
              event.preventDefault();
              trigger.current = event.currentTarget;
              setSelected(product);
            }}
            onPointerMove={updatePointer} onPointerLeave={resetPointer} onPointerCancel={resetPointer}
            style={{ '--tint': product.tint }}
          >
            <span className="card-surface">
              <span className="card-visual"><span className="card-stage"><Pack product={product} /></span></span>
              <span className="card-copy">
                <span className="card-category">{product.category}</span>
                <span className="card-title">{product.name}</span>
                <span className="card-bottom"><span>{product.size}{product.price && ' · ₹' + product.price}</span><span className="card-more" aria-hidden="true">View product</span></span>
              </span>
            </span>
          </a>
        ))}
      </div>
      <dialog
        ref={dialog}
        onClose={dismissProduct}
        onClick={event => { if (event.target === event.currentTarget) dialog.current.close(); }}
        aria-labelledby="dialog-title"
      >
        {selected && (
          <div className="dialog-inner" style={{ '--tint': selected.tint }}>
            <form method="dialog"><button ref={close} className="close" aria-label="Close product details">×</button></form>
            <div className="dialog-visual"><Pack product={selected} /></div>
            <div className="dialog-copy">
              <p className="eyebrow"><span /> {selected.category}</p>
              <h2 id="dialog-title" aria-live="polite">{selected.name}</h2>
              <p>{selected.description}</p>
              <p className="dialog-size">Pack size {selected.size}</p>
              <a className="button button-dark" href={productPath(selected)}>Full product details</a>
              {visible.length > 1 && (
                <div className="dialog-navigation" role="group" aria-label="Browse products">
                  <button type="button" onClick={() => stepProduct(-1)}>Previous</button>
                  <button type="button" onClick={() => stepProduct(1)}>Next product</button>
                </div>
              )}
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}

export function SiteMotion() {
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const revealed = new WeakSet();
    let stopMotion = () => {};

    function syncMotion() {
      stopMotion();
      if (reducedMotion.matches || !window.IntersectionObserver || !Element.prototype.animate) return;

      const animations = new Set();
      const observer = new IntersectionObserver(entries => {
        let stagger = 0;
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue;
          observer.unobserve(target);
          revealed.add(target);
          if (target.contains(document.activeElement)) continue;
          const animation = target.animate([
            { opacity: .38, transform: 'translateY(17px)' },
            { opacity: 1, transform: 'translateY(0)' },
          ], { duration: 530, delay: Math.min(stagger, 105), fill: 'backwards', easing: 'cubic-bezier(.2,.72,.25,1)' });
          stagger += 35;
          animations.add(animation);
          animation.addEventListener('finish', () => animations.delete(animation), { once: true });
        }
      }, { threshold: .09, rootMargin: '0px 0px 4% 0px' });

      const observe = element => {
        if (!revealed.has(element)) observer.observe(element);
      };
      document.querySelectorAll('[data-reveal]').forEach(observe);
      const productGrid = document.querySelector('.product-grid');
      const productsChanged = new MutationObserver(records => {
        for (const record of records) {
          for (const node of record.addedNodes) {
            if (node instanceof Element && node.matches('[data-reveal]')) observe(node);
          }
          for (const node of record.removedNodes) {
            if (node instanceof Element) observer.unobserve(node);
          }
        }
      });
      if (productGrid) productsChanged.observe(productGrid, { childList: true });

      stopMotion = () => {
        observer.disconnect();
        productsChanged.disconnect();
        animations.forEach(animation => animation.cancel());
      };
    }

    syncMotion();
    reducedMotion.addEventListener('change', syncMotion);
    return () => {
      stopMotion();
      reducedMotion.removeEventListener('change', syncMotion);
    };
  }, []);
  return null;
}
