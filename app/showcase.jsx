'use client';

import { useEffect, useRef, useState } from 'react';
import { categories, products } from './products';

const featured = ['dish', 'hand', 'glass'].map(id => products.find(product => product.id === id));
const featureColors = ['#7be0ff', '#f7a4dc', '#77ddff'];
const artworkWidth = 1536;
const artworkHeight = 1024;

function percent(value) {
  return (value * 100).toFixed(4) + '%';
}

function getPackStyle({ outline }) {
  const left = Math.min(...outline.map(([x]) => x));
  const right = Math.max(...outline.map(([x]) => x));
  const top = Math.min(...outline.map(([, y]) => y));
  const bottom = Math.max(...outline.map(([, y]) => y));
  const width = right - left;
  const height = bottom - top;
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
  const gestureOrigin = useRef(null);
  const product = featured[active];

  function changeFeatured(offset) {
    setActive(index => (index + offset + featured.length) % featured.length);
  }

  function startGesture(event) {
    if (!event.isPrimary || event.button !== 0) return;
    gestureOrigin.current = { x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function finishGesture(event) {
    const origin = gestureOrigin.current;
    gestureOrigin.current = null;
    if (!event.isPrimary || !origin) return;
    const horizontal = event.clientX - origin.x;
    const vertical = event.clientY - origin.y;
    if (Math.abs(horizontal) > Math.max(44, Math.abs(vertical))) {
      changeFeatured(horizontal < 0 ? 1 : -1);
    }
  }

  function cancelGesture(event) {
    gestureOrigin.current = null;
    resetPointer(event);
  }

  return (
    <div className="showcase" style={{ '--accent': featureColors[active] }} role="region" aria-label="Featured products">
      <div
        className="stage" aria-hidden="true"
        onPointerMove={updatePointer} onPointerLeave={resetPointer} onPointerCancel={cancelGesture}
        onPointerDown={startGesture} onPointerUp={finishGesture} onLostPointerCapture={cancelGesture}
      >
        <div className="stage-space">
          <div className="stage-halo" />
          <div className="waterline" />
          <div className="deck-shadow" />
          {featured.map((item, index) => {
            const position = ['center', 'right', 'left'][(index - active + featured.length) % featured.length];
            return <div className={'stage-pack stage-' + position} key={item.id}><Pack product={item} /></div>;
          })}
        </div>
      </div>
      <div className="stage-controls">
        <div className="featured-name" aria-live="polite">
          <strong>{product.name}</strong><span>{product.size}</span>
        </div>
        <div className="pack-picker" role="group" aria-label="Choose a featured product">
          {featured.map((item, index) => (
            <button key={item.id} type="button" aria-label={'Feature ' + item.name} aria-pressed={index === active} onClick={() => setActive(index)}>
              <Pack product={item} />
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

export function Collection() {
  const [category, setCategory] = useState(categories[0]);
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
      <div className="filter-row">
        <div className="filters" role="group" aria-label="Filter products">
          {categories.map(item => (
            <button key={item} type="button" aria-pressed={item === category} onClick={() => setCategory(item)}>{item}</button>
          ))}
        </div>
        <p className="result-count" role="status">{visible.length} {visible.length === 1 ? 'product' : 'products'}</p>
      </div>
      <div className="product-grid">
        {visible.map(product => (
          <button
            className="product-card" type="button" key={product.id} aria-haspopup="dialog"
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
      <dialog ref={dialog} onClose={dismissProduct} aria-labelledby="dialog-title">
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
    if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
    const observer = new IntersectionObserver(entries => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        target.animate(
          [{ opacity: .55, transform: 'translateY(18px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 550, easing: 'cubic-bezier(.2,.65,.3,1)' },
        );
        observer.unobserve(target);
      }
    }, { threshold: .12 });
    document.querySelectorAll('[data-reveal]').forEach(element => observer.observe(element));
    return () => observer.disconnect();
  }, []);
  return null;
}
