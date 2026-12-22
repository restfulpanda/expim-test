import { useMutation, useQueryClient } from "@tanstack/react-query";
import { App, Button } from "antd";

import { mutations } from "@/shared/api/queries";

export function ResetDemoButton({ onReset }: { onReset: () => void }) {
  const { modal, message } = App.useApp();
  const queryClient = useQueryClient();
  const reset = useMutation({
    mutationFn: mutations.resetDemo,
    onSuccess: () => {
      void queryClient.invalidateQueries();
      onReset();
      message.success("Демоданные восстановлены");
    },
    onError: (error) => message.error(error.message),
  });

  const confirm = () =>
    modal.confirm({
      title: "Сбросить демоданные?",
      content: "Все добавленные и загруженные операции удалятся, останутся данные из задания. Отменить сброс нельзя.",
      okText: "Удалить и сбросить",
      okButtonProps: { danger: true },
      onOk: () => reset.mutateAsync(),
    });

  return (
    <Button danger loading={reset.isPending} onClick={confirm}>
      Сбросить демоданные
    </Button>
  );
}
