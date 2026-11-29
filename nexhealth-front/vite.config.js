import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    sourcemap: true,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: "react", test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/, priority: 30 },
            { name: "motion", test: /node_modules[\\/](motion|motion-dom|motion-utils|framer-motion)[\\/]/, priority: 20 },
            { name: "rede", test: /node_modules[\\/](axios|socket\.io-client|engine\.io-client|socket\.io-parser|engine\.io-parser)[\\/]/, priority: 10 },
          ],
        },
      },
    },
  },
  optimizeDeps: {
    include: ["recharts"],
  },
  test: {
    environment: "jsdom",
    setupFiles: "./src/test/setup.js",
    globals: true,
    exclude: ["e2e/**", "e2e-real/**", "node_modules/**", "dist/**"],
  },
});
