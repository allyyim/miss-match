const CACHE = 'closet-muse-v24';
const artwork = ['illustrations/black-boots.svg','illustrations/black-loafers.svg','illustrations/black-sheer-ruffle-v-neck-blouse.svg','illustrations/black-trousers.svg','illustrations/blue-jeans.svg','illustrations/blush-blouse.svg','illustrations/brown-boatneck.svg','illustrations/brown-boots.svg','illustrations/chocolate-knit.svg','illustrations/chocolate-trousers.svg','illustrations/cream-blouse.svg','illustrations/floral-skirt.svg','illustrations/gray-argyle-collared-sweater.svg','illustrations/heather-grey-pleated-micro-skirt.svg','illustrations/heeled-below-knee-boots.svg','illustrations/high-rise-straight-jeans.svg','illustrations/hip-hugging-red-teddy-tee.svg','illustrations/houndstooth-skirt.svg','illustrations/magnolia-poplin-shirt.svg','illustrations/medium-denim-a-line-mini-skirt.svg','illustrations/merlot-knee-high-block-heel-boots.svg','illustrations/merlot-shiny-mary-janes-pair-2.svg','illustrations/merlot-shiny-mary-janes.svg','illustrations/nine-west-flats.svg','illustrations/pale-pink-cropped-poplin-blouse.svg','illustrations/poolside cardigan.svg','illustrations/taupe-wide-leg-trousers.svg','illustrations/warm-red-fitted-cardigan.svg','illustrations/white-tennis-sneakers.svg','illustrations/yellow-knit.svg','photos/argyle sweater.jpg','photos/black boots.webp','photos/black loafers.jpg','photos/black sheer blouse.jpg','photos/black-trousers.jpg','photos/blue jeans.jpg','photos/blush blouse.jpg','photos/brown boots.jpg','photos/brown-boatneck.jpg','photos/chocolate trousers.jpg','photos/cream blouse.jpg','photos/flared-black-trousers.jpg','photos/floral skirt.webp','photos/green knit.jpg','photos/heather-grey-pleated-micro-skirt.jpg','photos/houndstooth.jpg','photos/lemonade-crewneck-cardigan.jpg','photos/magnolia-poplin-shirt.jpg','photos/medium-denim-a-line-mini-skirt.jpg','photos/merlot boots.jpg','photos/merlot mary janes.jpg','photos/nine-west-flats.jpg','photos/Pale pink cropped poplin blouse.jpg','photos/poolside-cardigan.jpg','photos/red cardigan.webp','photos/tan trousers.jpg','photos/white sneakers.webp','photos/white tshirt.webp','cutouts/Pale pink cropped poplin blouse.png','cutouts/argyle sweater.png','cutouts/black boots.png','cutouts/black loafers.png','cutouts/black sheer blouse.png','cutouts/black-trousers.png','cutouts/blue jeans.png','cutouts/blush blouse.png','cutouts/brown boots.png','cutouts/brown-boatneck.png','cutouts/chocolate trousers.png','cutouts/cream blouse.png','cutouts/flared-black-trousers.png','cutouts/floral skirt.png','cutouts/green knit.png','cutouts/heather-grey-pleated-micro-skirt.png','cutouts/houndstooth.png','cutouts/lemonade-crewneck-cardigan.png','cutouts/magnolia-poplin-shirt.png','cutouts/medium-denim-a-line-mini-skirt.png','cutouts/merlot boots.png','cutouts/merlot mary janes.png','cutouts/nine-west-flats.png','cutouts/poolside-cardigan.png','cutouts/red cardigan.png','cutouts/tan trousers.png','cutouts/white sneakers.png','cutouts/white tshirt.png'].map(name => `/images/wardrobe/${name}`);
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
function wardrobeAlias(url) {
 const canonical = new URL(url);
 canonical.pathname = canonical.pathname.replace(/^\/images\/wardrobe\/([^/]+\.(svg|jpe?g|webp|avif))$/i, (_match, file, extension) => `/images/wardrobe/${extension.toLowerCase() === 'svg' ? 'illustrations' : extension.toLowerCase() === 'avif' ? 'originals' : 'photos'}/${file}`);
 return canonical.href;
}
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(fetch(event.request.mode === 'navigate' ? new Request(event.request, {cache:'no-store'}) : event.request).then(response => { if (response.ok) { const copy = response.clone(); event.waitUntil(caches.open(CACHE).then(cache => cache.put(event.request, copy))); } return response; }).catch(async () => (await caches.match(event.request)) || (await caches.match(wardrobeAlias(event.request.url))) || (event.request.mode === 'navigate' ? await caches.match('/index.html') : undefined) || Response.error()));
});
