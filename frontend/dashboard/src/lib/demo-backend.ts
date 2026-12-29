/**
 * frontend/dashboard/src/lib/demo-backend.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * 展示模式用的「瀏覽器內假後端」。
 *
 * `installDemoBackend()` 會包一層 window.fetch：凡是打向 /api、/v1、/health 的
 * 請求都在本地組出 Response，永遠不會送出網路請求；其餘 URL 原樣放行。
 *
 * 讀取類端點回傳可展示的假資料；會改動狀態或需要 XRPL / Xaman / LLM 的端點
 * 一律回 503 + DEMO_DISABLED_MESSAGE，前端既有的 catch 會顯示成 toast。
 */

import { DEMO_DISABLED_MESSAGE, DEMO_TOKEN, IS_DEMO } from './demo-mode';

// ── 假資料 ────────────────────────────────────────────────────────────────────

const DEMO_XRP_ADDRESS = 'rDEMOxrplAddressForShowcaseOnly01';
const DEMO_ISSUER_ADDRESS = 'rDEMOgkcIssuerForShowcaseOnly0001';

type DemoUser = {
  id: string;
  username: string;
  email: string;
  role: 'user' | 'admin';
  verificationStatus: 'verified';
  xrpAddress: string;
  theme: 'light';
  /** 刻意為 false：沿用既有的「Demo 帳號」UI（側欄徽章、唯讀設定頁） */
  isActive: false;
};

function demoUser(email: string): DemoUser {
  const isAdmin = email.toLowerCase().includes('admin');
  return {
    id: isAdmin ? 'demo-admin' : 'demo-user-1',
    username: isAdmin ? '展示管理員' : '展示帳號',
    email: email || 'demo_user_1@gkc.edu.tw',
    role: isAdmin ? 'admin' : 'user',
    verificationStatus: 'verified',
    xrpAddress: DEMO_XRP_ADDRESS,
    theme: 'light',
    isActive: false,
  };
}

/** 登入後記住身分，讓之後的 /auth/me 回傳同一個人 */
let currentEmail = 'demo_user_1@gkc.edu.tw';

const DEMO_BALANCE = {
  gkcBalance: 1284.5,
  xrpBalance: 212.3,
  hasTrustLine: true,
  xrpAddress: DEMO_XRP_ADDRESS,
  gkcIssuerAddress: DEMO_ISSUER_ADDRESS,
  errorCode: null,
  errorMessage: null,
};

function hoursAgo(h: number) {
  return new Date(Date.now() - h * 3600_000).toISOString();
}

const DEMO_TRANSACTIONS = [
  {
    id: 'demo-tx-1',
    type: 'inference_settle',
    amount_gkc: -12.48,
    balance_after: 1284.5,
    reference_id: 'demo-session-9f2',
    tx_hash: 'DEMO0000000000000000000000000000000000000000000000000000000000A1',
    description: 'AI 推論結算（Llama 2 13B）',
    created_at: hoursAgo(2),
  },
  {
    id: 'demo-tx-2',
    type: 'compute_reward',
    amount_gkc: 86.0,
    balance_after: 1296.98,
    reference_id: 'demo-node-001',
    tx_hash: 'DEMO0000000000000000000000000000000000000000000000000000000000B2',
    description: '算力貢獻分潤（A100 Server 1）',
    created_at: hoursAgo(26),
  },
  {
    id: 'demo-tx-3',
    type: 'rental_escrow',
    amount_gkc: -240.0,
    balance_after: 1210.98,
    reference_id: 'demo-rental-44c',
    tx_hash: 'DEMO0000000000000000000000000000000000000000000000000000000000C3',
    description: '算力出租 Escrow 鎖定（24 小時）',
    created_at: hoursAgo(50),
  },
  {
    id: 'demo-tx-4',
    type: 'deposit',
    amount_gkc: 1000.0,
    balance_after: 1450.98,
    reference_id: null,
    tx_hash: 'DEMO0000000000000000000000000000000000000000000000000000000000D4',
    description: 'XRP 兌換 GKC 入金',
    created_at: hoursAgo(96),
  },
];

const DEMO_API_KEYS = [
  {
    id: 'demo-key-1',
    key_prefix: 'gkc_demo_7f3a',
    name: '展示用 Key',
    daily_limit_gkc: 100,
    spent_today_gkc: 12.48,
    total_spent_gkc: 338.9,
    last_used_at: hoursAgo(2),
    revoked_at: null,
    created_at: hoursAgo(240),
  },
];

const DEMO_ADMIN_USERS = [
  {
    id: 'demo-u-1',
    username: '王小明',
    email: 'ming@gkc.edu.tw',
    role: 'user',
    verificationStatus: 'pending',
    xrpAddress: null,
    createdAt: hoursAgo(5),
  },
  {
    id: 'demo-u-2',
    username: '李資工',
    email: 'lee@gkc.edu.tw',
    role: 'node_owner',
    verificationStatus: 'pending',
    xrpAddress: DEMO_XRP_ADDRESS,
    createdAt: hoursAgo(14),
  },
  {
    id: 'demo-u-3',
    username: '陳實驗室',
    email: 'chen@gkc.edu.tw',
    role: 'provider',
    verificationStatus: 'verified',
    xrpAddress: DEMO_XRP_ADDRESS,
    createdAt: hoursAgo(72),
  },
  {
    id: 'demo-u-4',
    username: '測試退件',
    email: 'reject@gkc.edu.tw',
    role: 'user',
    verificationStatus: 'rejected',
    xrpAddress: null,
    createdAt: hoursAgo(120),
  },
];

