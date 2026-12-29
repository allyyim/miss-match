const CACHE = 'closet-muse-v5';
const artwork = ['ivory-shirt','blush-blouse','black-knit','chocolate-knit','cream-blouse','yellow-knit','gray-argyle-collared-sweater','pale-pink-cropped-poplin-blouse','blue-jeans','black-trousers','chocolate-trousers','floral-skirt','houndstooth-skirt','black-boots','brown-boots','black-loafers','white-sneakers','taupe-wide-leg-trousers','medium-denim-a-line-mini-skirt','warm-red-fitted-cardigan','white-cropped-teddy-tee','merlot-shiny-mary-janes','white-tennis-sneakers','heeled-below-knee-boots','high-rise-straight-jeans','merlot-knee-high-block-heel-boots','merlot-shiny-mary-janes-pair-2','black-chunky-block-heel-loafers'].map(name => `/images/wardrobe/${name}.svg`);
self.addEventListener('install', event => { event.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  const response = await fetch('/index.html', { cache: 'reload' });
  if (!response.ok) throw new Error('Unable to cache the application shell');
  const html = await response.clone().text();
  const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map(match => match[1]);
  await cache.put('/index.html', response);
  await cache.addAll(['/', '/manifest.webmanifest', '/icon.svg', ...artwork, ...assets]);
})()); });
self.addEventListener('activate', event => { event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('closet-muse-') && key !== CACHE).map(key => caches.delete(key))))); });
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(fetch(event.request).then(response => { if (response.ok) { const copy = response.clone(); event.waitUntil(caches.open(CACHE).then(cache => cache.put(event.request, copy))); } return response; }).catch(async () => (await caches.match(event.request)) || (event.request.mode === 'navigate' ? await caches.match('/index.html') : undefined) || Response.error()));
});
