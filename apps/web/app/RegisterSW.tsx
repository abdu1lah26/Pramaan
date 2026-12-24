"use client";

import { useEffect } from "react";

export default function RegisterSW() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    if (process.env.NODE_ENV === "production") {
      navigator.serviceWorker
        .register("/sw.js")
        .catch((error) => console.error("Service worker registration failed", error));
      return;
    }

    async function clearDevelopmentServiceWorker() {
      const workerUrl = new URL("/sw.js", window.location.href).href;
      const registrations = await navigator.serviceWorker.getRegistrations();
      const appRegistrations = registrations.filter((registration) =>
        [registration.active, registration.waiting, registration.installing].some(
          (worker) => worker?.scriptURL === workerUrl,
        ),
      );

      await Promise.all(
        appRegistrations.map((registration) => registration.unregister()),
      );

      const cacheNames = await caches.keys();
      const appCacheNames = cacheNames.filter((name) =>
        name.startsWith("pramaan-"),
      );
      await Promise.all(appCacheNames.map((name) => caches.delete(name)));

      if (appRegistrations.length > 0 || appCacheNames.length > 0) {
        window.location.reload();
      }
    }

    clearDevelopmentServiceWorker().catch((error) =>
      console.error("Failed to clear the development service worker", error),
    );
  }, []);
  return null;
}