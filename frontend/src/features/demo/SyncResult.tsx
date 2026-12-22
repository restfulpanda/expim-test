import { Flex, Table, Tag, Typography } from "antd";

import type { Schemas } from "@/shared/api/client";
import { MARKETPLACE_LABELS, METRIC_LABELS } from "@/shared/api/labels";
import { formatDate } from "@/shared/lib/format";
import { formatMoney } from "@/shared/lib/money";

type Result = Schemas["SyncResult"];
type Field = Result["changes"][number]["fields"][number];

const FIELD_LABELS: Record<Field["name"], string> = {
  sold_on: "Дата",
  qty: "Количество",
  unit_price: "Цена",
  commission: METRIC_LABELS.commission,
  logistics: METRIC_LABELS.logistics,
  ads: METRIC_LABELS.ads,
};

function formatField(name: Field["name"], value: string | number) {
  if (typeof value === "string") return formatDate(value);
  return name === "qty" ? String(value) : formatMoney(value);
}

/** Что пришло из отчётов: счётчики, полнота и изменённые операции. */
export function SyncResult({ runs, changes }: Pick<Result, "runs" | "changes">) {
  return (
    <Flex vertical gap="middle">
      <Table
        size="small"
        rowKey="marketplace"
        pagination={false}
        scroll={{ x: "max-content" }}
        dataSource={runs}
        columns={[
          { title: "Площадка", dataIndex: "marketplace", render: (id: Schemas["Marketplace"]) => MARKETPLACE_LABELS[id] },
          { title: "Получено", dataIndex: "received", align: "right" },
          { title: "Создано", dataIndex: "created", align: "right" },
          { title: "Исправлено", dataIndex: "updated", align: "right" },
          { title: "Дубли", dataIndex: "unchanged", align: "right" },
          { title: "Выручка в отчёте", dataIndex: "control_total", align: "right", render: formatMoney },
          { title: "Выручка в базе", dataIndex: "loaded_total", align: "right", render: formatMoney },
          {
            title: "Полнота",
            dataIndex: "complete",
            render: (complete: boolean) =>
              complete ? <Tag color="success">совпадает</Tag> : <Tag color="error">расходится</Tag>,
          },
        ]}
      />
      {changes.length === 0 ? (
        <Typography.Text type="secondary">Новых и исправленных операций нет: всё уже загружено.</Typography.Text>
      ) : (
        changes.map(({ action, sale_id, external_id, marketplace, product_name, fields }) => (
          <Typography.Text key={sale_id}>
            <Tag color={action === "created" ? "success" : "gold"}>{action === "created" ? "создана" : "исправлена"}</Tag>{" "}
            {MARKETPLACE_LABELS[marketplace]}, {product_name}, {external_id}
            {fields.map(({ name, before, after }) => (
              <span key={name}>
                {". "}
                {FIELD_LABELS[name]}: {formatField(name, before)} → <strong>{formatField(name, after)}</strong>
              </span>
            ))}
          </Typography.Text>
        ))
      )}
    </Flex>
  );
}
