import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } },
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
    allowedHosts: [".devtunnels.ms"], // VS Code port forwarding
    // The browser asks Vite for /api, and Vite passes it on to our server: no CORS needed.
    proxy: { "/api": "http://127.0.0.1:3000" },
  },
});
