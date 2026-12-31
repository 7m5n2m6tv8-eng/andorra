// Permite abrir el plan sin datos (Andorra está fuera del roaming de la UE).
// Con conexión siempre se pide la versión más reciente; la copia guardada es solo el respaldo.
const CACHE = 'andorra-1';

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.add('./')));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

const guardar = async (req, res) => {
  if (res.ok) (await caches.open(CACHE)).put(req, res.clone());
  return res;
};

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;

  if (url.origin === self.location.origin) {
    const red = fetch(req).then(res => guardar(req, res));
    const limite = new Promise((_, no) => setTimeout(no, 6000));
    e.respondWith(Promise.race([red, limite]).catch(async () =>
      (await caches.match(req, { ignoreSearch: true })) || (req.mode === 'navigate' && await caches.match('./')) || red));
  } else if (/^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => guardar(req, res))));
  }
});
