
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

const base = "/pdf-editor/";

export default defineConfig({
  base,
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: [
        "favicon.svg",
        "pwa-icon.svg",
        "pwa-icon-192.png",
        "pwa-icon-512.png",
        "pwa-icon-maskable.png",
        "pwa-icon-maskable.svg",
        "apple-touch-icon.png",
      ],
      manifest: {
        name: "PDF Editor",
        short_name: "PDF Editor",
        description: "Open, edit, and save PDF documents.",
        start_url: base,
        scope: base,
        display: "standalone",
        background_color: "#f4f0ff",
        theme_color: "#f4f0ff",
        icons: [
          {
            src: `${base}pwa-icon-192.png`,
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: `${base}pwa-icon-512.png`,
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
          {
            src: `${base}pwa-icon-maskable.png`,
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
          {
            src: `${base}pwa-icon.svg`,
            sizes: "any",
            type: "image/svg+xml",
            purpose: "any",
          },
        ],
      },
      workbox: {
        cleanupOutdatedCaches: true,
        globPatterns: ["**/*.{css,html,ico,js,mjs,png,svg,webp,woff2}"],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        navigateFallback: `${base}index.html`,
      },
    }),
  ],
});
