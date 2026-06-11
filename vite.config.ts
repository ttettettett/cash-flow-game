import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { fileURLToPath, URL } from "node:url";

const base = process.env.VITE_BASE_PATH || "/";
const disablePwa = process.env.VITE_DISABLE_PWA === "true";

export default defineConfig({
  base,
  resolve: {
    alias: disablePwa
      ? {
          "virtual:pwa-register": fileURLToPath(new URL("./src/pwa/pwaRegisterShim.ts", import.meta.url))
        }
      : {}
  },
  plugins: [
    react(),
    !disablePwa &&
      VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icons/apple-touch-icon.png"],
      manifest: {
        name: "キャッシュフロー・メモ",
        short_name: "CFメモ",
        lang: "ja",
        description: "通信なしで使えるキャッシュフロー系ボードゲーム用の財務メモです。",
        start_url: ".",
        scope: ".",
        display: "standalone",
        background_color: "#F7F8FA",
        theme_color: "#2563EB",
        icons: [
          {
            src: "icons/icon-192.png",
            sizes: "192x192",
            type: "image/png"
          },
          {
            src: "icons/icon-512.png",
            sizes: "512x512",
            type: "image/png"
          },
          {
            src: "icons/maskable-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable"
          },
          {
            src: "icons/apple-touch-icon.png",
            sizes: "180x180",
            type: "image/png"
          }
        ]
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,png,svg,ico,json}"]
      },
      devOptions: {
        enabled: false
      }
      })
  ].filter(Boolean),
  test: {
    environment: "jsdom",
    setupFiles: "./vitest.setup.ts",
    globals: true
  }
});
