/* Cadastro de Promoções — recebe os avisos (Web Push) mesmo com o app fechado. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { title: 'Cadastro de Promoções', body: e.data ? e.data.text() : '' }; }
  const title = d.title || 'Nova solicitação';
  e.waitUntil(self.registration.showNotification(title, {
    body: d.body || 'Chegou uma solicitação nova para a Administração.',
    icon: 'icon-192.png',
    badge: 'icon-192.png',
    tag: d.tag || 'nova-solicitacao',
    renotify: true,
    requireInteraction: false,
    vibrate: [200, 100, 200],
    data: { url: d.url || './index.html#solicitacoes' },
    actions: [{ action: 'abrir', title: 'Abrir' }, { action: 'depois', title: 'Ver depois' }],
  }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  if (e.action === 'depois') return;
  const alvo = new URL((e.notification.data && e.notification.data.url) || './index.html#solicitacoes', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((ws) => {
    for (const w of ws) { if (w.url.startsWith(self.registration.scope)) { w.postMessage({ tipo: 'abrir-solicitacoes' }); return w.focus(); } }
    return self.clients.openWindow(alvo);
  }));
});
