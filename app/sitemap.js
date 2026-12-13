import { productPath, products } from './products';
import { siteUrl } from './seo';

export const dynamic = 'force-static';

export default function sitemap() {
  return [
    { url: siteUrl('/') },
    ...products.map(product => ({
      url: siteUrl(productPath(product)),
      images: [siteUrl(product.photo || '/assets/dveka-range.jpg')],
    })),
  ];
}
