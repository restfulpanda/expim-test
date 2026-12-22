import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert, DatePicker, Form, Input, Modal, Select } from "antd";
import type { Dayjs } from "dayjs";
import type { ReactNode } from "react";

import { ApiError, type Schemas } from "@/shared/api/client";
import { queries } from "@/shared/api/queries";

import { isFuture, qtyRule, required, showFieldErrors } from "./fields";

export type CommonValues = { product_id: number; qty: string };

type Props<V> = {
  title: string;
  dateName: "received_on" | "sold_on";
  save: (values: V) => Promise<{ impact: Schemas["Impact"] }>;
  onSaved: (impact: Schemas["Impact"]) => void;
  onClose: () => void;
  children: ReactNode;
};

/** Общее для поступления и продажи: товар, дата, количество, отправка и ошибки сервера. */
export function OperationModal<V extends CommonValues>({ title, dateName, save, onSaved, onClose, children }: Props<V>) {
  const [form] = Form.useForm<V>();
  const queryClient = useQueryClient();
  const products = useQuery(queries.products());
  const mutation = useMutation({
    mutationFn: save,
    onSuccess: ({ impact }) => {
      void queryClient.invalidateQueries();
      onSaved(impact);
    },
    onError: (error) => {
      if (error instanceof ApiError) showFieldErrors(form, error.fields);
    },
  });
  const error = mutation.error ?? products.error;

  function submit(values: V) {
    // isMutating читается сразу, поэтому второй Enter до перерисовки не создаст дубль.
    if (!queryClient.isMutating()) mutation.mutate(values);
  }

  return (
    <Modal
      open
      title={title}
      okText="Сохранить"
      confirmLoading={mutation.isPending}
      cancelButtonProps={{ disabled: mutation.isPending }}
      closable={!mutation.isPending}
      mask={{ closable: false }}
      keyboard={!mutation.isPending}
      onOk={form.submit}
      onCancel={onClose}
    >
      <Form form={form} layout="vertical" requiredMark={false} scrollToFirstError onFinish={submit}>
        <Form.Item name="product_id" label="Товар" rules={[required("Выберите товар")]}>
          <Select
            loading={products.isPending}
            placeholder="Выберите товар"
            options={products.data?.map(({ id, name }) => ({ value: id, label: name }))}
          />
        </Form.Item>
        <Form.Item name={dateName} label="Дата" rules={[required("Выберите дату")]}>
          <DatePicker format="DD.MM.YYYY" disabledDate={(day: Dayjs) => isFuture(day)} style={{ width: "100%" }} />
        </Form.Item>
        <Form.Item name="qty" label="Количество, шт." rules={[qtyRule]}>
          <Input inputMode="numeric" />
        </Form.Item>
        {children}
        {/* Рядом с кнопками: на телефоне верх формы прокручен за экран. */}
        {error && <Alert type="error" showIcon title={error.message} />}
      </Form>
    </Modal>
  );
}
