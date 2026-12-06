/* Service worker de Projecto : l'application s'ouvre sans réseau (copie gardée sur l'appareil).
 * Les appels au serveur (POST vers script.google.com) ne passent jamais par ce cache.
 * Version 1.20.0, empreinte b9473fe1de : tout changement des fichiers crée un nouveau cache. */
const CACHE = 'projecto-1.20.0-b9473fe1de';
const COQUILLE = ['./', 'index.html', 'config.js', 'transport.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(COQUILLE.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.indexOf('projecto-') === 0 && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.hostname === 'script.google.com' || u.hostname.endsWith('googleusercontent.com')) return;
  // Page et fichiers de l'application, polices : on sert la copie locale et on la rafraîchit en arrière-plan
  e.respondWith(caches.open(CACHE).then(c => c.match(r, { ignoreSearch: true }).then(copie => {
    const reseau = fetch(r).then(rep => { if (rep && (rep.ok || rep.type === 'opaque')) c.put(r, rep.clone()); return rep; }).catch(() => copie || (r.mode === 'navigate' ? c.match('index.html') : undefined));
    return copie || reseau;
  })));
});
