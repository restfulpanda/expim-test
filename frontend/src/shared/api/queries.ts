import { queryOptions } from "@tanstack/react-query";

import { request, type Schemas } from "./client";

export const queries = {
  products: () =>
    queryOptions({
      queryKey: ["products"],
      queryFn: () => request<Schemas["Product"][]>("/products"),
    }),
};
