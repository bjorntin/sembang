const version = 'sembang-v4'
const files = [
  './', './index.html', './app.webmanifest', './style.css', './app.js', './icons.js',
  './study.js', './course.js', './examples.js', './sound.js', './guide.js', './mark.svg', './saves.js',
  './vocabulary.js', './drills.js', './word-ui.js', './audio/words-ms.json', './audio/words-id.json',
  './icon-192.png', './icon-512.png', './maskable.png', './singapore.webp', './indonesia.webp',
  './fonts/dmsans.woff2', './fonts/fraunces.woff2', './audio/ms.json', './audio/id.json',
  './audio/credits.txt', './fonts/dmsans-license.txt', './fonts/fraunces-license.txt'
]

self.addEventListener('install', event => {
  event.waitUntil(caches.open(version).then(cache =>
    cache.addAll(files.map(path => new Request(path, { cache: 'reload' })))))
})
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('sembang-v') && key !== version) await caches.delete(key)
    }
    await self.clients.claim()
  })())
})
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || !event.request.url.startsWith(self.registration.scope)) return
  event.respondWith((async () => {
    const cache = await caches.open(version)
    return await cache.match(event.request, { ignoreSearch:true }) || fetch(event.request)
  })())
})
