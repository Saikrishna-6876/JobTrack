import api from "./api";


function urlBase64ToUint8Array(base64String) {

    const padding = "=".repeat(
        (4 - base64String.length % 4) % 4
    );

    const base64 = (base64String + padding)
        .replace(/-/g, "+")
        .replace(/_/g, "/");

    const rawData = window.atob(base64);

    return Uint8Array.from(
        [...rawData].map((char) => char.charCodeAt(0))
    );
}


// Register the Service Worker.
async function registerServiceWorker() {

    if (!("serviceWorker" in navigator)) {
        throw new Error(
            "Your browser does not support Service Workers."
        );
    }

    const registration = await navigator.serviceWorker.register("/sw.js");

    await navigator.serviceWorker.ready;

    return registration;
}


// Enable browser push notifications.
export async function enablePushNotifications() {

    if (!("PushManager" in window)) {
        throw new Error(
            "Your browser does not support Push Notifications."
        );
    }

    if (!("Notification" in window)) {
        throw new Error(
            "Your browser does not support Notifications."
        );
    }

    const publicKey = import.meta.env.VITE_VAPID_PUBLIC_KEY;

    if (!publicKey) {
        throw new Error(
            "VAPID public key is missing. Check your frontend .env file."
        );
    }

    // Ask the user for notification permission.
    const permission = await Notification.requestPermission();

    if (permission !== "granted") {
        throw new Error(
            "Notification permission was not granted."
        );
    }

    // Register the Service Worker.
    const registration = await registerServiceWorker();

    // Check whether this browser already has a subscription.
    let subscription = await registration.pushManager.getSubscription();

    // Create a subscription if one does not exist.
    if (!subscription) {

        subscription = await registration.pushManager.subscribe({

            userVisibleOnly: true,

            applicationServerKey: urlBase64ToUint8Array(publicKey),

        });

    }

    // Send the browser subscription to Django.
    await api.post(
        "/api/applications/push-subscriptions/",
        subscription.toJSON()
    );

    return subscription;
}


// Disable browser push notifications.
export async function disablePushNotifications() {

    const registration = await navigator.serviceWorker.getRegistration();

    if (!registration) {
        return;
    }

    const subscription = await registration.pushManager.getSubscription();

    if (!subscription) {
        return;
    }

    // Remove the subscription from Django first.
    await api.delete(
        "/api/applications/push-subscriptions/",
        {
            data: {
                endpoint: subscription.endpoint,
            },
        }
    );

    // Then unsubscribe this browser.
    await subscription.unsubscribe();
}