import { Table } from "antd";

import type { Schemas } from "@/shared/api/client";
import { formatDate } from "@/shared/lib/format";
import { formatMoney } from "@/shared/lib/money";

export function ReceiptsTable({ receipts }: { receipts: Schemas["Receipt"][] }) {
  return (
    <Table
      size="small"
      rowKey="id"
      dataSource={receipts}
      scroll={{ x: "max-content" }}
      pagination={{ pageSize: 50, hideOnSinglePage: true, showSizeChanger: false }}
      columns={[
        { title: "Дата", dataIndex: "received_on", render: formatDate },
        { title: "Товар", dataIndex: "product_name" },
        { title: "Шт.", dataIndex: "qty", align: "right" },
        { title: "Цена закупки", dataIndex: "unit_cost", align: "right", render: formatMoney },
        { title: "Сумма", dataIndex: "cost", align: "right", render: formatMoney },
        { title: "Осталось сейчас, шт.", dataIndex: "qty_left", align: "right" },
      ]}
    />
  );
}
