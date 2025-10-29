import "@/styles/main.css";

import { initializePWA } from "@/pwa/registerSW";

// Root container for Phaser canvas
const appContainer = document.querySelector<HTMLDivElement>("#app");
if (!appContainer) {
  throw new Error("Cannot find root container #app");
}

appContainer.innerHTML = "";

void initializePWA();

console.log("🎮 Starting Phaser 3 version");

// Boot Phaser game (tree-shaken by Vite)
import("@/phaser-main");
