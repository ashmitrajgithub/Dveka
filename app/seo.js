export const siteOrigin = process.env.SITE_URL || 'https://dveka-home-care.boiledmagpie6.chatgpt.site';
export const siteUrl = path => new URL(path, siteOrigin).href;

export function pageMetadata({ title, description, path, image, imageAlt, width, height }) {
  const socialImage = { url: siteUrl(image), alt: imageAlt, width, height };
  return {
    title,
    description,
    alternates: { canonical: siteUrl(path) },
    openGraph: {
      title, description, url: siteUrl(path), images: [socialImage],
      siteName: 'DVEKA Home Care', locale: 'en_IN', type: 'website',
    },
    twitter: { card: 'summary_large_image', title, description, images: [socialImage] },
    robots: { index: true, follow: true, googleBot: { 'max-image-preview': 'large' } },
  };
}

export const featuredSocial = {
  image: '/assets/dveka-social.jpg', width: 1200, height: 630,
  imageAlt: 'DVEKA Liquid Detergent, 5 litres at ₹400 MRP, with free home delivery in Ghaziabad',
};

export const business = {
  '@type': 'Organization',
  '@id': siteUrl('/#dubey-enterprises'),
  name: 'Dubey Enterprises',
  brand: { '@type': 'Brand', name: 'DVEKA' },
  url: siteUrl('/'),
  logo: siteUrl('/assets/dveka-logo.jpg'),
  telephone: '+918527323909',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Plot No. 10, Gyani Border, Sahibabad',
    addressLocality: 'Ghaziabad',
    addressRegion: 'Uttar Pradesh',
    postalCode: '201005',
    addressCountry: 'IN',
  },
};
