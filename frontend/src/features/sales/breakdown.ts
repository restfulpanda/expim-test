import type { Schemas } from "@/shared/api/client";
import { METRIC_LABELS, type MetricName } from "@/shared/api/labels";
import type { SaleParams } from "@/shared/api/queries";
import { formatMargin } from "@/shared/lib/format";
import { formatMoney } from "@/shared/lib/money";

import type { SaleColumn } from "./SalesTable";

export type BreakdownMetric = Exclude<MetricName, "units">;

/** Что расшифровать: показатель, его срез и числа, по которым щёлкнули. */
export type BreakdownTarget = {
  metric: BreakdownMetric;
  scope: string;
  metrics: Schemas["Metrics"];
  filter: SaleParams;
};

export const BREAKDOWN_COLUMNS: Record<BreakdownMetric, SaleColumn[]> = {
  profit: ["revenue", "cogs", "expenses", "profit"],
  margin: ["revenue", "profit", "margin"],
  revenue: ["unit_price", "revenue"],
  cogs: ["cogs"],
  expenses: ["commission", "logistics", "ads", "expenses"],
  commission: ["commission"],
  logistics: ["logistics"],
  ads: ["ads"],
};

const FORMULAS: Partial<Record<BreakdownMetric, [sign: string, metric: BreakdownMetric][]>> = {
  profit: [["", "revenue"], ["−", "cogs"], ["−", "expenses"]],
  margin: [["", "profit"], ["÷", "revenue"]],
  expenses: [["", "commission"], ["+", "logistics"], ["+", "ads"]],
};

const SUM_NOTES: Partial<Record<BreakdownMetric, string>> = {
  revenue: "Количество × цена по каждой продаже",
  cogs: "Количество × цена закупки по партиям FIFO каждой продажи",
};

export const formatMetric = (metrics: Schemas["Metrics"], name: BreakdownMetric) =>
  name === "margin" ? formatMargin(metrics.margin) : formatMoney(metrics[name]);

export function explain({ metric, metrics }: BreakdownTarget) {
  return {
    terms: (FORMULAS[metric] ?? []).map(([sign, name]) => ({
      sign,
      label: METRIC_LABELS[name],
      value: formatMetric(metrics, name),
    })),
    note: SUM_NOTES[metric] ?? "Сумма по продажам",
    result: formatMetric(metrics, metric),
  };
}
