import { useQuery, useQueryClient } from "@tanstack/react-query";
import { App, Card, Empty, Flex, Typography } from "antd";
import { useState } from "react";

import { usePeriod } from "@/features/period";
import { BreakdownDrawer, type BreakdownTarget } from "@/features/sales";
import type { Schemas } from "@/shared/api/client";
import { MARKETPLACE_LABELS } from "@/shared/api/labels";
import { queries } from "@/shared/api/queries";
import { formatDate } from "@/shared/lib/format";
import { QueryState } from "@/shared/ui/QueryState";

import { DailyProfit } from "./DailyProfit";
import { KeyMetrics } from "./KeyMetrics";
import type { OpenBreakdown, Slice } from "./MetricAmount";
import { ProductMarketplaceTable } from "./ProductMarketplaceTable";
import { ProductProfit } from "./ProductProfit";
import { StockAndCheck } from "./StockAndCheck";
import styles from "./summary.module.css";
import { TopExpenses } from "./TopExpenses";

type ReportProps = { summary: Schemas["Summary"]; onOpen: OpenBreakdown; onOpenDay: (date: string) => void };

function Report({ summary, onOpen, onOpenDay }: ReportProps) {
  const { period } = summary;
  const total: Slice = { scope: "все продажи", metrics: summary.totals, filter: period };
  const products = summary.by_product.map(({ product_id, product_name, metrics }) => ({
    scope: product_name,
    metrics,
    filter: { ...period, product_id },
  }));
  const marketplaces = summary.by_marketplace.map(({ marketplace, metrics }) => ({
    scope: MARKETPLACE_LABELS[marketplace],
    metrics,
    filter: { ...period, marketplace },
  }));
  const matrix = summary.by_product_marketplace.map(({ product_id, product_name, marketplace, metrics }) => ({
    scope: `${product_name}, ${MARKETPLACE_LABELS[marketplace]}`,
    product: product_name,
    marketplace: MARKETPLACE_LABELS[marketplace],
    metrics,
    filter: { ...period, product_id, marketplace },
  }));
  return (
    <Flex vertical gap="middle">
      <Typography.Text type="secondary">
        {formatDate(period.from)} – {formatDate(period.to)}. Нажмите на сумму, чтобы увидеть расчёт.
      </Typography.Text>
      <KeyMetrics slice={total} onOpen={onOpen} />
      <StockAndCheck summary={summary} />
      {matrix.length === 0 ? (
        <Card variant="borderless">
          <Empty description="За этот период продаж нет. Выберите другие даты или «Всё время»." />
        </Card>
      ) : (
        <>
          <div className={styles.columns}>
            <ProductProfit slices={products} onOpen={onOpen} />
            <TopExpenses total={total} marketplaces={marketplaces} onOpen={onOpen} />
          </div>
          <ProductMarketplaceTable rows={matrix} total={total} onOpen={onOpen} />
          <DailyProfit days={summary.by_day} onOpenDay={onOpenDay} />
        </>
      )}
    </Flex>
  );
}

export function SummaryPage() {
  const { period } = usePeriod();
  const summary = useQuery(queries.summary(period));
  const [target, setTarget] = useState<BreakdownTarget | null>(null);
  const queryClient = useQueryClient();
  const { message } = App.useApp();

  /** В `by_day` нет расходов и себестоимости, поэтому полный расчёт дня даёт сервер. */
  function openDay(date: string) {
    queryClient.fetchQuery(queries.summary({ from: date, to: date })).then(
      (day) => setTarget({ metric: "profit", scope: formatDate(date), metrics: day.totals, filter: day.period }),
      (error: Error) => message.error(error.message),
    );
  }

  return (
    <>
      <Typography.Title level={2}>Сводка</Typography.Title>
      <QueryState query={summary}>
        {(data) => <Report summary={data} onOpen={setTarget} onOpenDay={openDay} />}
      </QueryState>
      <BreakdownDrawer target={target} onClose={() => setTarget(null)} />
    </>
  );
}
