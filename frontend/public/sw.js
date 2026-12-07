self.addEventListener("push", (event) => {
    let data = {
        title: "JobTrack Reminder",
        body: "You have a reminder due.",
        url: "/reminders",
    };

    if (event.data) {
        try {
            data = {
                ...data,
                ...event.data.json(),
            };
        } catch (error) {
            console.error("Could not read push notification:", error);
        }
    }

    event.waitUntil(
        self.registration.showNotification(data.title, {
            body: data.body,
            icon: "/favicon.ico",
            badge: "/favicon.ico",
            data: {
                url: data.url || "/reminders",
            },
        })
    );
});


self.addEventListener("notificationclick", (event) => {
    event.notification.close();

    const targetUrl = new URL(
        event.notification.data?.url || "/reminders",
        self.location.origin
    ).href;

    event.waitUntil(
        clients.matchAll({
            type: "window",
            includeUncontrolled: true,
        }).then((windowClients) => {

            for (const client of windowClients) {
                if (client.url === targetUrl && "focus" in client) {
                    return client.focus();
                }
            }

            if (clients.openWindow) {
                return clients.openWindow(targetUrl);
            }
        })
    );
});