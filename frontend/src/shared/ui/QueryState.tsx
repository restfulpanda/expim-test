import type { UseQueryResult } from "@tanstack/react-query";
import { Button, Empty, Result, Skeleton } from "antd";
import type { ReactNode } from "react";

type Props<T> = {
  query: UseQueryResult<T>;
  isEmpty?: (data: T) => boolean;
  emptyText?: string;
  children: (data: T) => ReactNode;
};

/** Загрузка, ошибка с повтором и пустое состояние — одинаково на всех экранах. */
export function QueryState<T>({ query, isEmpty, emptyText, children }: Props<T>) {
  if (query.isPending) return <Skeleton active />;
  if (query.isError) {
    return (
      <Result
        status="error"
        title={query.error.message}
        extra={<Button onClick={() => query.refetch()}>Повторить</Button>}
      />
    );
  }
  if (isEmpty?.(query.data)) return <Empty description={emptyText} />;
  return children(query.data);
}
