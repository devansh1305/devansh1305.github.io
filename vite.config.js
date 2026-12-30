import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

function injectPrerenderedHtml() {
  return {
    name: "inject-prerendered-html",
    transformIndexHtml(html) {
      const ssrHtmlPath = path.resolve(process.cwd(), ".ssr-temp/app.html");
      if (!fs.existsSync(ssrHtmlPath)) return html;
      const appHtml = fs.readFileSync(ssrHtmlPath, "utf8");
      return html.replace(
        '<div id="root"></div>',
        `<div id="root">${appHtml}</div>`,
      );
    },
  };
}

export default defineConfig({
  base: process.env.VITE_BASE_PATH || "/",
  plugins: [
    react(),
    tailwindcss(),
    injectPrerenderedHtml(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: [
        "favicon.png",
        "apple-touch-icon.png",
        "og-image.png",
        "robots.txt",
        "oembed.json",
        "llms.txt",
        "llms-full.txt",
        "resume.json",
        "sitemap.xml",
      ],
      manifest: {
        id: "/",
        name: "Devansh Panirwala | Senior Software Engineer",
        short_name: "Devansh",
        description:
          "Devansh Panirwala's personal website and online resume. Senior Software Engineer at Allegion, M.S. in Computer Science at Georgia Tech, and AWS Certified Developer.",
        start_url: "/",
        scope: "/",
        display: "standalone",
        orientation: "portrait-primary",
        background_color: "#121212",
        theme_color: "#14b8a6",
        categories: ["portfolio", "productivity"],
        icons: [
          {
            src: "pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "pwa-maskable-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
        screenshots: [
          {
            src: "og-image.png",
            sizes: "1200x630",
            type: "image/png",
            form_factor: "wide",
            label: "Devansh Panirwala - Portfolio & Resume",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2,json,txt,xml}"],
        globIgnores: ["**/resume_gatsby/**"],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        navigateFallbackDenylist: [
          /^\/resume_gatsby/,
          /^\/llms(-full)?\.txt$/,
          /^\/resume\.json$/,
          /^\/sitemap\.xml$/,
          /^\/oembed\.json$/,
        ],
        runtimeCaching: [
          {
            urlPattern: /\.gif$/i,
            handler: "CacheFirst",
            options: {
              cacheName: "media-gifs",
              expiration: {
                maxEntries: 5,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: "StaleWhileRevalidate",
            options: {
              cacheName: "google-fonts-stylesheets",
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "google-fonts-webfonts",
              expiration: {
                maxEntries: 20,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
    }),
  ],
  publicDir: "static",
  build: {
    outDir: "public",
    emptyOutDir: true,
  },
});
