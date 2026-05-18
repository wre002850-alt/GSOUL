// G Soul — Service Worker
// Caches the site for offline use and fast loading

const CACHE_NAME = 'gsoul-v2';

const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/shop.html',
  '/manifest.json',
  '/pic1_logo.png',
  '/pic2_regular_ghassoul.png',
  '/pic3_red_ghassoul.png',
  '/pic3_green_ghassoul.png',
  '/pic4_Why_GSOUL.png',
  '/pic5_full_series.png',
  '/pic6_full_packaging.png',
  '/pic7_smaill_packaging.png',
  '/pic8_nicetohave.png',
  '/pic9_ritual.png',
  '/pic10_pro.png',
  '/pic11_blush_option1.png',
  '/pic12_blush_option2.png',
  '/pic13_inside.png',
  '/pic14_hand_powder.png',
  '/pic15_twogirls.png',
  '/pic16_blushreal.png',
  '/pic17_blush_packaging.png',
  '/pic18_powder_blush.png',
  '/pic19_powder_blush_use.png',
  '/pic20_blush_option2.png',
  '/pic21_blush_option2.png',
  '/pic22_hand_powder_green.png',
  '/pic23_hand_powder_red.png',
  '/pic24_inside_red.png',
  '/pic25_inside_green.png',
  '/pic9_vibe1.png',
  '/pic9_vibe2.png',
  '/pic9_vibe3.png',
  '/pic9_vibe4.png',
  '/pic9_vibe5.png',
  '/pic9_vibe6.png',
];

// Install — cache all assets
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(ASSETS_TO_CACHE.map(url => new Request(url, { cache: 'reload' })));
    }).catch(() => {
      // If some assets fail, still install
    })
  );
  self.skipWaiting();
});

// Activate — clean up old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Fetch — serve from cache, fall back to network
self.addEventListener('fetch', event => {
  // Only handle GET requests
  if (event.request.method !== 'GET') return;

  // Skip cross-origin requests (fonts, etc.) — let them go to network
  const url = new URL(event.request.url);
  if (url.origin !== location.origin) {
    event.respondWith(fetch(event.request).catch(() => new Response('')));
    return;
  }

  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;
      return fetch(event.request).then(response => {
        // Cache new successful responses
        if (response && response.status === 200) {
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, responseClone));
        }
        return response;
      });
    })
  );
});
