// Guarda la app completa en el celular para abrirla sin internet.
// VERSION sale del contenido de los archivos: ejecuta "npm run version" antes de publicar y los celulares se actualizan.
const VERSION = 'ed4003cf07', CACHE = 'instructor-gym-' + VERSION;
const ARCHIVOS = ['./', 'index.html', 'manifest.webmanifest', 'css/app.css', 'js/app.js', 'js/ejercicios.js', 'js/instructor.js', 'js/figura.js', 'js/vista3d.js', 'js/escena3d.js', 'js/ajustes3d.js', 'js/cuerpo3d.js', 'js/ropa3d.js', 'js/mallas3d.js', 'js/armadura3d.js', 'js/avatar.js', 'img/cuerpo.bin', 'js/explica.js', 'js/guia.js',
  'iconos/180.png', 'iconos/192.png', 'iconos/512.png', 'iconos/mascara-512.png'];

self.addEventListener('install', ev => {
  ev.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', ev => {
  ev.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('instructor-gym-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', ev => {
  const u = new URL(ev.request.url);
  if (ev.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  ev.respondWith(caches.open(CACHE).then(async c => {
    const r = await c.match(ev.request, { ignoreSearch: true });
    if (r) return r;
    try { return await fetch(ev.request); }
    catch (e) { const ini = ev.request.mode === 'navigate' && await c.match('index.html'); if (ini) return ini; throw e; }
  }));
});
