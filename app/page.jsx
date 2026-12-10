import Image from 'next/image';
import { SiteHeader } from './site-header';
import { CampaignPacks, CatalogueProvider, CategoryStrip, Collection, Showcase, SiteMotion } from './showcase';

const email = 'dubeydhirendra99@gmail.com';
const phone = '+918527323909';

export default function Home() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <SiteHeader />
      <main id="main">
        <section className="hero" id="top" aria-labelledby="hero-title">
          <div className="wrap hero-inner">
            <div className="hero-copy">
              <p className="eyebrow">DVEKA HOME CARE</p>
              <h1 id="hero-title">Clean feels <em>good.</em></h1>
              <p className="hero-description">Everyday essentials for a fresher kitchen, bathroom and laundry.</p>
            </div>
            <CampaignPacks />
            <div className="hero-actions">
              <a className="button button-dark" href="#products">Explore the range</a>
            </div>
          </div>
        </section>
        <CatalogueProvider>
          <CategoryStrip />
          <section className="catalog wrap" id="products" aria-labelledby="products-title">
            <div className="section-heading catalog-heading" data-reveal>
              <h2 id="products-title">The DVEKA range</h2>
              <p>Find the right product for every room.</p>
            </div>
            <Collection />
          </section>
        </CatalogueProvider>
        <section className="campaign-studio" id="studio" aria-labelledby="studio-title">
          <div className="wrap campaign-studio-inner">
            <div className="campaign-studio-heading" data-reveal>
              <p className="eyebrow">3D SHOWROOM</p>
              <h2 id="studio-title">Get to know the range.</h2>
              <p>See each pack rotate in 3D. The showroom moves to the next product every eight seconds.</p>
            </div>
            <div className="studio-reveal" data-reveal><Showcase /></div>
          </div>
        </section>
        <section className="about" id="about" aria-labelledby="about-title">
          <div className="wrap about-inner">
            <div className="about-copy" data-reveal>
              <p className="eyebrow"><span /> ABOUT DVEKA</p>
              <h2 id="about-title">Home care by Dubey Enterprises.</h2>
              <p>Based in Ghaziabad, Uttar Pradesh, Dubey Enterprises brings seven everyday cleaning products together under DVEKA.</p>
              <a className="button button-dark" href="#contact">Contact Dubey Enterprises</a>
            </div>
            <figure className="about-image" data-reveal>
              <Image src="/assets/dveka-logo.jpg" alt="DVEKA" width={1600} height={791} sizes="(max-width: 760px) 80vw, 42vw" />
            </figure>
          </div>
        </section>
        <section className="contact" id="contact" aria-labelledby="contact-title">
          <div className="wrap contact-inner">
            <div data-reveal>
              <p className="eyebrow"><span /> PRODUCT &amp; TRADE ENQUIRIES</p>
              <h2 id="contact-title">Let’s talk DVEKA.</h2>
              <p>Contact Dubey Enterprises for product availability, bulk orders and trade enquiries.</p>
            </div>
            <address className="contact-links" data-reveal>
              <a href={'tel:' + phone}><span>Phone</span><strong>+91 85273 23909</strong></a>
              <a href={'mailto:' + email}><span>Email</span><strong>{email}</strong></a>
            </address>
          </div>
        </section>
      </main>
      <footer>
        <div className="wrap footer-inner" data-reveal>
          <a href="#top" className="footer-brand"><Image src="/assets/dveka-logo.jpg" alt="DVEKA home" width={120} height={59} /></a>
          <div><strong>Dubey Enterprises</strong><p>Ghaziabad, Uttar Pradesh, India</p></div>
          <nav className="footer-nav" aria-label="Footer navigation">
            <a href="#products">Products</a>
            <a href="#studio">3D showroom</a>
            <a href="#contact">Contact</a>
            <a href="#top">Back to top</a>
          </nav>
        </div>
      </footer>
      <SiteMotion />
    </>
  );
}
