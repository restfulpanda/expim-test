import { queryOptions } from "@tanstack/react-query";

import { request, type Schemas } from "./client";

type PeriodParams = { from?: string; to?: string };
type ReceiptParams = PeriodParams & { product_id?: number };
export type SaleParams = ReceiptParams & { marketplace?: Schemas["Marketplace"] };

function withParams(path: string, params: Record<string, string | number | undefined>) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) query.set(key, String(value));
  }
  return query.size ? `${path}?${query}` : path;
}

const post = <T>(path: string, body?: unknown) =>
  request<T>(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

export const queries = {
  products: () =>
    queryOptions({
      queryKey: ["products"],
      queryFn: () => request<Schemas["Product"][]>("/products"),
    }),
  summary: ({ from, to }: PeriodParams) =>
    queryOptions({
      queryKey: ["summary", { from, to }],
      queryFn: () => request<Schemas["Summary"]>(withParams("/summary", { from, to })),
    }),
  sales: (params: SaleParams) =>
    queryOptions({
      queryKey: ["sales", params],
      queryFn: () => request<Schemas["Sale"][]>(withParams("/sales", params)),
    }),
  receipts: (params: ReceiptParams) =>
    queryOptions({
      queryKey: ["receipts", params],
      queryFn: () => request<Schemas["Receipt"][]>(withParams("/receipts", params)),
    }),
  stock: (asOf?: string) =>
    queryOptions({
      queryKey: ["stock", asOf],
      queryFn: () => request<Schemas["Stock"]>(withParams("/stock", { as_of: asOf })),
    }),
};

export const mutations = {
  createSale: (body: Schemas["NewSale"]) => post<{ impact: Schemas["Impact"] }>("/sales", body),
  createReceipt: (body: Schemas["NewReceipt"]) => post<{ impact: Schemas["Impact"] }>("/receipts", body),
  syncDemo: () => post<Schemas["SyncResult"]>("/sync/demo"),
  resetDemo: () => post<void>("/demo/reset"),
};
