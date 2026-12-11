self.addEventListener("push", (event) => {
  let payload = {};

  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { body: event.data ? event.data.text() : "" };
  }

  const title = payload.title || "Muthammal Engineering Admin";
  const options = {
    body: payload.body || "There is new activity in the Admin Panel.",
    icon: "/icons/icon-192.png",
    badge: "/icons/icon-192.png",
    tag: payload.tag || "admin-notification",
    renotify: false,
    data: { url: payload.url || "/applicants" },
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  let targetUrl = new URL("/applicants", self.location.origin).href;
  try {
    const candidate = new URL(event.notification.data?.url, self.location.origin);
    if (candidate.origin === self.location.origin) {
      targetUrl = candidate.href;
    }
  } catch {
    targetUrl = new URL("/applicants", self.location.origin).href;
  }

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(
      async (clients) => {
        const appWindow = clients.find((client) =>
          client.url.startsWith(self.location.origin),
        );

        if (appWindow) {
          await appWindow.navigate(targetUrl);
          await appWindow.focus();
          return;
        }

        await self.clients.openWindow(targetUrl);
      },
    ),
  );
});
