// Mukhtasar Dental — Service Worker v1.8.0
// Strategy:
//   - HTML/JS/CSS/JSON → network-first (fresh updates), cache fallback for offline
//   - Images/icons → cache-first (fast, rarely change)
//   - Other → network-first
// Cache version-bump on every release forces clean reload
const CACHE = 'mukhtasar-v2.10.3';
const CORE_ASSETS = [
  './',
  './index.html',
  './portal.html',
  './privacy.html',
  './app.css',
  './app.js',
  './qr.js',
  './clinical-nlp.js',
  './portal.css',
  './portal.js',
  './manifest.json',
  './icon.svg'
];

self.addEventListener('install', e => {
  // Cache each asset individually so one missing file doesn't abort the whole cache.
  // Do NOT call skipWaiting() here — let the new SW wait until the user accepts the update,
  // so we never reload the tab while a patient/payment is being entered.
  e.waitUntil(
    caches.open(CACHE).then(c =>
      Promise.allSettled(CORE_ASSETS.map(a => c.add(a)))
    )
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

function isCodeAsset(url) {
  return /\.(html|js|css|json)(\?|$)/i.test(url) || url.endsWith('/');
}
function isImage(url) {
  return /\.(png|jpe?g|gif|webp|svg|ico)(\?|$)/i.test(url);
}

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = e.request.url;

  // Network-first for code/HTML — ensures updates propagate
  if (isCodeAsset(url)) {
    e.respondWith(
      fetch(e.request).then(res => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone)).catch(() => {});
        }
        return res;
      }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
    );
    return;
  }

  // Cache-first for images
  if (isImage(url)) {
    e.respondWith(
      caches.match(e.request).then(r =>
        r || fetch(e.request).then(res => {
          if (res && res.status === 200 && res.type === 'basic') {
            const clone = res.clone();
            caches.open(CACHE).then(c => c.put(e.request, clone)).catch(() => {});
          }
          return res;
        })
      ).catch(() => new Response('', { status: 504 }))
    );
    return;
  }

  // Default network-first
  e.respondWith(
    fetch(e.request).catch(() => caches.match(e.request))
  );
});

// Listen for skipWaiting message from page to update immediately
self.addEventListener('message', e => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

// ── Web Push: staff task notifications (Phase 2) ──
self.addEventListener('push', e => {
  let data = {};
  try { data = e.data ? e.data.json() : {}; } catch (err) { data = { title: 'مهمة', body: (e.data && e.data.text()) || '' }; }
  const title = data.title || '📋 مهمة جديدة';
  const opts = {
    body: data.body || '',
    icon: './icon.svg',
    badge: './icon.svg',
    dir: 'rtl',
    lang: 'ar',
    tag: data.taskId || 'task',
    data: { taskId: data.taskId || null, url: './index.html#tasks' },
    vibrate: [80, 40, 80],
  };
  e.waitUntil(self.registration.showNotification(title, opts));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || './index.html#tasks';
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      for (const c of list) { if ('focus' in c) { c.postMessage({ type: 'OPEN_TASKS' }); return c.focus(); } }
      if (self.clients.openWindow) return self.clients.openWindow(url);
    })
  );
});
