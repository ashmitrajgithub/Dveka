import Image from 'next/image';
import { notFound } from 'next/navigation';
import { Pack } from '../../pack';
import { enquiryLink, featuredProduct, productPath, products, productSlug } from '../../products';
import { business, featuredSocial, pageMetadata, siteUrl } from '../../seo';
import { SiteHeader } from '../../site-header';
import { SiteMotion } from '../../showcase';
import { StructuredData } from '../../structured-data';

export const dynamicParams = false;

export function generateStaticParams() {
  return products.map(product => ({ slug: productSlug(product) }));
}

async function getProduct(params) {
  const { slug } = await params;
  const product = products.find(item => productSlug(item) === slug);
  if (!product) notFound();
  return product;
}

export async function generateMetadata({ params }) {
  const product = await getProduct(params);
  const featured = product === featuredProduct;
  return pageMetadata({
    title: 'DVEKA ' + product.name + ' ' + product.size + (featured ? ' | ₹400 in Ghaziabad' : ''),
    description: product.description + (featured ? ' ₹400 MRP with free home delivery across Ghaziabad.' : ' Explore the ' + product.size + ' pack and contact Dubey Enterprises for availability.'),
    path: productPath(product),
    ...featuredSocial,
    ...(!featured && { image: '/assets/dveka-range.jpg', imageAlt: 'DVEKA home cleaning product range by Dubey Enterprises', width: 1536, height: 1024 }),
  });
}

export default async function ProductPage({ params }) {
  const product = await getProduct(params);
  const featured = product === featuredProduct;
  const url = siteUrl(productPath(product));
  const packPhotos = '/assets/liquid-detergent-labels.webp';
  const breadcrumb = {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'DVEKA Home Care', item: siteUrl('/') },
      { '@type': 'ListItem', position: 2, name: product.name, item: url },
    ],
  };
  const details = {
    '@type': 'Product', name: 'DVEKA ' + product.name + ' ' + product.size,
    description: product.description, url, category: product.category, size: product.size,
    brand: { '@type': 'Brand', name: 'DVEKA' }, manufacturer: business,
    ...(featured && {
      image: [siteUrl(product.photo), siteUrl(packPhotos)],
      offers: {
        '@type': 'Offer', url, price: product.price, priceCurrency: 'INR',
        seller: { '@id': business['@id'] },
        areaServed: { '@type': 'City', name: 'Ghaziabad' },
      },
    }),
  };

  return (
    <>
      <SiteHeader />
      <main className="wrap detail-page" id="main">
        <StructuredData data={{ '@graph': [details, breadcrumb] }} />
        <nav className="breadcrumbs" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><a href="/#products">Products</a><span aria-hidden="true">/</span><span aria-current="page">{product.name}</span></nav>
        <article>
          <div className="detail-top" style={{ '--tint': product.tint }}>
            <figure className="detail-visual"><Pack product={product} /></figure>
            <div className="detail-copy">
              <p className="eyebrow">{featured ? 'DVEKA flagship · Laundry' : 'DVEKA · ' + product.category}</p>
              <h1>{product.name}</h1>
              <p className="detail-price">{product.size}{featured && ' · ₹400 MRP'}</p>
              <p>{product.description}</p>
              {featured && <p>Free home delivery across Ghaziabad. MRP includes all taxes.</p>}
              <div className="action-row">
                {featured && <a className="button button-dark" href="tel:+918527323909">Call to order</a>}
                <a className={'button ' + (featured ? 'button-outline' : 'button-dark')} href={enquiryLink(product)}>Enquire by email</a>
              </div>
            </div>
          </div>
          {featured && (
            <>
              <section className="product-information" aria-labelledby="laundry-details">
                <div data-reveal>
                  <h2 id="laundry-details">Washing and delivery</h2>
                  <dl className="product-answers">
                    <dt>Can I use it for machine and hand washing?</dt>
                    <dd>Yes. The liquid detergent is designed for both. Follow the directions on your bottle for dosing and washing.</dd>
                    <dt>Where is home delivery free?</dt>
                    <dd>Dubey Enterprises offers free home delivery across Ghaziabad, Uttar Pradesh. Call +91 85273 23909 to order.</dd>
                    <dt>What if I’m unsatisfied?</dt>
                    <dd>The DVEKA promotion offers returns even after opening. Contact Dubey Enterprises for return arrangements.</dd>
                  </dl>
                </div>
                <figure className="detail-asset" data-reveal>
                  <Image src={packPhotos} alt="Front and back of the DVEKA Liquid Detergent jug with washing directions, pack size and manufacturer details" width={1280} height={853} sizes="(max-width: 760px) 90vw, 44vw" />
                </figure>
              </section>
              <section className="detergent-campaign" aria-labelledby="delivery-title">
                <div data-reveal>
                  <p className="eyebrow">Ghaziabad home delivery</p>
                  <h2 id="delivery-title">Five litres, delivered free.</h2>
                  <p>Order the DVEKA 5-litre pack at ₹400 MRP. Manufactured and marketed by Dubey Enterprises, Plot No. 10, Gyani Border, Sahibabad, Ghaziabad, Uttar Pradesh 201005.</p>
                  <a className="button button-dark" href="tel:+918527323909">Call +91 85273 23909</a>
                </div>
                <Image data-reveal src="/assets/liquid-detergent-campaign.webp" alt="DVEKA promotion in Hindi for 5 litres at ₹400, free home delivery across Ghaziabad and returns even after opening" width={960} height={1051} sizes="(max-width: 760px) 90vw, 38vw" />
              </section>
            </>
          )}
        </article>
        <a className="button button-outline back-to-range" href="/#products">Back to the DVEKA range</a>
      </main>
      <SiteMotion />
    </>
  );
}
