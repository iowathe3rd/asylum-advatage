import { Workbox } from "workbox-window";

const swPath = "/sw.js";

export async function initializePWA() {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
    return;
  }

  try {
    const wb = new Workbox(swPath);
    wb.addEventListener("waiting", () => {
      wb.messageSW({ type: "SKIP_WAITING" }).catch(() => undefined);
    });

    await wb.register();
  } catch (error) {
    if (import.meta.env.DEV) {
      console.warn("[PWA] registration failed", error);
    }
  }
}
