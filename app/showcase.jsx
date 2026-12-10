'use client';

import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { artworkHeight, artworkWidth, categories, getPackBounds, products } from './products';

const studioColors = [
  ['#edda76', '#a88b3e', '#f7edbf'], ['#a8d9e8', '#608298', '#e1f1f5'],
  ['#dadc8a', '#85874d', '#f3f2d4'], ['#bccbec', '#687ca9', '#e7edf9'],
  ['#efb6d5', '#9c5579', '#f8e3ef'], ['#a9d6e2', '#5c7b8c', '#e4f2f4'],
  ['#b8dca6', '#6e8c5c', '#e6f2df'],
];

const productInterval = 8000;

function percent(value) {
  return (value * 100).toFixed(4) + '%';
}

function getPackStyle({ outline }) {
  const { left, top, width, height } = getPackBounds(outline);
  const points = outline.map(([x, y]) => percent((x - left) / width) + ' ' + percent((y - top) / height));
  return {
    aspectRatio: width + ' / ' + height,
    backgroundSize: percent(artworkWidth / width) + ' ' + percent(artworkHeight / height),
    backgroundPosition: percent(left / (artworkWidth - width)) + ' ' + percent(top / (artworkHeight - height)),
    clipPath: 'polygon(' + points.join(',') + ')',
  };
}

const packStyles = Object.fromEntries(products.map(product => [product.id, getPackStyle(product)]));

function Pack({ product }) {
  return <span className="pack" aria-hidden="true" style={packStyles[product.id]} />;
}

export function CampaignPacks() {
  return (
    <figure className="campaign-packs" role="img" aria-label="DVEKA Glass Cleaner, Dish Wash Liquid Gel, and Hand Wash">
      {['glass', 'dish', 'hand'].map(id => (
        <div className={'campaign-pack campaign-pack-' + id} key={id}>
          <Pack product={products.find(product => product.id === id)} />
        </div>
      ))}
    </figure>
  );
}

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

