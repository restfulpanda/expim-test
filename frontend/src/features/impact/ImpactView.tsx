import { Flex, Table, Typography } from "antd";

import type { Schemas } from "@/shared/api/client";
import { MARKETPLACE_LABELS, METRIC_LABELS } from "@/shared/api/labels";
import { formatDate, formatMargin } from "@/shared/lib/format";
import { formatMoney } from "@/shared/lib/money";

type Impact = Schemas["Impact"];

function compare({ before, after, stock_before, stock_after }: Impact) {
  const money = (["profit", "revenue", "cogs", "expenses"] as const).map((name) => ({
    title: METRIC_LABELS[name],
    before: formatMoney(before[name]),
    after: formatMoney(after[name]),
  }));
  return [
    ...money,
    { title: METRIC_LABELS.margin, before: formatMargin(before.margin), after: formatMargin(after.margin) },
    { title: "Деньги в остатках", before: formatMoney(stock_before), after: formatMoney(stock_after) },
  ];
}

/** «Было → стало» после любого изменения данных. */
export function ImpactView({ impact }: { impact: Impact }) {
  return (
    <Flex vertical gap="large">
      <Table
        size="small"
        rowKey="title"
        pagination={false}
        scroll={{ x: "max-content" }}
        dataSource={compare(impact)}
        columns={[
          { title: "За всё время", dataIndex: "title" },
          { title: "Было", dataIndex: "before", align: "right" },
          {
            title: "Стало",
            dataIndex: "after",
            align: "right",
            render: (after: string, row) =>
              after === row.before ? (
                <Typography.Text type="secondary">без изменений</Typography.Text>
              ) : (
                <Typography.Text strong>{after}</Typography.Text>
              ),
          },
        ]}
      />
      {impact.recosted_sales.length === 0 ? (
        <Typography.Text type="secondary">Себестоимость прежних продаж не изменилась.</Typography.Text>
      ) : (
        <div>
          <Typography.Title level={5}>Пересчитанные продажи</Typography.Title>
          <Table
            size="small"
            rowKey="sale_id"
            pagination={false}
            scroll={{ x: "max-content" }}
            dataSource={impact.recosted_sales}
            columns={[
              { title: "Дата", dataIndex: "sold_on", render: formatDate },
              {
                title: "Продажа",
                key: "sale",
                render: (_, sale) => `${sale.product_name}, ${MARKETPLACE_LABELS[sale.marketplace]}`,
              },
              {
                title: "Себестоимость",
                key: "cogs",
                align: "right",
                render: (_, sale) => (
                  <>
                    {formatMoney(sale.cogs_before)} → <strong>{formatMoney(sale.cogs_after)}</strong>
                  </>
                ),
              },
            ]}
          />
        </div>
      )}
    </Flex>
  );
}
