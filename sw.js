const PREFIX = 'bto-3d-viewer:' + self.registration.scope + ':'
const CACHE = PREFIX + "5efc9ffc"
const FILES = ["./","assets/index-8PlIyjIr.js","assets/index-eMoqdKPY.css","assets/plus-jakarta-sans-latin-wght-normal-eXO_dkmS.woff2","assets/roomDetect-CYrgpyv0.js","index.html"].map((file) => new URL(file, self.registration.scope).href)
const PAGE = new URL('index.html', self.registration.scope).href

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(FILES.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

// Servers may vary on Origin, which module requests send and the install requests do not.
const stored = (url) => caches.match(url, { cacheName: CACHE, ignoreVary: true })

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  url.search = url.hash = ''
  const isPage = url.href === self.registration.scope || url.href === PAGE
  if (request.mode === 'navigate' && isPage) {
    // The stored page, so that a slow network does not hold up a repeat visit.
    event.respondWith(stored(PAGE).then((found) => found || fetch(request)))
  } else if (FILES.includes(url.href)) {
    event.respondWith(stored(url.href).then((found) => found || fetch(request)))
  }
})
