/* Fonctionnement hors connexion : l'appli s'ouvre même sans réseau au champ.
   Changez VERSION à chaque mise en ligne pour que les téléphones prennent la nouvelle version. */
const VERSION = 'smartgarden-v48';
const COQUILLE = ['./', 'index.html', 'css/styles.css', 'js/config.js', 'js/territoires/guyane.js', 'js/territoires/guadeloupe.js', 'js/territoires/martinique.js', 'js/territoires/reunion.js', 'js/reference.js', 'js/app.js', 'js/cloud.js','js/ferme.js','js/effacer.js','js/pro.js', 'js/tour.js', 'js/parcours.js', 'js/installer.js', 'manifest.webmanifest', 'img/favicon.svg', 'img/logo.svg', 'img/icon-192.png', 'img/icon-512.png', 'img/icon-maskable-192.png', 'img/icon-maskable-512.png', 'img/apple-touch-icon.png', 'confidentialite.html', 'cgv.html', 'mentions-legales.html'];

self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(COQUILLE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // Supabase, polices : réseau direct
  if (url.pathname.includes('/data/')) {
    // Données : réseau d'abord (les plus récentes), copie locale si pas de réseau
    e.respondWith(fetch(e.request).then(r => { const copie = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copie)); return r; }).catch(() => caches.match(e.request)));
    return;
  }
  // Appli : copie locale d'abord, mise à jour en arrière-plan
  e.respondWith(caches.match(e.request).then(local => {
    const reseau = fetch(e.request).then(r => { if (r.ok) { const copie = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copie)); } return r; }).catch(() => local);
    return local || reseau;
  }));
});

/* Toucher une notification de rappel ouvre (ou ramène au premier plan) l'appli */
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type: 'window', includeUncontrolled: true}).then(l => { const c = l.find(x => 'focus' in x); return c ? c.focus() : self.clients.openWindow('./'); }));
});
