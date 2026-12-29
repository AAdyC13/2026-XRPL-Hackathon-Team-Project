# 高科幣 (GKC) — AI 算力平台

以 **XRP Ledger** 為結算層的校園 GPU 算力共享與 AI 推論平台。結合三條核心產品線：AI 推論服務、算力出租（Escrow 保障）、算力貢獻分潤（XRPL Hooks）。

> **整合狀態**：登入／註冊、Admin 審核流程、Xaman 錢包綁定、Authorized TrustLine 已接後端 API；部署時自動 `migrate`，seed 可手動執行。內部管理另提供獨立 **AdminJS admin-api**（`pnpm admin:dev` → `http://localhost:3002/admin`），可依 Prisma models 動態提供多表 CRUD（`User` 保留特化審核與密碼重設）。AI 推論、Payment Channel、節點等仍待 Phase 2+ API。  
> API 文件：[docs/GKC-PLATFORM-API.md](./docs/GKC-PLATFORM-API.md)　｜　後端架構：[docs/BACKEND.md](./docs/BACKEND.md)　｜　Admin 後台：[docs/ADMINJS.md](./docs/ADMINJS.md)　｜　變更記錄：[CHANGELOG.md](./CHANGELOG.md)

## 部署架構

GitHub Actions 透過 `deploy-vps.yml` 建置映像並以 `docker compose --env-file deploy.env` 部署到 VPS（`127.0.1.3:3000`：Nest API + `frontend/` 靜態檔）。部署後會觀察 3 分鐘並在健康檢查失敗時回滾到上一個成功映像；伺服器 `.env` 的 `DATABASE_URL` 請用 Compose 服務名 `postgres`，見 [docs/DATABASE.md](docs/DATABASE.md)、[docs/BACKEND.md](docs/BACKEND.md)。

- `frontend/homepage/`：GridCore 官網，build 至 `dist/public/`（`/`）
- `frontend/dashboard/`：GKC 使用者平台 SPA，build 至 `dist/public/app/`（`/app/*`）
- `src/`：NestJS API 進入點與模組，production 會 serve `dist/public/`（官網）與 `dist/public/app/`（Dashboard）
- `client-legacy/`：舊 XRPL demo client，只作本地參考，不進 Docker build，也不部署到 VPS
- `3001` 獨立前端部署已停用，不再使用 `/opt/xrpl-frontend`

> **自動觸發已停用**：`ci.yml`、`deploy-vps.yml`、`ghcr-cleanup.yml` 的 `push` / `pull_request` / `schedule` 條件皆已註解保留，三個 workflow 目前只能從 Actions 頁面手動執行（`workflow_dispatch`）。要恢復自動部署，把各檔案開頭 `on:` 區塊的註解解除即可。

---

## 純前端展示版（靜態部署）

> **已上線**：<https://xrpl-demo.andyproject.app>

供對外展示用的 build：**不需要後端 API、PostgreSQL、Redis，也不連線 XRP Ledger**。

```bash
pnpm build:demo     # 等同 build:frontend，但 dashboard 以 --mode demo 建置
```

產物仍是 `dist/public/`（官網，`/`）與 `dist/public/app/`（SPA，`/app/`），直接丟到任何靜態主機即可。唯一的伺服器需求是 SPA history fallback：`/app/*` → `/app/index.html`（Cloudflare Pages / Netlify 可直接吃隨附的 `dist/public/_redirects`；Nginx 用 `try_files`）。

運作方式：`VITE_DEMO_MODE=1` 時，`frontend/dashboard/src/lib/demo-backend.ts` 會在 React 掛載前接管 `window.fetch`，於瀏覽器內回應所有 `/api`、`/v1`、`/health` 請求——讀取類端點回傳示意資料，需要 XRPL / Xaman / LLM 的端點回 503 並顯示「展示版：此功能需要後端服務，已停用」。AI 推論頁的串流回覆也由本地 SSE 模擬，可完整演示介面與計費流程。

- 展示版登入：任意電子郵件 + 任意非空密碼皆可通過；以含 `admin` 的信箱（如 `admin@gkc.edu.tw`）登入可進管理後台
- 展示版帳號沿用既有的「Demo 帳號」UI（側欄徽章、唯讀的帳號設定）
- 對外請求僅剩 Google Fonts；合作院校 logo 已改為本地 `public/` 檔案
- 一般 build（`pnpm build` / `pnpm build:frontend`）行為不變，demo 程式碼會被完整 tree-shake 掉

線上那份部署在維護者自己的 VPS，以單一 nginx 容器承載，**不接 CD**（本 repo 是公開的且有外部協作者具 push 權限）。改內容後要重新部署，請聯絡維護者；`deploy-vps.yml` 的 `deploy` job 已整段註解，不再是可用路徑。

---

## 快速開始

```bash
# 安裝依賴
pnpm install

# 啟動 PostgreSQL
docker compose up -d postgres

# 環境變數與資料庫（首次）
cp .env.example .env
pnpm db:migrate
pnpm seed:db

# 前端伺服器
pnpm frontend

# 後端伺服器
pnpm backend

# 舊 XRPL demo（選用）
pnpm dev:legacy

# 自動化測試
cp .env.test.example .env.test
pnpm test
```

### 測試帳號
| 欄位 | 值 |
|------|-----|
| 帳號 | `demo_user_1@gkc.edu.tw` / `demo_user_2@gkc.edu.tw` |
| 密碼 | `Demo1234`（兩者相同） |

> 由 `pnpm seed:db` 寫入。生產環境容器啟動時自動 `migrate`；seed 需手動執行，詳見 [docs/DATABASE.md](./docs/DATABASE.md)。

---

## 技術棧

| 層 | 技術 |
|----|------|
| 前端框架 | React 19 + TypeScript |
| 建置工具 | Vite 7 |
| 樣式 | Tailwind CSS v4（`@theme inline`）|
| 元件庫 | shadcn/ui + Radix UI |
| 路由 | wouter v3（已 patch）|
| 圖表 | recharts |
| 通知 | sonner |
| 後端框架 | NestJS 11 + Prisma 6 + PostgreSQL + Redis |
| 內部管理後台 | AdminJS 7（獨立 `admin-api`，`@adminjs/prisma`） |
| XRPL SDK | xrpl.js 3.x |
| AI 推論 | Ollama / vLLM |

---

## 專案結構

```
gkc-platform/
├── frontend/
│   ├── homepage/                  # GridCore 官網 (Vite + React)
│   └── dashboard/                 # GKC 平台 SPA (React + TypeScript)
│       └── src/                   # pages、components、contexts…
├── src/                           # NestJS API + production 靜態前端託管
├── admin/                         # AdminJS admin-api（獨立程序，Prisma 多表動態 CRUD + User 特化）
├── server/                        # 過渡期 legacy Express routes/services（逐步收斂到 src/）
├── shared/                        # 共用型別
├── BACKEND_SPECIFICATION.md       # 後端 API 完整規格書
└── README.md
```