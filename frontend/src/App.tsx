import { useQuery } from "@tanstack/react-query";
import { Alert, Spin } from "antd";

import type { paths } from "./api/schema";

type Health = paths["/api/health"]["get"]["responses"]["200"]["content"]["application/json"];

async function getHealth(): Promise<Health> {
  const response = await fetch("/api/health");
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

export function App() {
  const health = useQuery({ queryKey: ["health"], queryFn: getHealth });

  if (health.isPending) return <Spin />;
  if (health.isError) return <Alert type="error" title="Сервер не отвечает" />;
  return <Alert type="success" title="Каркас работает: сервер и база отвечают" />;
}
