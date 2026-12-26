// Guarda uma cópia da app no aparelho, para ela abrir sem internet. Com internet vale sempre a versão que está no ar.
const C = 'teste-escala-1', ROOT = new URL('./', location).pathname;
addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(['./','manifest.webmanifest','icone-192.png'])).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('teste-escala-') && k !== C).map(k => caches.delete(k)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== location.origin || /\/(auth|rest)\/v1\//.test(u.pathname)) return;
  const key = q.mode === 'navigate' && [ROOT, ROOT+'index.html'].includes(u.pathname) ? './' : q;
  e.respondWith((async () => {
    const had = await caches.match(key), net = fetch(q).then(r => { if (r.ok && r.type === 'basic') { const k = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(key, k)).catch(() => {})); } return r; });
    if (!had) return net; net.catch(() => {});
    return Promise.race([net, new Promise((ok, no) => setTimeout(no, 5000))]).catch(() => had);      // rede muito lenta: abre a cópia
  })());
});
