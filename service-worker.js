// Offline support: everything the game needs is cached on install.
// Bump CACHE_NAME with every release, otherwise installed apps keep the old
// files. tests/unit/service-worker.test.js checks that the list is complete.
const CACHE_NAME = 'unicorn-numbers-v3'
const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/styles.css',
  '/js/main.js',
  '/js/controller.js',
  '/js/session.js',
  '/js/choices.js',
  '/js/rewards.js',
  '/js/audio.js',
  '/js/pictures.js',
  '/js/particles.js',
  '/js/shuffle.js',
  '/js/translations.js',
  '/manifest.json',
  '/assets/icons/icon-192x192.png',
  '/assets/icons/icon-512x512.png',
  '/assets/images/background.jpg',
  // Card fonts
  '/assets/fonts/comic-neue-700.woff2',
  '/assets/fonts/fredoka-600.woff2',
  '/assets/fonts/inter-700.woff2',
  '/assets/fonts/inter-900.woff2',
  '/assets/fonts/nunito-900.woff2',
  '/assets/fonts/poppins-700.woff2',
  // Audio files
  '/assets/audio/en/0.mp3',
  '/assets/audio/en/1.mp3',
  '/assets/audio/en/2.mp3',
  '/assets/audio/en/3.mp3',
  '/assets/audio/en/4.mp3',
  '/assets/audio/en/5.mp3',
  '/assets/audio/en/6.mp3',
  '/assets/audio/en/7.mp3',
  '/assets/audio/en/8.mp3',
  '/assets/audio/en/9.mp3',
  '/assets/audio/de/0.mp3',
  '/assets/audio/de/1.mp3',
  '/assets/audio/de/2.mp3',
  '/assets/audio/de/3.mp3',
  '/assets/audio/de/4.mp3',
  '/assets/audio/de/5.mp3',
  '/assets/audio/de/6.mp3',
  '/assets/audio/de/7.mp3',
  '/assets/audio/de/8.mp3',
  '/assets/audio/de/9.mp3',
  '/assets/audio/en/intro.mp3',
  '/assets/audio/en/unicorns.mp3',
  '/assets/audio/de/intro.mp3',
  '/assets/audio/de/unicorns.mp3',
  // Sound effects
  '/assets/audio/effects/correct-answer.mp3',
  '/assets/audio/effects/wrong-answer.mp3',
  '/assets/audio/effects/transition.mp3',
  '/assets/audio/effects/game-complete.mp3',
  // Root-level icons
  '/apple-touch-icon.png',
  '/apple-touch-icon-precomposed.png',
  '/favicon-16x16.png',
  '/favicon-32x32.png',
  '/favicon.ico',
  // Reward unicorn images
  '/assets/rewards/00_queen.jpg',
  '/assets/rewards/01_luna.jpg',
  '/assets/rewards/02_stella.jpg',
  '/assets/rewards/03_aurora.jpg',
  '/assets/rewards/04_nova.jpg',
  '/assets/rewards/05_ginger.jpg',
  '/assets/rewards/06_sunny.jpg',
  '/assets/rewards/07_pixie.jpg',
  '/assets/rewards/08_rainbow.jpg',
  '/assets/rewards/09_snowflake.jpg',
  '/assets/rewards/10_starlight.jpg',
  '/assets/rewards/11_donna.jpg',
  '/assets/rewards/12_sparkle.jpg',
  '/assets/rewards/13_dreamy.jpg',
  '/assets/rewards/14_magic.jpg',
  '/assets/rewards/15_elsa.jpg',
]

self.addEventListener('install', event => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then(cache =>
        // 'reload' skips the HTTP cache, so no outdated file gets in
        cache.addAll(
          PRECACHE_URLS.map(url => new Request(url, { cache: 'reload' }))
        )
      )
      .then(() => self.skipWaiting())
  )
})

self.addEventListener('activate', event => {
  event.waitUntil(
    caches
      .keys()
      .then(names =>
        Promise.all(
          names
            .filter(name => name !== CACHE_NAME)
            .map(name => caches.delete(name))
        )
      )
      .then(() => self.clients.claim())
  )
})

// Safari requests audio in byte ranges and refuses a plain 200 response, so a
// cached file has to be cut to the requested range.
async function toRangeResponse(response, rangeHeader) {
  const match = /^bytes=(\d+)-(\d*)$/.exec(rangeHeader)
  if (!match) return response

  const body = await response.arrayBuffer()
  const start = Number(match[1])
  const end = Math.min(
    match[2] ? Number(match[2]) : body.byteLength - 1,
    body.byteLength - 1
  )
  if (start > end) {
    return new Response(null, {
      status: 416,
      headers: { 'Content-Range': `bytes */${body.byteLength}` },
    })
  }

  return new Response(body.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': response.headers.get('Content-Type') || 'audio/mpeg',
      'Content-Range': `bytes ${start}-${end}/${body.byteLength}`,
      'Content-Length': String(end - start + 1),
      'Accept-Ranges': 'bytes',
    },
  })
}

// Cache first, then network
async function respond(request) {
  const cached = await caches.match(request)
  if (cached) {
    const range = request.headers.get('range')
    return range ? toRangeResponse(cached, range) : cached
  }

  try {
    return await fetch(request)
  } catch (error) {
    if (request.mode === 'navigate') return caches.match('/index.html')
    throw error
  }
}

self.addEventListener('fetch', event => {
  const { request } = event
  if (request.method !== 'GET') return
  if (!request.url.startsWith(self.location.origin)) return
  event.respondWith(respond(request))
})
