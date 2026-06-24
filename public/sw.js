self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  const payload = event.data?.json() || {
    title: 'スマートバス案内',
    body: '降車アラームが届きました。',
    tag: 'bus-alarm',
    data: { type: 'bus-alarm' },
  };

  const title = payload.title || 'スマートバス案内';
  const options = {
    body: payload.body || '',
    silent: true,
    tag: payload.tag || 'bus-alarm',
    data: payload.data || {},
    renotify: false,
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      const targetUrl = '/bus/001';
      for (const client of clientList) {
        if ('focus' in client && client.url.includes(targetUrl)) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return null;
    })
  );
});
