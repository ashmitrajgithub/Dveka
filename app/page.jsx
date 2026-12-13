import Image from 'next/image';
import { SiteHeader } from './site-header';
import { CatalogueProvider, CategoryStrip, Collection, Showcase, SiteMotion } from './showcase';

import { featuredProduct, productPath, products } from './products';
import { business, featuredSocial, pageMetadata, siteUrl } from './seo';
import { StructuredData } from './structured-data';

export const metadata = pageMetadata({
  title: 'DVEKA Home Care | Liquid Detergent in Ghaziabad',
  description: 'Discover DVEKA’s 5-litre liquid detergent at ₹400 MRP with free home delivery across Ghaziabad. Explore the full Dubey Enterprises home cleaning range.',
  path: '/',
  ...featuredSocial,
});

const email = 'dubeydhirendra99@gmail.com';
const phone = '+918527323909';

export default function Home() {
  return (
    <>
      <StructuredData data={{ '@graph': [
        business,
        { '@type': 'WebSite', name: 'DVEKA Home Care', url: siteUrl('/'), publisher: { '@id': business['@id'] }, inLanguage: 'en-IN' },
        { '@type': 'ItemList', itemListElement: products.map((product, index) => ({
          '@type': 'ListItem', position: index + 1, name: product.name, url: siteUrl(productPath(product)),
        })) },
      ] }} />
      <SiteHeader />
      <main id="main">
        <section className="hero" id="top" aria-labelledby="hero-title">
          <div className="wrap hero-inner">
            <div className="hero-copy">
              <p className="eyebrow">DVEKA HOME CARE · LAUNDRY</p>
              <h1 id="hero-title">Liquid <em>detergent.</em></h1>
              <p className="hero-description">Premium laundry care for machine and hand washing. Free home delivery across Ghaziabad.</p>
            </div>
            <figure className="hero-product">
              <Image src={featuredProduct.photo} alt={featuredProduct.photoAlt} width={552} height={850} preload sizes="(max-width: 760px) 60vw, 34vw" />
            </figure>
            <div className="hero-actions">
              <p className="hero-price">5 litres <span aria-hidden="true">·</span> ₹400 MRP</p>
              <div className="action-row">
                <a className="button button-dark" href={productPath(featuredProduct)}>View liquid detergent</a>
                <a className="button button-outline" href="#products">Explore the range</a>
              </div>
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
              <p>Explore rotating product previews and the flagship detergent bottle. The showroom moves to the next product every eight seconds.</p>
            </div>
            <div className="studio-reveal" data-reveal><Showcase /></div>
          </div>
        </section>
        <section className="about" id="about" aria-labelledby="about-title">
          <div className="wrap about-inner">
            <div className="about-copy" data-reveal>
              <p className="eyebrow"><span /> ABOUT DVEKA</p>
              <h2 id="about-title">Home care by Dubey Enterprises.</h2>
              <p>Based in Ghaziabad, Uttar Pradesh, Dubey Enterprises brings eight everyday cleaning products together under DVEKA.</p>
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
