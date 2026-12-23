import { defineConfig } from "vite";

export default defineConfig({
  base: "/g2/", // our server offers the built app under this path
  server: {
    host: "127.0.0.1",
    port: 5174,
    strictPort: true,
    // Same as the dashboard: Vite passes /api on to our server, so no CORS is needed.
    proxy: { "/api": "http://127.0.0.1:3000" },
  },
});
