import { useSearchParams } from "react-router-dom";

export type Period = { from?: string; to?: string };

/** Период хранится в адресе страницы, поэтому общий для всех разделов и переживает обновление. */
export function usePeriod() {
  const [params, setParams] = useSearchParams();
  const period: Period = {
    from: params.get("from") ?? undefined,
    to: params.get("to") ?? undefined,
  };

  function setPeriod(next: Period) {
    setParams((current) => {
      const result = new URLSearchParams(current);
      for (const key of ["from", "to"] as const) {
        const value = next[key];
        if (value) result.set(key, value);
        else result.delete(key);
      }
      return result;
    });
  }

  return { period, setPeriod };
}
