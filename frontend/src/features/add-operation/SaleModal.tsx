import { Form, Input, Radio } from "antd";
import type { Dayjs } from "dayjs";

import type { Schemas } from "@/shared/api/client";
import { MARKETPLACE_LABELS } from "@/shared/api/labels";
import { mutations } from "@/shared/api/queries";
import { parseRubles } from "@/shared/lib/money";

import { moneyRule, required } from "./fields";
import { type CommonValues, OperationModal } from "./OperationModal";

const MONEY_FIELDS = [
  { name: "unit_price", label: "Цена продажи за штуку, ₽" },
  { name: "commission", label: "Комиссия за всю продажу, ₽" },
  { name: "logistics", label: "Логистика за всю продажу, ₽" },
  { name: "ads", label: "Реклама за всю продажу, ₽" },
] as const;

type MoneyField = (typeof MONEY_FIELDS)[number]["name"];
type Values = CommonValues & { marketplace: Schemas["Marketplace"]; sold_on: Dayjs } & Record<MoneyField, string>;
type Props = { onSaved: (impact: Schemas["Impact"]) => void; onClose: () => void };

const save = (values: Values) =>
  mutations.createSale({
    product_id: values.product_id,
    marketplace: values.marketplace,
    sold_on: values.sold_on.format("YYYY-MM-DD"),
    qty: Number(values.qty),
    unit_price: parseRubles(values.unit_price),
    commission: parseRubles(values.commission),
    logistics: parseRubles(values.logistics),
    ads: parseRubles(values.ads),
  });

export function SaleModal(props: Props) {
  return (
    <OperationModal<Values> {...props} title="Новая продажа" dateName="sold_on" save={save}>
      <Form.Item name="marketplace" label="Площадка" rules={[required("Выберите площадку")]}>
        <Radio.Group options={Object.entries(MARKETPLACE_LABELS).map(([value, label]) => ({ value, label }))} />
      </Form.Item>
      {MONEY_FIELDS.map(({ name, label }) => (
        <Form.Item
          key={name}
          name={name}
          label={label}
          rules={[moneyRule()]}
          extra={name === "ads" ? "Если расхода не было, введите 0" : undefined}
        >
          <Input inputMode="decimal" />
        </Form.Item>
      ))}
    </OperationModal>
  );
}
