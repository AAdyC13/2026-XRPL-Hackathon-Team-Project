# 高科幣 (GKC) — AI 算力平台

以 **XRP Ledger** 為結算層的校園 GPU 算力共享與 AI 推論平台。結合三條核心產品線：AI 推論服務、算力出租（Escrow 保障）、算力貢獻分潤（XRPL Hooks）。

> **整合狀態**：登入／註冊、Admin 審核流程、Xaman 錢包綁定、Authorized TrustLine 已接後端 API；部署時自動 `migrate`，seed 可手動執行。內部管理另提供獨立 **AdminJS admin-api**（`pnpm admin:dev` → `http://localhost:3002/admin`），可依 Prisma models 動態提供多表 CRUD（`User` 保留特化審核與密碼重設）。AI 推論、Payment Channel、節點等仍待 Phase 2+ API。  
> API 文件：[docs/GKC-PLATFORM-API.md](./docs/GKC-PLATFORM-API.md)　｜　後端架構：[docs/BACKEND.md](./docs/BACKEND.md)　｜　Admin 後台：[docs/ADMINJS.md](./docs/ADMINJS.md)　｜　變更記錄：[CHANGELOG.md](./CHANGELOG.md)

## 部署架構

推送到 `main` 分支時，GitHub Actions 透過 `deploy-vps.yml` 建置映像並以 `docker compose --env-file deploy.env` 部署到 VPS（`127.0.1.3:3000`：Nest API + `frontend/` 靜態檔）。部署後會觀察 3 分鐘並在健康檢查失敗時回滾到上一個成功映像；伺服器 `.env` 的 `DATABASE_URL` 請用 Compose 服務名 `postgres`，見 [docs/DATABASE.md](docs/DATABASE.md)、[docs/BACKEND.md](docs/BACKEND.md)。

- `frontend/homepage/`：GridCore 官網，build 至 `dist/public/`（`/`）
- `frontend/dashboard/`：GKC 使用者平台 SPA，build 至 `dist/public/app/`（`/app/*`）
- `src/`：NestJS API 進入點與模組，production 會 serve `dist/public/`（官網）與 `dist/public/app/`（Dashboard）
- `client-legacy/`：舊 XRPL demo client，只作本地參考，不進 Docker build，也不部署到 VPS
- `3001` 獨立前端部署已停用，不再使用 `/opt/xrpl-frontend`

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