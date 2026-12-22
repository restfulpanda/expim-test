import { Button, Dropdown } from "antd";
import { useState } from "react";

import type { Schemas } from "@/shared/api/client";

import { ReceiptModal } from "./ReceiptModal";
import { SaleModal } from "./SaleModal";

const MODALS = { sale: SaleModal, receipt: ReceiptModal };

export function AddOperation({ onSaved }: { onSaved: (impact: Schemas["Impact"]) => void }) {
  const [kind, setKind] = useState<keyof typeof MODALS | null>(null);
  const OpenModal = kind && MODALS[kind];
  const close = () => setKind(null);
  return (
    <>
      <Dropdown
        trigger={["click"]}
        menu={{
          items: [
            { key: "sale", label: "Продажу" },
            { key: "receipt", label: "Поступление" },
          ],
          onClick: ({ key }) => setKind(key as keyof typeof MODALS),
        }}
      >
        <Button type="primary">Добавить</Button>
      </Dropdown>
      {OpenModal && (
        <OpenModal
          onClose={close}
          onSaved={(impact) => {
            close();
            onSaved(impact);
          }}
        />
      )}
    </>
  );
}
