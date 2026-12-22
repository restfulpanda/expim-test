import { useQuery } from "@tanstack/react-query";
import { Card, Flex, Modal, Select, Tabs, Typography } from "antd";
import { useState } from "react";

import { ResetDemoButton, SyncDemoButton, SyncResult } from "@/features/demo";
import { ImpactView } from "@/features/impact";
import { usePeriod } from "@/features/period";
import { ReceiptsTable } from "@/features/receipts";
import { SalesTable } from "@/features/sales";
import type { Schemas } from "@/shared/api/client";
import { MARKETPLACE_LABELS } from "@/shared/api/labels";
import { queries } from "@/shared/api/queries";
import { QueryState } from "@/shared/ui/QueryState";

const MARKETPLACES = Object.entries(MARKETPLACE_LABELS).map(([value, label]) => ({
  value: value as Schemas["Marketplace"],
  label,
}));

export function OperationsPage() {
  const { period } = usePeriod();
  const [tab, setTab] = useState("sales");
  const [productId, setProductId] = useState<number>();
  const [marketplace, setMarketplace] = useState<Schemas["Marketplace"]>();
  const [syncResult, setSyncResult] = useState<Schemas["SyncResult"] | null>(null);

  const products = useQuery(queries.products());
  const sales = useQuery(queries.sales({ ...period, product_id: productId, marketplace }));
  const receipts = useQuery(queries.receipts({ ...period, product_id: productId }));

  return (
    <>
      <Flex wrap justify="space-between" align="center" gap="small" style={{ marginBottom: 16 }}>
        <Typography.Title level={2} style={{ margin: 0 }}>
          Операции
        </Typography.Title>
        <Flex wrap gap="small">
          <SyncDemoButton onSynced={setSyncResult} />
          <ResetDemoButton onReset={() => setSyncResult(null)} />
        </Flex>
      </Flex>
      <Card variant="borderless">
        <Flex wrap gap="small">
          <Select
            allowClear
            aria-label="Товар"
            placeholder="Все товары"
            style={{ minWidth: 180 }}
            value={productId}
            onChange={setProductId}
            options={products.data?.map(({ id, name }) => ({ value: id, label: name }))}
          />
          {tab === "sales" && (
            <Select
              allowClear
              aria-label="Площадка"
              placeholder="Все площадки"
              style={{ minWidth: 180 }}
              value={marketplace}
              onChange={setMarketplace}
              options={MARKETPLACES}
            />
          )}
        </Flex>
        <Tabs
          activeKey={tab}
          onChange={setTab}
          items={[
            {
              key: "sales",
              label: "Продажи",
              children: (
                <QueryState query={sales} isEmpty={(items) => !items.length} emptyText="Продаж с такими отборами нет">
                  {(items) => (
                    <SalesTable sales={items} columns={["unit_price", "revenue", "cogs", "expenses", "profit", "margin"]} />
                  )}
                </QueryState>
              ),
            },
            {
              key: "receipts",
              label: "Поступления",
              children: (
                <QueryState
                  query={receipts}
                  isEmpty={(items) => !items.length}
                  emptyText="Поступлений с такими отборами нет"
                >
                  {(items) => <ReceiptsTable receipts={items} />}
                </QueryState>
              ),
            },
          ]}
        />
      </Card>
      <Modal
        open={syncResult !== null}
        title="Отчёты Ozon и WB загружены"
        footer={null}
        width={820}
        onCancel={() => setSyncResult(null)}
      >
        {syncResult && (
          <Flex vertical gap="large">
            <SyncResult runs={syncResult.runs} changes={syncResult.changes} />
            <ImpactView impact={syncResult.impact} />
          </Flex>
        )}
      </Modal>
    </>
  );
}
