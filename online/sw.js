// Guarda a app no aparelho: abre logo da cópia, com ou sem internet, e por trás vai ver se há uma versão nova. Se houver, guarda-a e avisa a página,
// que passa a usá-la da próxima vez que se abrir ou quando se tocar em Atualizar. Os dados da escala nunca passam por aqui: são sempre os do servidor.
const C = 'teste-escala-2', ROOT = new URL('./', location).pathname, BASE = ['./','manifest.webmanifest','icone-192.png'], LETRA = 'letra.woff2?v=60fa163e';
const nova = u => new Request(u, {cache:'no-cache'});                                   // pergunta sempre ao site; se nada mudou, a resposta não traz o ficheiro outra vez
addEventListener('install', e => e.waitUntil(caches.open(C).then(c => Promise.all([c.addAll(BASE.map(nova)), c.add(LETRA).catch(() => {})])).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('teste-escala-') && k !== C).map(k => caches.delete(k)))).then(() => clients.claim())));
const marca = r => (r.headers.get('etag') || '').replace(/^W\//,'');
addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== location.origin || /\/(auth|rest)\/v1\//.test(u.pathname)) return;
  const app = q.mode === 'navigate' && [ROOT, ROOT+'index.html'].includes(u.pathname), key = app ? './' : q, fixo = u.searchParams.has('v');         // com ?v= o conteúdo não muda: quando muda, muda o endereço
  e.respondWith((async () => {
    const c = await caches.open(C), had = await c.match(key); if (had && fixo) return had;
    const net = fetch(app ? nova('./') : had ? nova(q.url) : q).then(async r => {
      if (!r.ok || r.type !== 'basic' || r.redirected) return r; const old = had && await c.match(key); if (old && marca(old) && marca(old) === marca(r)) return r;
      const same = old && await old.text() === await r.clone().text(); await c.put(key, r.clone()); if (same) return r;          // o site foi posto no ar outra vez, mas este ficheiro é igual
      if (app && had) { const l = await clients.matchAll({type:'window', includeUncontrolled:true}), w = e.resultingClientId ? await clients.get(e.resultingClientId) : null; if (w && !l.some(x => x.id === w.id)) l.push(w); l.forEach(x => x.postMessage('versao-nova')); }        // também à página que está agora a abrir
      if (fixo) for (const k of await c.keys()) { const z = new URL(k.url); if (z.pathname === u.pathname && z.search !== u.search) await c.delete(k); }
      return r;
    });
    if (!had) return net; e.waitUntil(net.catch(() => {})); return had;
  })());
});
