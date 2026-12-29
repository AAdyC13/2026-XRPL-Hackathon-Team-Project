/**
 * frontend/dashboard/src/lib/demo-mode.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * 純前端展示模式（static demo）。
 *
 * 以 build 時的 `VITE_DEMO_MODE=1` 開啟。開啟後 `lib/demo-backend.ts` 會攔截
 * 所有對 /api、/v1、/health 的 fetch，於瀏覽器內回傳假資料，整個 SPA 因此
 * 可以部署在任何「只提供靜態檔案」的主機上：
 *
 *   - 不需要 NestJS API、PostgreSQL、Redis
 *   - 不連線 XRPL（testnet.xrpl.org 僅為使用者點擊的外部連結）
 *   - 除了 Google Fonts 以外不會發出任何對外請求
 *
 * 未開啟時（預設）行為完全不變，照常打真實後端。
 */

const flag = import.meta.env.VITE_DEMO_MODE;

/** 是否為純前端展示版 build */
export const IS_DEMO = flag === '1' || flag === 'true';

/** 展示模式用的假 token；僅存在於 localStorage，不具任何效力 */
export const DEMO_TOKEN = 'demo.static.no-backend';

/** 需要真實後端的功能在展示版的統一訊息 */
export const DEMO_DISABLED_MESSAGE = '展示版：此功能需要後端服務，已停用';

/** 展示版登入提示用的帳號 */
export const DEMO_CREDENTIALS = {
  user: 'demo_user_1@gkc.edu.tw',
  admin: 'admin@gkc.edu.tw',
  password: 'Demo1234',
} as const;
