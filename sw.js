// Permite instalar la app en el celular y abrirla aunque falle el internet.
// Si cambias archivos, sube el número de versión para que todos reciban la nueva.
const VERSION = 'ejercicios-v6';
const ARCHIVOS = ['./', './index.html', './config.js', './css/estilos.css', './js/generadores.js', './js/auth.js', './js/app.js', './manifest.json', './icons/icono-192.png', './img/yape-qr.jpg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Primero internet (para tener siempre lo último); si no hay conexión, usa la copia guardada.
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.hostname.endsWith('supabase.co')) return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok && (u.origin === location.origin || u.hostname.includes('cdnjs') || u.hostname.includes('jsdelivr'))) {
        const copia = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copia));
      }
      return r;
    }).catch(() => caches.match(e.request))
  );
});
