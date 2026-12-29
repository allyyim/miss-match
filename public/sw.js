const CACHE = 'closet-muse-v23';
const artwork = ['nine-west-flats.svg','nine-west-flats.jpg','brown-boatneck.svg','brown-boatneck.jpg','magnolia-poplin-shirt.svg','magnolia-poplin-shirt.jpg','black-trousers.jpg','blush blouse.jpg','black sheer blouse.jpg','black-sheer-ruffle-v-neck-blouse.svg','green knit.jpg','cream blouse.jpg','yellow-knit.svg','lemonade-crewneck-cardigan.jpg','argyle sweater.jpg','Pale pink cropped poplin blouse.jpg','pale-pink-cropped-poplin-blouse.svg','blue jeans.jpg','black-trousers.svg','chocolate trousers.jpg','floral skirt.webp','houndstooth.jpg','black boots.webp','brown boots.jpg','black-loafers.svg','black loafers.jpg','taupe-wide-leg-trousers.svg','tan trousers.jpg','medium-denim-a-line-mini-skirt.svg','medium-denim-a-line-mini-skirt.jpg','red cardigan.webp','white tshirt.webp','merlot mary janes.jpg','white sneakers.webp','white-tennis-sneakers.svg','heeled-below-knee-boots.svg','merlot-knee-high-block-heel-boots.svg','merlot boots.jpg','chocolate-trousers.svg','cream-blouse.svg','blush-blouse.svg','chocolate-knit.svg','gray-argyle-collared-sweater.svg','blue-jeans.svg','floral-skirt.svg','houndstooth-skirt.svg','black-boots.svg','brown-boots.svg','warm-red-fitted-cardigan.svg','hip-hugging-red-teddy-tee.svg','merlot-shiny-mary-janes.svg','high-rise-straight-jeans.svg','merlot-shiny-mary-janes-pair-2.svg'].map(name => `/images/wardrobe/${name}`);
self.addEventListener('install', event => { event.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  const response = await fetch('/index.html', { cache: 'reload' });
  if (!response.ok) throw new Error('Unable to cache the application shell');
  const html = await response.clone().text();
  const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map(match => match[1]);
  await cache.put('/', response.clone());
  await cache.put('/index.html', response);
  await cache.addAll(['/manifest.webmanifest', '/icon.svg', ...artwork, ...assets]);
  await self.skipWaiting();
})()); });
self.addEventListener('activate', event => { event.waitUntil((async () => {
  await self.clients.claim();
  await Promise.all((await caches.keys()).filter(key => key.startsWith('closet-muse-') && key !== CACHE).map(key => caches.delete(key)));
})()); });
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(fetch(event.request.mode === 'navigate' ? new Request(event.request, {cache:'no-store'}) : event.request).then(response => { if (response.ok) { const copy = response.clone(); event.waitUntil(caches.open(CACHE).then(cache => cache.put(event.request, copy))); } return response; }).catch(async () => (await caches.match(event.request)) || (event.request.mode === 'navigate' ? await caches.match('/index.html') : undefined) || Response.error()));
});
