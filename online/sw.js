// A app com contas passou para a pasta contas. Este ficheiro tira dos aparelhos a cópia antiga que lá ficou guardada, e abre logo a página nova
const ROOT = new URL('./', location).pathname;
addEventListener('install', () => skipWaiting());
addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) { const c = await caches.open(k); for (const q of await c.keys()) if (new URL(q.url).pathname.startsWith(ROOT)) await c.delete(q); }
  await clients.claim(); const l = await clients.matchAll({type:'window'}); await registration.unregister();
  // com ?nova no endereço, o navegador não pode responder com a cópia que tinha
  for (const w of l) if (new URL(w.url).pathname.startsWith(ROOT)) w.navigate ? w.navigate(ROOT+'?nova'+new URL(w.url).hash).catch(() => w.postMessage('versao-nova')) : w.postMessage('versao-nova');
})()));
