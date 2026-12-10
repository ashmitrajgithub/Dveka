const categories = ['All products', 'Kitchen', 'Surfaces', 'Bathroom & hands', 'Laundry'];

// Silhouettes reference the original 1536 × 1024 catalogue artwork.
const products = [
  {
    id: 'dish', name: 'Dish Wash Liquid Gel', category: 'Kitchen', size: '500 ml', tint: '#fff4c9',
    description: 'A liquid gel for washing dishes, utensils and cookware, in a pump bottle.',
    outline: [[766,370],[788,371],[798,377],[798,385],[776,389],[776,412],[790,416],[796,451],[824,458],[847,472],[863,496],[868,523],[866,859],[858,880],[837,889],[713,889],[688,881],[676,865],[671,835],[671,520],[680,493],[695,474],[717,462],[744,453],[746,426],[757,414],[757,387],[727,388],[718,383],[718,378],[740,373]],
  },
  {
    id: 'glass', name: 'Glass Cleaner', category: 'Surfaces', size: '500 ml', tint: '#dff4ff',
    description: 'A trigger spray for everyday glass cleaning around the home.',
    outline: [[450,387],[474,380],[528,379],[570,384],[604,398],[627,414],[634,428],[625,437],[584,444],[582,452],[595,455],[596,491],[606,516],[619,535],[618,554],[614,573],[634,602],[650,637],[661,687],[667,724],[667,857],[664,872],[652,881],[497,880],[480,877],[470,866],[465,848],[467,726],[476,680],[492,639],[511,608],[524,583],[508,560],[510,538],[522,515],[523,496],[528,487],[530,453],[518,448],[503,466],[491,486],[478,497],[471,496],[470,486],[480,456],[481,433],[450,419]],
  },
  {
    id: 'floor', name: 'Floor Cleaner', category: 'Surfaces', size: '1 L', tint: '#eff8cd',
    description: 'An everyday floor cleaner in a one-litre bottle.',
    outline: [[936,394],[953,390],[983,390],[998,395],[999,451],[1018,459],[1042,475],[1056,493],[1063,521],[1063,850],[1055,871],[1040,880],[892,881],[876,875],[871,856],[870,527],[877,498],[892,475],[912,462],[932,454]],
  },
  {
    id: 'toilet', name: 'Toilet Cleaner', category: 'Bathroom & hands', size: '600 ml', tint: '#e3edff',
    description: 'A thick toilet-cleaning gel in an angled-neck bottle for applying around the bowl.',
    outline: [[174,229],[183,230],[199,245],[198,251],[185,259],[189,269],[181,282],[151,326],[170,342],[198,369],[220,398],[239,433],[252,472],[260,530],[260,853],[255,870],[239,883],[62,882],[47,876],[37,864],[29,836],[28,785],[33,703],[46,612],[64,519],[84,437],[79,425],[60,403],[49,380],[45,355],[49,332],[62,311],[79,294],[93,288],[86,278],[94,267],[131,240],[144,240],[155,251]],
  },
  {
    id: 'hand', name: 'Hand Wash', category: 'Bathroom & hands', size: '600 ml', tint: '#ffe7f4',
    description: 'A liquid hand wash for daily use at the sink.',
    outline: [[310,295],[330,293],[365,296],[374,302],[375,355],[369,363],[393,372],[427,389],[446,411],[456,439],[460,490],[464,844],[457,865],[445,875],[424,880],[262,879],[251,871],[247,861],[257,841],[260,545],[255,483],[242,434],[245,413],[255,393],[271,379],[294,369],[300,358],[300,305]],
  },
  {
    id: 'finail', name: 'Finail Disinfectant Cleaner', category: 'Surfaces', size: '500 ml', tint: '#e7ebfb',
    description: 'DVEKA’s Finail Disinfectant Cleaner in a 500 ml bottle. Follow the instructions on the pack for use.',
    outline: [[1400,384],[1411,380],[1428,381],[1438,385],[1438,424],[1447,428],[1451,460],[1468,477],[1487,502],[1499,527],[1505,562],[1504,853],[1498,872],[1484,881],[1362,878],[1349,871],[1342,852],[1337,558],[1344,530],[1354,503],[1370,480],[1385,463],[1388,432],[1399,426]],
  },
  {
    id: 'detergent', name: 'Detergent Powder', category: 'Laundry', size: '1 kg', tint: '#dff7e9',
    description: 'A powder detergent for everyday laundry, in a one-kilogram pouch.',
    outline: [[1067,471],[1102,473],[1150,477],[1216,479],[1283,477],[1341,470],[1341,510],[1337,546],[1335,600],[1334,673],[1337,744],[1340,800],[1346,865],[1342,880],[1064,879],[1064,858],[1062,825],[1063,778],[1064,720],[1065,664],[1065,613],[1063,555]],
  },
];

