import type { Schemas } from "./client";

export const MARKETPLACE_LABELS: Record<Schemas["Marketplace"], string> = { ozon: "Ozon", wb: "WB" };

export type MetricName = keyof Schemas["Metrics"];

export const METRIC_LABELS: Record<MetricName, string> = {
  units: "Продано, шт.",
  revenue: "Выручка",
  cogs: "Себестоимость",
  commission: "Комиссия",
  logistics: "Логистика",
  ads: "Реклама",
  expenses: "Расходы",
  profit: "Прибыль",
  margin: "Маржа",
};
