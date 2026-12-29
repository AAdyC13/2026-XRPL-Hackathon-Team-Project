/**
 * Dashboard SPA lives under /app (see src/main.ts SPA fallback).
 * Production/VPS: Nest serves homepage at / and dashboard at /app/* on one origin.
 * Local dev: homepage Vite proxies /app -> dashboard dev server (vite.config.ts).
 */
const rawAppBase = import.meta.env.VITE_APP_BASE as string | undefined;

/**
 * 只接受以 / 開頭的路徑或 http(s) 絕對網址。
 *
 * Vite 會把 process.env 裡任何 VITE_ 開頭的變數一併當成 client env，而
 * Git Bash / MSYS 會在啟動 node 時把環境變數中的 "/app" 轉成
 * "C:/Program Files/Git/app"。若不擋，首頁「註冊/登入」就會連到一個
 * 不存在的路徑，而且只在 Windows 上建置時才會發生。
 */
const appBase =
  rawAppBase && (rawAppBase.startsWith("/") || /^https?:\/\//i.test(rawAppBase))
    ? rawAppBase
    : "/app";

export function appPath(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${appBase.replace(/\/$/, "")}${normalized}`;
}
