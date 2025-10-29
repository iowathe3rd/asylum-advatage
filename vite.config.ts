import { resolve } from "node:path";

import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

const appTitle = "Asylum Club // Neon Depths";
const appDescription =
  "Neon drenched top-down pixel playground inspired by the Asylum club in Almaty.";

export default defineConfig({
  plugins: [
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icon.svg"],
      manifest: {
        id: "/",
        name: appTitle,
        short_name: "Asylum",
        description: appDescription,
        start_url: "/",
        scope: "/",
        display: "standalone",
        background_color: "#030712",
        theme_color: "#0ea5e9",
        icons: [
          {
            src: "/icons/icon-192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "/icons/icon-512.png",
            sizes: "512x512",
            type: "image/png",
          },
          {
            src: "/icons/maskable-icon-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,ico,webmanifest}"],
      },
    }),
  ],
  resolve: {
    alias: {
      "@": resolve(__dirname, "src"),
    },
  },
});
