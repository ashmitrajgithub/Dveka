import Image from 'next/image';
import { Collection, Showcase, SiteMotion } from './showcase';

const email = 'dubeydhirendra99@gmail.com';
const phone = '+918527323909';

function Wordmark() {
  return <span className="wordmark"><i aria-hidden="true" />DVEKA</span>;
}

export default function Home() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="site-header">
        <div className="wrap header-inner">
          <a href="#top" aria-label="DVEKA home"><Wordmark /></a>
          <nav aria-label="Main navigation">
            <a href="#products">Products</a>
            <a className="nav-about" href="#about">About</a>
            <a className="nav-contact" href="#contact">Enquire</a>
          </nav>
          <a className="button button-outline header-action" href="#contact">Trade enquiries</a>
        </div>
      </header>
      <main id="main">
        <section className="hero" id="top" aria-labelledby="hero-title">
          <div className="wrap hero-inner">
            <div className="hero-copy">
              <p className="eyebrow"><span /> DVEKA HOME CARE</p>
              <h1 id="hero-title">Everyday <em>clean.</em></h1>
              <p className="hero-description">Explore the DVEKA home care range, from dishes and glass to floors and laundry.</p>
            </div>
            <Showcase />
            <div className="hero-actions">
              <a className="button button-dark" href="#products">Explore the full range</a>
            </div>
          </div>
        </section>
        <section className="wrap catalog" id="products" aria-labelledby="products-title">
          <div className="section-heading" data-reveal>
            <h2 id="products-title">Shop by category.</h2>
            <p>Seven cleaning essentials for the rooms you use every day.</p>
          </div>
          <Collection />
        </section>
        <section className="about" id="about" aria-labelledby="about-title">
          <div className="wrap about-inner">
            <figure className="about-image" data-reveal>
              <Image src="/assets/dveka-logo.jpg" alt="DVEKA" width={1600} height={791} sizes="(max-width: 760px) 80vw, 42vw" />
            </figure>
            <div className="about-copy" data-reveal>
              <p className="eyebrow"><span /> ABOUT DVEKA</p>
              <h2 id="about-title">By Dubey Enterprises.</h2>
              <p>DVEKA is the home cleaning range from Dubey Enterprises in Ghaziabad, Uttar Pradesh. The collection covers daily care for dishes, hands, bathrooms, glass, floors and laundry.</p>
              <a className="button button-dark" href="#contact">Talk to Dubey Enterprises</a>
            </div>
          </div>
        </section>
        <section className="contact" id="contact" aria-labelledby="contact-title">
          <div className="wrap contact-inner" data-reveal>
            <div>
              <p className="eyebrow"><span /> PRODUCT &amp; TRADE ENQUIRIES</p>
              <h2 id="contact-title">Let’s talk DVEKA.</h2>
              <p>Contact Dubey Enterprises for product availability, bulk orders and trade enquiries.</p>
            </div>
            <address className="contact-links">
              <a href={'tel:' + phone}><span>Call Dubey Enterprises</span><strong>+91 85273 23909</strong></a>
              <a href={'mailto:' + email}><span>Email Dubey Enterprises</span><strong>{email}</strong></a>
            </address>
          </div>
        </section>
      </main>
      <footer>
        <div className="wrap footer-inner">
          <a href="#top" className="footer-brand"><Image src="/assets/dveka-logo.jpg" alt="DVEKA home" width={120} height={59} /></a>
          <div><strong>Dubey Enterprises</strong><p>Ghaziabad, Uttar Pradesh, India</p></div>
          <a href="#top" className="top-link">Back to top</a>
        </div>
      </footer>
      <SiteMotion />
    </>
  );
}
