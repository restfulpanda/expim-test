import type { components } from "./schema";

export type Schemas = components["schemas"];

export class ApiError extends Error {
  constructor(
    message: string,
    readonly code: Schemas["Error"]["error"]["code"] | "network_error",
    readonly fields: Record<string, string> = {},
  ) {
    super(message);
  }
}

export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, init);
  } catch {
    throw new ApiError("Сервер не отвечает", "network_error");
  }
  if (response.status === 204) return undefined as T;
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const error = (body as Partial<Schemas["Error"]> | null)?.error;
    throw new ApiError(
      error?.message ?? "Не удалось выполнить запрос",
      error?.code ?? "internal_error",
      error?.fields,
    );
  }
  return body as T;
}
