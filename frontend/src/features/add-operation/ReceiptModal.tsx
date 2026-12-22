import { Form, Input } from "antd";
import type { Dayjs } from "dayjs";

import type { Schemas } from "@/shared/api/client";
import { mutations } from "@/shared/api/queries";
import { parseRubles } from "@/shared/lib/money";

import { moneyRule } from "./fields";
import { type CommonValues, OperationModal } from "./OperationModal";

type Values = CommonValues & { received_on: Dayjs; unit_cost: string };
type Props = { onSaved: (impact: Schemas["Impact"]) => void; onClose: () => void };

const save = ({ product_id, received_on, qty, unit_cost }: Values) =>
  mutations.createReceipt({
    product_id,
    received_on: received_on.format("YYYY-MM-DD"),
    qty: Number(qty),
    unit_cost: parseRubles(unit_cost, 1),
  });

export function ReceiptModal(props: Props) {
  return (
    <OperationModal<Values> {...props} title="Новое поступление" dateName="received_on" save={save}>
      <Form.Item name="unit_cost" label="Цена закупки за штуку, ₽" rules={[moneyRule(1)]}>
        <Input inputMode="decimal" />
      </Form.Item>
    </OperationModal>
  );
}
