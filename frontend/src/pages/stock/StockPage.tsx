import { useQuery } from "@tanstack/react-query";
import { Card, Flex, Table, Typography } from "antd";

import { usePeriod } from "@/features/period";
import type { Schemas } from "@/shared/api/client";
import { queries } from "@/shared/api/queries";
import { formatDate } from "@/shared/lib/format";
import { formatMoney } from "@/shared/lib/money";
import { QueryState } from "@/shared/ui/QueryState";

function ProductLots({ product }: { product: Schemas["Stock"]["products"][number] }) {
  return (
    <Card
      variant="borderless"
      title={product.product_name}
      extra={
        <>
          <strong>{formatMoney(product.value)}</strong>, {product.qty} шт.
        </>
      }
    >
      <Table
        size="small"
        rowKey="receipt_id"
        pagination={false}
        scroll={{ x: "max-content" }}
        dataSource={product.lots}
        locale={{ emptyText: "На эту дату остатка нет" }}
        columns={[
          { title: "Поступление", dataIndex: "received_on", render: formatDate },
          { title: "Пришло, шт.", dataIndex: "qty_received", align: "right" },
          { title: "Осталось, шт.", dataIndex: "qty_left", align: "right" },
          { title: "Цена закупки", dataIndex: "unit_cost", align: "right", render: formatMoney },
          { title: "Сумма", dataIndex: "value", align: "right", render: formatMoney },
        ]}
      />
    </Card>
  );
}

export function StockPage() {
  const { period } = usePeriod();
  const stock = useQuery(queries.stock(period.to));
  return (
    <>
      <Typography.Title level={2}>Остатки</Typography.Title>
      <QueryState query={stock} isEmpty={({ products }) => !products.length} emptyText="На эту дату товаров на складе нет">
        {({ as_of, value, qty, products }) => (
          <Flex vertical gap="middle">
            <Typography.Text>
              На конец дня {formatDate(as_of)}: <strong>{formatMoney(value)}</strong>, {qty} шт. Партии стоят в порядке
              списания.
            </Typography.Text>
            {products.map((product) => (
              <ProductLots key={product.product_id} product={product} />
            ))}
          </Flex>
        )}
      </QueryState>
    </>
  );
}
