// Service worker for chat notifications.
// Handles native notifications shown via the Notification API from the page,
// plus click-to-focus behavior.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    (async () => {
      const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const client of all) {
        if ("focus" in client) {
          await client.focus();
          client.postMessage({
            type: "open-chat",
            conversationId: event.notification.data?.conversationId,
          });
          return;
        }
      }
      await self.clients.openWindow("/");
    })(),
  );
});

// Push event handler (no-op for now; we use page-driven notifications).
self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (_) {}
  const title = data.title || "New message";
  const body = data.body || "";
  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon: "/favicon.ico",
      badge: "/favicon.ico",
      data,
    }),
  );
});
