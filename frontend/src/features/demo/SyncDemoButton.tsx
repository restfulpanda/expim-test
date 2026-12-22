import { useMutation, useQueryClient } from "@tanstack/react-query";
import { App, Button } from "antd";

import type { Schemas } from "@/shared/api/client";
import { mutations } from "@/shared/api/queries";

export function SyncDemoButton({ onSynced }: { onSynced: (result: Schemas["SyncResult"]) => void }) {
  const { modal } = App.useApp();
  const queryClient = useQueryClient();
  const sync = useMutation({
    mutationFn: mutations.syncDemo,
    onSuccess: (result) => {
      void queryClient.invalidateQueries();
      onSynced(result);
    },
    onError: (error) => modal.error({ title: "Отчёты не загружены", content: error.message }),
  });
  return (
    <Button loading={sync.isPending} onClick={() => sync.mutate()}>
      Загрузить отчёты Ozon и WB (демо)
    </Button>
  );
}
