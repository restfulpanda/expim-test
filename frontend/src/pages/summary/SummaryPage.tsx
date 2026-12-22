import { useQuery, useQueryClient } from "@tanstack/react-query";
import { App } from "antd";
import { useState } from "react";

import { usePeriod } from "@/features/period";
import { BreakdownDrawer, type BreakdownTarget } from "@/features/sales";
import type { Schemas } from "@/shared/api/client";
import { MARKETPLACE_LABELS } from "@/shared/api/labels";
import { queries } from "@/shared/api/queries";
import { formatDate } from "@/shared/lib/format";
import { PageBody, PageHead, Section } from "@/shared/ui/Page";
import { QueryState } from "@/shared/ui/QueryState";

import { DailyProfit } from "./DailyProfit";
import { Marketplaces } from "./Marketplaces";
import { MetricAmount, type OpenBreakdown, type Slice } from "./MetricAmount";
import { MoneySplit, SplitLegend } from "./MoneySplit";
import { ProductMarketplaceTable } from "./ProductMarketplaceTable";
import { Products } from "./Products";
import { StockMoney } from "./StockMoney";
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
  const { profit } = summary.totals;
  return (
    <>
      <PageHead
        title={
          <>
            {profit < 0 ? "Убыток" : "Прибыль"}{" "}
            <span className={profit < 0 ? styles.headlineLoss : styles.headline}>
              <MetricAmount metric="profit" slice={total} onOpen={onOpen} />
            </span>
          </>
        }
        lead={
          <>
            {formatDate(period.from)} – {formatDate(period.to)}, маржа{" "}
            <MetricAmount metric="margin" slice={total} onOpen={onOpen} />.{" "}
            {matrix.length > 0 &&
              (profit < 0
                ? "Затраты больше выручки: красная отметка на ленте показывает, где выручка закончилась."
                : "Лента показывает, на что ушла выручка. Любая сумма раскрывается до партий закупки.")}
          </>
        }
      >
        {matrix.length > 0 && (
          <div className={styles.head}>
            <MoneySplit slice={total} size="large" onOpen={onOpen} />
            <SplitLegend slice={total} onOpen={onOpen} />
          </div>
        )}
      </PageHead>
      <PageBody>
        {matrix.length === 0 ? (
          <Section title="Продаж за этот период нет">
            <p>Выберите другие даты или «Всё время» в шапке.</p>
          </Section>
        ) : (
          <>
            <Section title="Что остаётся с каждой площадки" note="Длина ленты — выручка площадки, при убытке — её затраты. Масштаб общий.">
              <Marketplaces slices={marketplaces} onOpen={onOpen} />
            </Section>
            <Section title="Какие товары приносят прибыль">
              <Products slices={products} onOpen={onOpen} />
            </Section>
            <Section title="Где самые высокие расходы">
              <TopExpenses total={total} places={matrix} onOpen={onOpen} />
            </Section>
          </>
        )}
        <Section title="Сколько денег в остатках">
          <StockMoney summary={summary} />
        </Section>
        {matrix.length > 0 && (
          <>
            <Section title="Прибыль по дням с продажами">
              <DailyProfit days={summary.by_day} onOpenDay={onOpenDay} />
            </Section>
            <Section title="Все показатели: товар и площадка">
              <ProductMarketplaceTable rows={matrix} total={total} onOpen={onOpen} />
            </Section>
          </>
        )}
      </PageBody>
    </>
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
      <QueryState query={summary}>
        {(data) => <Report summary={data} onOpen={setTarget} onOpenDay={openDay} />}
      </QueryState>
      <BreakdownDrawer target={target} onClose={() => setTarget(null)} />
    </>
  );
}
