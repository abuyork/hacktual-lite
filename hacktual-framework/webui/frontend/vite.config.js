import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
// Backend serves the production build directly. During `npm run dev` we proxy
// API + WebSocket calls to the running uvicorn instance on :1337 so the dev
// server feels seamless.
export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: {
            "@": path.resolve(__dirname, "./src"),
        },
    },
    server: {
        port: 5173,
        proxy: {
            "/api": "http://127.0.0.1:1337",
            "/ws": {
                target: "ws://127.0.0.1:1337",
                ws: true,
            },
        },
    },
    build: {
        outDir: "dist",
        sourcemap: false,
        chunkSizeWarningLimit: 800,
    },
});