const filters = document.querySelector('#filters');
const grid = document.querySelector('#product-grid');
const status = document.querySelector('#filter-status');
const dialog = document.querySelector('#product-dialog');
const dialogArt = document.querySelector('#dialog-art');
const numberFormat = new Intl.NumberFormat('en-IN');

function packArt(product) {
  const left = Math.min(...product.outline.map(([x]) => x));
  const right = Math.max(...product.outline.map(([x]) => x));
  const top = Math.min(...product.outline.map(([, y]) => y));
  const bottom = Math.max(...product.outline.map(([, y]) => y));
  const width = right - left;
  const height = bottom - top;
  const toPercent = value => (value * 100).toFixed(4) + '%';
  const outline = product.outline.map(([x, y]) =>
    toPercent((x - left) / width) + ' ' + toPercent((y - top) / height)
  );
  const art = document.createElement('span');
  art.className = 'pack-art';
  art.style.setProperty('--ratio', width + ' / ' + height);
  art.style.backgroundSize = toPercent(1536 / width) + ' ' + toPercent(1024 / height);
  art.style.backgroundPosition = toPercent(left / (1536 - width)) + ' ' + toPercent(top / (1024 - height));
  art.style.clipPath = 'polygon(' + outline.join(',') + ')';
  return art;
}

function addPack(container, product) {
  const shadow = document.createElement('span');
  shadow.className = 'pack-shadow';
  shadow.append(packArt(product));
  container.style.setProperty('--tint', product.tint);
  container.replaceChildren(shadow);
}

function showProduct(product) {
  document.querySelector('#dialog-title').textContent = product.name;
  document.querySelector('#dialog-category').textContent = product.category;
  document.querySelector('#dialog-description').textContent = product.description;
  document.querySelector('#dialog-size').textContent = 'Pack size ' + product.size;
  const subject = encodeURIComponent('DVEKA enquiry · ' + product.name);
  const body = encodeURIComponent('Hello Dubey Enterprises,\n\nI’d like to enquire about DVEKA ' + product.name + ' (' + product.size + ').\n\nPlease share the availability and pricing.\n\nThank you.');
  document.querySelector('#dialog-email').href = 'mailto:dubeydhirendra99@gmail.com?subject=' + subject + '&body=' + body;
  addPack(dialogArt, product);
  dialog.showModal();
}

function productCard(product) {
  const card = document.createElement('button');
  card.className = 'product-card';
  card.type = 'button';
  card.setAttribute('aria-haspopup', 'dialog');
  card.innerHTML = '<span class="product-visual" aria-hidden="true"></span><span class="card-copy"><span class="card-meta"></span><span class="card-title"></span><span class="card-size"></span><span class="card-more" aria-hidden="true">View product</span></span>';
  card.querySelector('.card-meta').textContent = product.category;
  card.querySelector('.card-title').textContent = product.name;
  card.querySelector('.card-size').textContent = product.size;
  addPack(card.querySelector('.product-visual'), product);
  card.addEventListener('click', () => showProduct(product));
  return card;
}

function filterProducts(category) {
  const selection = category === categories[0]
    ? products
    : products.filter(product => product.category === category);
  for (const button of filters.children) {
    button.setAttribute('aria-pressed', String(button.textContent === category));
  }
  grid.replaceChildren(...selection.map(productCard));
  status.textContent = numberFormat.format(selection.length) + (selection.length === 1 ? ' product' : ' products');
}

for (const category of categories) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = category;
  button.addEventListener('click', () => filterProducts(category));
  filters.append(button);
}
filterProducts(categories[0]);

for (const heroPack of document.querySelectorAll('[data-pack]')) {
  heroPack.append(packArt(products.find(product => product.id === heroPack.dataset.pack)));
}
