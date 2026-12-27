import { execFileSync } from "node:child_process";

import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";
import { nodePolyfills } from "vite-plugin-node-polyfills";
import { VitePWA } from "vite-plugin-pwa";

let commit: string;
try {
  commit = execFileSync("git", ["rev-parse", "--short", "HEAD"], {
    encoding: "utf8",
  }).trim();
} catch (error) {
  console.warn("Could not determine the build commit:", error);
  commit = "unknown";
}

export default defineConfig({
  base: "./",
  envPrefix: "REACT_APP_",
  define: {
    __BUILD_TIME__: JSON.stringify(Date.now()),
    __GIT_COMMIT__: JSON.stringify(commit),
    // Jimp's bundled font constants refer to Node's __dirname; this app uses
    // its own public fonts instead.
    __dirname: JSON.stringify("/"),
  },
  plugins: [
    react(),
    nodePolyfills(),
    VitePWA({
      strategies: "injectManifest",
      srcDir: "src",
      filename: "service-worker.ts",
      injectRegister: false,
      manifest: false,
      injectManifest: {
        rollupFormat: "iife",
        globPatterns: ["**/*.{js,css,html,ico,png,svg,fnt,json}"],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
      },
    }),
  ],
  build: {
    outDir: "build",
  },
  test: {
    environment: "jsdom",
  },
});
