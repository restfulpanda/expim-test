import { Alert, Card, Flex, Typography } from "antd";
import { Link, useLocation } from "react-router-dom";

import type { Schemas } from "@/shared/api/client";
import { formatDate } from "@/shared/lib/format";
import { formatMoney } from "@/shared/lib/money";

export function StockAndCheck({ summary }: { summary: Schemas["Summary"] }) {
  const { search } = useLocation();
  const { stock, reconciliation: check } = summary;
  const day = formatDate(summary.period.to);
  const formula = `${formatMoney(check.purchases)} закупок = ${formatMoney(check.cogs)} себестоимости + ${formatMoney(check.stock)} остатков`;
  return (
    <Card variant="borderless" size="small">
      <Flex wrap justify="space-between" align="center" gap="middle">
        <Typography.Text>
          Деньги в остатках на {day}:{" "}
          <Link to={{ pathname: "/stock", search }}>
            <strong>{formatMoney(stock.value)}</strong>, {stock.qty} шт.
          </Link>
        </Typography.Text>
        <Alert
          showIcon
          type={check.ok ? "success" : "error"}
          title={
            check.ok
              ? `Сверка с начала учёта по ${day} сошлась: ${formula}`
              : `Сверка с начала учёта по ${day} не сошлась на ${formatMoney(check.difference)}: ${formula}`
          }
        />
      </Flex>
    </Card>
  );
}
