'use client';

import { useEffect, useRef, useState } from 'react';
import { artworkHeight, artworkWidth, categories, getPackBounds, products } from './products';

const studioColors = [
  ['#657494', '#334c84', '#eee8d4'], ['#3c7599', '#275579', '#dce9ef'],
  ['#778056', '#485a3a', '#eeedd8'], ['#536da4', '#334d83', '#e0e5f5'],
  ['#8a5875', '#64496e', '#f1e1e9'], ['#447685', '#284f68', '#dae8e9'],
  ['#517e65', '#31583f', '#e3ecdf'],
];

const defaultOrientation = { pitch: .02, yaw: .17 };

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
    <figure className="campaign-packs" role="img" aria-label="DVEKA Glass Cleaner, Dish Wash Liquid Gel, and Hand Wash on a sunlit kitchen counter">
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
  const [paperTurn, setPaperTurn] = useState(0);
  const canvas = useRef(null);
  const renderer = useRef(null);
  const thumbnails = useRef(null);
  const drag = useRef(null);
  const orientation = useRef(defaultOrientation);
  const selection = useRef(0);
  const product = products[active];
  const [surface, pedestal] = studioColors[active];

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
          studio.orient(orientation.current.pitch, orientation.current.yaw);
          renderer.current = studio;
          setRenderMode('3d');
        })
        .catch(() => { if (!disposed) setRenderMode('photo'); });
    }, { rootMargin: '256px 0px' });
    observer.observe(output);

    return () => {
      disposed = true;
      observer.disconnect();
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

  function turn(pitch, yaw) {
    orientation.current = {
      pitch: Math.min(.24, Math.max(-.24, pitch)),
      yaw: Math.min(.88, Math.max(-.88, yaw)),
    };
    renderer.current?.orient(orientation.current.pitch, orientation.current.yaw);
    if (!renderer.current) setPaperTurn(orientation.current.yaw * 32);
  }

  function choose(index) {
    turn(defaultOrientation.pitch, defaultOrientation.yaw);
    setActive((index + products.length) % products.length);
  }

  function startDrag(event) {
    if (!event.isPrimary || event.button !== 0) return;
    drag.current = { x: event.clientX, y: event.clientY, ...orientation.current };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveDrag(event) {
    const origin = drag.current;
    if (!event.isPrimary || !origin) return;
    turn(origin.pitch + (event.clientY - origin.y) * .003, origin.yaw + (event.clientX - origin.x) * .008);
  }

  function endDrag() {
    drag.current = null;
  }

  return (
    <div className="showcase" data-renderer={renderMode} role="region" aria-label="DVEKA product studio" style={{ '--surface': surface, '--pedestal': pedestal }}>
      <div className="studio-stage">
        <div className="studio-atmosphere" aria-hidden="true" />
        <div className="studio-caption">
          <p className="studio-label">{renderMode === '3d' ? '3D Product Studio' : 'Product Studio'}</p>
          <p className="studio-hint">Drag to rotate</p>
        </div>
        <div
          className="studio-object" aria-hidden="true"
          onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag}
          onPointerCancel={endDrag} onLostPointerCapture={endDrag}
        >
          <div className="studio-photo" style={{ '--turn': paperTurn + 'deg' }}>
            <i className="studio-ring" />
            <i className="studio-plinth" />
            <Pack product={product} />
          </div>
          <canvas className="studio-canvas" ref={canvas} />
        </div>
        <div className="studio-turn" role="group" aria-label="Rotate the featured product">
          <button type="button" onClick={() => turn(.02, orientation.current.yaw - .36)}>Turn left</button>
          <button type="button" onClick={() => turn(.02, orientation.current.yaw + .36)}>Turn right</button>
        </div>
      </div>
      <div className="studio-controls">
        <div className="studio-selection">
          <div className="featured-name" aria-live="polite">
            <strong>{product.name}</strong>
            <span>{product.size} <i aria-hidden="true">·</i> {active + 1} of {products.length}</span>
          </div>
          <div className="studio-step" role="group" aria-label="Browse featured products">
            <button type="button" aria-label="Previous featured product" onClick={() => choose(active - 1)}>Prev</button>
            <button type="button" aria-label="Next featured product" onClick={() => choose(active + 1)}>Next</button>
          </div>
        </div>
        <div className="pack-picker" ref={thumbnails} role="group" aria-label="Choose a featured product">
          {products.map((item, index) => (
            <button key={item.id} type="button" aria-label={'Feature ' + item.name} aria-pressed={index === active} onClick={() => choose(index)} style={{ '--swatch': studioColors[index][2] }}>
              <Pack product={item} />
            </button>
          ))}
        </div>
        <a className="studio-enquiry" href={enquiryLink(product)}>Enquire about this product</a>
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
      <div className="filter-row" data-reveal>
        <div className="filters" role="group" aria-label="Filter products">
          {categories.map(item => (
            <button key={item} type="button" aria-pressed={item === category} onClick={() => setCategory(item)}>{item}</button>
          ))}
        </div>
        <p className="result-count" role="status">{visible.length} {visible.length === 1 ? 'product' : 'products'}</p>
      </div>
      <div className="product-grid" data-reveal>
        {visible.map(product => (
          <button
            className={category === categories[0] && product.id === 'dish' ? 'product-card product-feature' : 'product-card'}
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
    const hero = document.querySelector('.hero');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const revealed = new WeakSet();
    let stopMotion = () => {};

    function syncMotion() {
      stopMotion();
      if (reducedMotion.matches) return;

      const animations = new Set();
      const observer = new IntersectionObserver(entries => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue;
          observer.unobserve(target);
          revealed.add(target);
          if (target.contains(document.activeElement)) continue;
          const animation = target.animate([
            { opacity: .36, transform: 'translate3d(0, 24px, 0)' },
            { opacity: 1, transform: 'translate3d(0, 0, 0)' },
          ], { duration: 620, easing: 'cubic-bezier(.2,.72,.25,1)' });
          animations.add(animation);
          animation.addEventListener('finish', () => animations.delete(animation), { once: true });
        }
      }, { threshold: .08, rootMargin: '0px 0px 4% 0px' });
      document.querySelectorAll('[data-reveal]').forEach(element => {
        if (!revealed.has(element)) observer.observe(element);
      });

      let frame = 0;
      function readScroll() {
        frame = 0;
        const { top, height } = hero.getBoundingClientRect();
        const progress = Math.max(0, Math.min(1, -top / height));
        hero.style.setProperty('--campaign-scroll', (progress * 28).toFixed(2) + 'px');
      }
      function scheduleScroll() {
        if (!frame) frame = requestAnimationFrame(readScroll);
      }
      window.addEventListener('scroll', scheduleScroll, { passive: true });
      window.addEventListener('resize', scheduleScroll);
      scheduleScroll();

      stopMotion = () => {
        observer.disconnect();
        animations.forEach(animation => animation.cancel());
        window.removeEventListener('scroll', scheduleScroll);
        window.removeEventListener('resize', scheduleScroll);
        cancelAnimationFrame(frame);
        hero.style.removeProperty('--campaign-scroll');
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
