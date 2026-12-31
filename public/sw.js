// Rappels de Berry Life : ce fichier reçoit la notification même quand l'appli est fermée.
self.addEventListener('push', (event) => {
  let message = {};
  try { message = event.data ? event.data.json() : {}; } catch (e) {}
  event.waitUntil(self.registration.showNotification(message.titre || 'Berry Life', {
    body: message.texte || '',
    icon: '/apple-touch-icon.png',
    tag: message.tag || 'rappel',
  }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(self.clients.matchAll({ type: 'window' }).then((ouvertes) =>
    ouvertes.length ? ouvertes[0].focus() : self.clients.openWindow('/')));
});
