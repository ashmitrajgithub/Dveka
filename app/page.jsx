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
      <header className="site-header" id="top">
        <div className="wrap header-inner">
          <a href="#top" aria-label="DVEKA home"><Wordmark /></a>
          <nav aria-label="Main navigation">
            <a href="#products">Products</a>
            <a href="#about">About</a>
            <a href="#contact">Contact</a>
          </nav>
          <a className="button button-outline header-action" href="#contact">Trade enquiries</a>
        </div>
      </header>
      <main id="main">
        <section className="hero" aria-labelledby="hero-title">
          <div className="wrap hero-inner">
            <div className="hero-copy">
              <p className="eyebrow"><span /> DVEKA HOME CARE</p>
              <h1 id="hero-title">A brighter<br /><em>kind of clean.</em></h1>
              <p className="hero-description">Everyday cleaning essentials for the kitchen, bathroom, laundry and all the spaces in between.</p>
              <div className="hero-actions">
                <a className="button button-yellow" href="#products">Explore the range</a>
                <a className="button button-outline" href="#contact">Get in touch</a>
              </div>
            </div>
            <Showcase />
          </div>
        </section>
        <div className="range-strip">
          <div className="wrap strip-inner">
            <span><i />Kitchen care</span><span><i />Surface care</span><span><i />Bathroom &amp; hand care</span><span><i />Laundry care</span>
          </div>
        </div>
        <section className="wrap catalog" id="products" aria-labelledby="products-title">
          <div className="section-heading" data-reveal>
            <p className="eyebrow"><span /> THE PRODUCT RANGE</p>
            <h2 id="products-title">Meet the collection.</h2>
            <p>Find the right product for your daily routine and enquire about pack sizes and availability.</p>
          </div>
          <Collection />
        </section>
        <section className="about" id="about" aria-labelledby="about-title">
          <div className="wrap about-inner" data-reveal>
            <figure className="about-image">
              <Image src="/assets/dveka-range.jpg" alt="The full DVEKA product range" width={1536} height={1024} sizes="(max-width: 760px) 100vw, 50vw" />
            </figure>
            <div className="about-copy">
              <p className="eyebrow"><span /> ABOUT DVEKA</p>
              <h2 id="about-title">Made for everyday routines.</h2>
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
