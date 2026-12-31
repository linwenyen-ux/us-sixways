/* 美股戰情圖 PWA 的 service worker
   快取名用 uschart- 前綴：linwenyen-ux.github.io 這個 origin 下已經有 us-sixways 的
   sixways-* 快取，同源共用命名空間，不加前綴會互相覆寫。
   頁面本體走「網路優先」—— 資料是內嵌的，拿舊快取等於看到昨天的盤。 */
const C = 'uschart-v1';
const SHELL = ['./', './index.html', './manifest.json',
               './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('uschart-') && k !== C)
                              .map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then(r => {
        if (r && r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); }
        return r;
      })
      .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});
