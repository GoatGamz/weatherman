import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Vite is the dev server and build tool for the React app.
// The "proxy" forwards any request starting with /api to the FastAPI
// backend on port 8000, so the browser only ever talks to one address.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": "http://localhost:8000",
    },
  },
});
