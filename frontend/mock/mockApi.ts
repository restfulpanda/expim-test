import { readFileSync } from "node:fs";

import type { Plugin } from "vite";

/** Читается при запросе, поэтому обычный запуск и сборка от примеров не зависят. */
const example = (name: string) => JSON.parse(readFileSync(`../contracts/examples/${name}.json`, "utf8"));

const DELAY_MS = 400;
/** Период с этой даты отвечает ошибкой, чтобы посмотреть экран ошибки. */
const ERROR_FROM = "2020-01-01";
const EMPTY = { units: 0, revenue: 0, cogs: 0, commission: 0, logistics: 0, ads: 0, expenses: 0, profit: 0, margin: null };

let synced = false;

type Operation = { product_id: number; marketplace?: string; sold_on?: string; received_on?: string };

type Reply = [status: number, body?: unknown];

function getSummary(from: string | null, to: string | null): Reply {
  if (from === "2026-12-06" && to === "2026-12-07") return [200, example("summary-period-06-07")];
  const hasSales = (!from || from <= "2026-12-08") && (!to || to >= "2026-12-04");
  if (hasSales) return [200, example(synced ? "summary-after-sync" : "summary")];
  const nothing = { by_product: [], by_marketplace: [], by_product_marketplace: [], by_day: [] };
  return [200, { ...example("summary"), ...nothing, period: { from: from ?? to, to: to ?? from }, totals: EMPTY }];
}

function reply(route: string, query: URLSearchParams, body: Record<string, unknown>): Reply {
  const from = query.get("from");
  const to = query.get("to");
  if (from === ERROR_FROM) {
    return [500, { error: { code: "internal_error", message: "Внутренняя ошибка сервера", fields: {} } }];
  }
  const matches = (item: Operation) => {
    const day = item.sold_on ?? item.received_on ?? "";
    const productId = query.get("product_id");
    const marketplace = query.get("marketplace");
    return (
      (!from || day >= from) &&
      (!to || day <= to) &&
      (!productId || productId === String(item.product_id)) &&
      (!marketplace || marketplace === item.marketplace)
    );
  };

  switch (route) {
    case "GET /api/health":
      return [200, { status: "ok" }];
    case "GET /api/products":
      return [200, example("products")];
    case "GET /api/summary":
      return getSummary(from, to);
    case "GET /api/sales":
      return [200, example("sales").filter(matches)];
    case "GET /api/receipts":
      return [200, example("receipts").filter(matches)];
    case "GET /api/stock":
      return [200, example("stock")];
    case "POST /api/receipts":
      return body.qty === 13 ? [422, example("error-validation")] : [201, example("create-receipt-backdated")];
    case "POST /api/sales":
      // Примера успешной продажи в контракте нет: ответ собран из соседних примеров.
      return Number(body.qty) > 1
        ? [409, example("error-insufficient-stock")]
        : [201, { sale: example("sales")[0], impact: example("sync-first").impact }];
    case "POST /api/sync/demo": {
      const result = example(synced ? "sync-repeat" : "sync-first");
      synced = true;
      return [200, result];
    }
    case "POST /api/demo/reset":
      synced = false;
      return [204];
    default:
      return [404, { error: { code: "not_found", message: "Не найдено", fields: {} } }];
  }
}

/** Ответы из contracts/examples вместо backend. Только сервер разработки: `apply` исключает сборку. */
export function mockApi(): Plugin {
  return {
    name: "expim-mock-api",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url ?? "/", "http://localhost");
        if (!url.pathname.startsWith("/api/")) return next();
        let text = "";
        for await (const chunk of req) text += chunk;
        const [status, body] = reply(`${req.method} ${url.pathname}`, url.searchParams, text ? JSON.parse(text) : {});
        await new Promise((resolve) => setTimeout(resolve, DELAY_MS));
        res.statusCode = status;
        res.setHeader("Content-Type", "application/json");
        res.end(body === undefined ? undefined : JSON.stringify(body));
      });
    },
  };
}