export function Showcase() {
  const [active, setActive] = useState(0);
  const [renderMode, setRenderMode] = useState('photo');
  const [inView, setInView] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [keyboardFocused, setKeyboardFocused] = useState(false);
  const canvas = useRef(null);
  const renderer = useRef(null);
  const thumbnails = useRef(null);
  const selection = useRef(0);
  const product = products[active];
  const [surface, pedestal] = studioColors[active];
  const playing = !reducedMotion && !keyboardFocused && inView && pageVisible;

  useEffect(() => {
    const output = canvas.current;
    let disposed = false;
    function recoverPhoto(event) {
      event.preventDefault();
      renderer.current?.dispose();
      renderer.current = null;
      setRenderMode('photo');
    }

    output.addEventListener('webglcontextlost', recoverPhoto);
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      import('./studio-scene')
        .then(({ createStudio }) => disposed ? null : createStudio(output))
        .then(studio => {
          if (!studio) return;
          if (disposed) {
            studio.dispose();
            return;
          }
          const index = selection.current;
          studio.setProduct(products[index], studioColors[index][1]);
          renderer.current = studio;
          setRenderMode('3d');
        })
        .catch(() => { if (!disposed) setRenderMode('photo'); });
    }, { rootMargin: '256px 0px' });
    observer.observe(output);

    const visibility = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting && entry.intersectionRatio >= .15);
    }, { threshold: .15 });
    visibility.observe(output);
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    function readMotionPreference() {
      setReducedMotion(motion.matches);
    }
    function readPageVisibility() {
      setPageVisible(!document.hidden);
    }
    readMotionPreference();
    readPageVisibility();
    motion.addEventListener('change', readMotionPreference);
    document.addEventListener('visibilitychange', readPageVisibility);

    return () => {
      disposed = true;
      observer.disconnect();
      visibility.disconnect();
      motion.removeEventListener('change', readMotionPreference);
      document.removeEventListener('visibilitychange', readPageVisibility);
      output.removeEventListener('webglcontextlost', recoverPhoto);
      renderer.current?.dispose();
      renderer.current = null;
    };
  }, []);

  useEffect(() => {
    selection.current = active;
    renderer.current?.setProduct(product, pedestal);
    const rail = thumbnails.current;
    const selectedButton = rail.children[active];
    const railBounds = rail.getBoundingClientRect();
    const buttonBounds = selectedButton.getBoundingClientRect();
    if (buttonBounds.left < railBounds.left || buttonBounds.right > railBounds.right) {
      rail.scrollLeft += buttonBounds.left - railBounds.left - (rail.clientWidth - selectedButton.clientWidth) / 2;
    }
  }, [active, product, pedestal]);

  useEffect(() => {
    renderer.current?.setAutoRotate(playing);
  }, [playing, renderMode]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      setActive(index => (index + 1) % products.length);
    }, productInterval);
    return () => window.clearTimeout(timer);
  }, [active, playing]);

  function choose(index) {
    setActive((index + products.length) % products.length);
  }

  return (
    <div
      className="showcase"
      data-renderer={renderMode}
      data-playing={playing}
      role="region"
      aria-label="DVEKA product studio"
      onFocus={event => setKeyboardFocused(event.target.matches(':focus-visible'))}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setKeyboardFocused(false);
      }}
      style={{ '--surface': surface, '--pedestal': pedestal }}
    >
      <div className="studio-stage">
        <div className="studio-atmosphere" aria-hidden="true" />
        <div className="studio-caption">
          <p className="studio-label">{renderMode === '3d' ? '3D Product Studio' : 'Product Studio'}</p>
          <p className="studio-hint">{playing ? 'Auto rotation' : 'Preview'}</p>
        </div>
        <div className="studio-object" aria-hidden="true">
          <div className="studio-photo">
            <i className="studio-ring" />
            <i className="studio-plinth" />
            <Pack product={product} />
          </div>
          <canvas className="studio-canvas" ref={canvas} />
        </div>
      </div>
      <div className="studio-controls">
        <div className="studio-pagination">
          <span className="studio-count">{active + 1} of {products.length}</span>
          <div className="studio-step" role="group" aria-label="Browse featured products">
            <button type="button" aria-label="Previous featured product" onClick={() => choose(active - 1)}>Previous</button>
            <button type="button" aria-label="Next featured product" onClick={() => choose(active + 1)}>Next</button>
          </div>
        </div>
        <div className="featured-name" aria-live={playing ? 'off' : 'polite'}>
          <div className="studio-product-detail" key={product.id}>
            <p className="studio-product-category">{product.category}</p>
            <strong>{product.name}</strong>
            <p className="studio-product-size">{product.size}</p>
            <p className="studio-product-description">{product.description}</p>
          </div>
        </div>
        <a className="button button-dark studio-enquiry" href={enquiryLink(product)}>Enquire about this product</a>
      </div>
      <div className="studio-tray">
        <p>Choose a product</p>
        <div className="pack-picker" ref={thumbnails} role="group" aria-label="Choose a featured product">
          {products.map((item, index) => (
            <button key={item.id} type="button" aria-label={'Feature ' + item.name} aria-pressed={index === active} onClick={() => choose(index)} style={{ '--swatch': studioColors[index][2] }}>
              <Pack product={item} />
              <span>{item.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function enquiryLink(product) {
  const subject = encodeURIComponent('DVEKA enquiry · ' + product.name);
  const message = encodeURIComponent('Hello Dubey Enterprises,\n\nI’d like to enquire about DVEKA ' + product.name + ' (' + product.size + '). Please share availability and pricing.\n\nThank you.');
  return 'mailto:dubeydhirendra99@gmail.com?subject=' + subject + '&body=' + message;
}

const CatalogueContext = createContext(null);

export function CatalogueProvider({ children }) {
  const [category, setCategory] = useState(categories[0]);
  return <CatalogueContext.Provider value={{ category, setCategory }}>{children}</CatalogueContext.Provider>;
}

export function CategoryStrip() {
  const { category, setCategory } = useContext(CatalogueContext);

  return (
    <nav className="category-strip" aria-label="Browse by cleaning category">
      <div className="wrap category-strip-shell" data-reveal>
        <p className="category-strip-label">Browse categories</p>
        <div className="category-strip-inner">
          <div className="category-track">
            {[false, true].map(copy => (
              <div
                className={copy ? 'category-set category-set-copy' : 'category-set'}
                key={String(copy)}
                aria-hidden={copy ? 'true' : undefined}
              >
                {categories.slice(1).map(item => (
                  <a
                    key={item}
                    href="#products"
                    tabIndex={copy ? -1 : undefined}
                    aria-current={!copy && item === category ? 'true' : undefined}
                    data-selected={item === category ? 'true' : undefined}
                    onClick={() => setCategory(item)}
                  >
                    {item}
                  </a>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}

export function Collection() {
  const { category, setCategory } = useContext(CatalogueContext);
  const [selected, setSelected] = useState(null);
  const dialog = useRef(null);
  const trigger = useRef(null);
  const close = useRef(null);
  const visible = category === categories[0] ? products : products.filter(product => product.category === category);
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
      <div className={'product-grid' + (category === categories[0] ? ' product-grid-all' : '')}>
        {visible.map(product => (
          <button
            className="product-card"
            data-reveal
            type="button" key={product.id} aria-haspopup="dialog"
            onClick={event => { trigger.current = event.currentTarget; setSelected(product); }}
            onPointerMove={updatePointer} onPointerLeave={resetPointer} onPointerCancel={resetPointer}
            style={{ '--tint': product.tint }}
          >
            <span className="card-surface">
              <span className="card-visual"><span className="card-stage"><Pack product={product} /></span></span>
              <span className="card-copy">
                <span className="card-category">{product.category}</span>
                <span className="card-title">{product.name}</span>
                <span className="card-bottom"><span>{product.size}</span><span className="card-more" aria-hidden="true">View product</span></span>
              </span>
            </span>
          </button>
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
              <a className="button button-dark" href={enquiryLink(selected)}>Enquire by email</a>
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
      if (reducedMotion.matches) return;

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
