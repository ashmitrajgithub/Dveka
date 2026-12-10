import Image from 'next/image';
import { CampaignPacks, Collection, Showcase, SiteMotion } from './showcase';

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
            <a className="nav-about" href="#studio">3D showroom</a>
            <a className="nav-contact" href="#contact">Enquire</a>
          </nav>
          <a className="button button-outline header-action" href="#contact">Trade enquiries</a>
        </div>
      </header>
      <main id="main">
        <section className="hero" id="top" aria-labelledby="hero-title">
          <div className="campaign-setting" aria-hidden="true" />
          <div className="wrap hero-inner">
            <div className="hero-copy">
              <p className="eyebrow"><span /> DVEKA HOME CARE</p>
              <h1 id="hero-title">Make home <em>feel fresh.</em></h1>
              <p className="hero-description">Cleaning essentials for the kitchen, bathroom and laundry.</p>
            </div>
            <CampaignPacks />
            <div className="hero-actions">
              <a className="button button-dark" href="#products">Explore all 7 products</a>
            </div>
          </div>
        </section>
        <section className="wrap catalog" id="products" aria-labelledby="products-title">
          <div className="section-heading" data-reveal>
            <p className="eyebrow"><span /> THE DVEKA RANGE</p>
            <h2 id="products-title">Care for every room.</h2>
            <p>Browse the range by category for your daily cleaning routine.</p>
          </div>
          <Collection />
        </section>
        <section className="campaign-studio" id="studio" aria-labelledby="studio-title">
          <div className="wrap campaign-studio-inner">
            <div className="campaign-studio-heading" data-reveal>
              <p className="eyebrow"><span /> INTERACTIVE SHOWROOM</p>
              <h2 id="studio-title">See every pack up close.</h2>
              <p>Choose one of the seven products, then drag or use the turn buttons to explore the pack.</p>
            </div>
            <Showcase />
          </div>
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
