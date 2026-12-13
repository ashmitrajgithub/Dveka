import Image from 'next/image';
import { artworkHeight, artworkWidth, getPackBounds, products } from './products';

export function percent(value) {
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

const packStyles = Object.fromEntries(products.filter(product => product.outline).map(product => [product.id, getPackStyle(product)]));

export function Pack({ product }) {
  if (product.photo) {
    return <Image className="pack pack-photo" src={product.photo} alt={product.photoAlt} width={552} height={850} />;
  }
  return <span className="pack" role="img" aria-label={product.name + ' packaging by DVEKA, ' + product.size} style={packStyles[product.id]} />;
}

