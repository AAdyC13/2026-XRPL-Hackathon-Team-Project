import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv } from "vite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "../..");

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, repoRoot, "");
  const apiOrigin = `http://localhost:${env.PORT ?? "3000"}`;
  const port = Number(env.DEV_DASHBOARD_PORT) || 5173;
  // 純前端展示版：`--mode demo`（pnpm build:demo）或根目錄 .env 的 VITE_DEMO_MODE=1
  const demoMode = mode === "demo" || env.VITE_DEMO_MODE === "1" || env.VITE_DEMO_MODE === "true";

  return {
    base: "/app/",
    define: {
      "import.meta.env.VITE_DEMO_MODE": JSON.stringify(demoMode ? "1" : "0"),
    },
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "src"),
        "@shared": path.resolve(repoRoot, "shared"),
        "@assets": path.resolve(repoRoot, "attached_assets"),
      },
    },
    root: __dirname,
    server: {
      port,
      proxy: {
        "/api": apiOrigin,
        "/health": apiOrigin,
        "/v1": apiOrigin,
      },
    },
    build: {
      outDir: path.resolve(repoRoot, "dist/public/app"),
      emptyOutDir: false,
    },
  };
});