const DEMO_REPLY = [
  '這是**純前端展示版**的模擬回覆，沒有連線到任何 GPU 節點或語言模型。\n\n',
  '在完整版中，這段文字會由校園內的 GPU 節點以 ',
  '`vLLM` / `Ollama` 串流產生，並即時計費：\n\n',
  '1. 開啟推論 session 並鎖定 Payment Channel\n',
  '2. 逐 token 累計 input / output 用量\n',
  '3. 斷線時結算，將 Merkle 根寫入 XRP Ledger\n\n',
  '展示版僅呈現介面與計費流程，數字為示意值。',
];

// ── Response 工具 ─────────────────────────────────────────────────────────────

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function disabled(): Response {
  return json({ message: DEMO_DISABLED_MESSAGE, error: DEMO_DISABLED_MESSAGE }, 503);
}

/** 以 OpenAI SSE 格式串流一段固定文字，讓 AI 推論頁的串流 UI 能完整演示 */
function sseChatStream(): Response {
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      for (const piece of DEMO_REPLY) {
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({ choices: [{ delta: { content: piece } }] })}\n\n`,
          ),
        );
        await new Promise((r) => setTimeout(r, 120));
      }
      const outputTokens = Math.ceil(DEMO_REPLY.join('').length / 4);
      const inputTokens = 48;
      controller.enqueue(
        encoder.encode(
          `event: gkc_meta\ndata: ${JSON.stringify({
            input_tokens: inputTokens,
            output_tokens: outputTokens,
            cost_gkc: (inputTokens / 1000) * 0.4 + (outputTokens / 1000) * 1.2,
          })}\n\n`,
        ),
      );
      controller.enqueue(encoder.encode('data: [DONE]\n\n'));
      controller.close();
    },
  });
  return new Response(stream, {
    status: 200,
    headers: { 'Content-Type': 'text/event-stream' },
  });
}

// ── 路由表 ────────────────────────────────────────────────────────────────────

type Ctx = { url: URL; method: string; body: Record<string, unknown> };
type Route = [method: string, pattern: RegExp, handler: (ctx: Ctx) => Response];

const ROUTES: Route[] = [
  ['GET', /^\/health$/, () => json({ status: 'ok', mode: 'static-demo' })],

  ['POST', /^\/api\/v1\/auth\/(login|register)$/, ({ body }) => {
    currentEmail = String(body.email ?? currentEmail);
    return json({ token: DEMO_TOKEN, user: demoUser(currentEmail) });
  }],
  ['GET', /^\/api\/v1\/auth\/me$/, () => json(demoUser(currentEmail))],
  ['PATCH', /^\/api\/v1\/auth\/preferences$/, ({ body }) =>
    json({ ok: true, theme: String(body.theme ?? 'light') })],

  ['GET', /^\/api\/v1\/wallet\/balance$/, () => json(DEMO_BALANCE)],
  ['GET', /^\/api\/v1\/wallet\/transactions$/, () =>
    json({ transactions: DEMO_TRANSACTIONS, total: DEMO_TRANSACTIONS.length })],
  ['GET', /^\/api\/v1\/wallet\/check\/active$/, () => json({ active: false, check: null })],

  ['GET', /^\/api\/v1\/api-keys$/, () => json({ keys: DEMO_API_KEYS })],

  ['GET', /^\/api\/v1\/admin\/users$/, ({ url }) => {
    const status = url.searchParams.get('status');
    const users = status
      ? DEMO_ADMIN_USERS.filter((u) => u.verificationStatus === status)
      : DEMO_ADMIN_USERS;
    return json({ users, total: users.length, page: 1, limit: 50 });
  }],

  ['POST', /^\/v1\/chat\/completions$/, () => sseChatStream()],
];

// ── 安裝 ──────────────────────────────────────────────────────────────────────

/** 展示模式下攔截後端 API；非展示模式為 no-op */
export function installDemoBackend(): void {
  if (!IS_DEMO) return;
  if ((window as { __GKC_DEMO_BACKEND__?: boolean }).__GKC_DEMO_BACKEND__) return;
  (window as { __GKC_DEMO_BACKEND__?: boolean }).__GKC_DEMO_BACKEND__ = true;

  const originalFetch = window.fetch.bind(window);

  window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const raw =
      typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    const url = new URL(raw, window.location.origin);

    // 只接管本站的後端 API，其餘（字型等）原樣放行
    const isBackendCall =
      url.origin === window.location.origin &&
      /^\/(api|v1|health)(\/|$)/.test(url.pathname);
    if (!isBackendCall) return originalFetch(input as RequestInfo, init);

    const method = (
      init?.method ?? (input instanceof Request ? input.method : 'GET')
    ).toUpperCase();

    let body: Record<string, unknown> = {};
    if (typeof init?.body === 'string') {
      try {
        body = JSON.parse(init.body) as Record<string, unknown>;
      } catch {
        body = {};
      }
    }

    const match = ROUTES.find(([m, pattern]) => m === method && pattern.test(url.pathname));
    const response = match ? match[2]({ url, method, body }) : disabled();

    // 讓畫面上的 loading 狀態看得出來，而不是瞬間完成
    await new Promise((r) => setTimeout(r, 180));
    return response;
  };

  console.info('[GKC] 純前端展示模式：API 由瀏覽器內假後端回應，不會發出對外請求。');
}
