import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

import { mockApi } from "./mock/mockApi.ts";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "EXPIM_");
  return {
    plugins: [react(), env.EXPIM_MOCK === "1" && mockApi()],
    resolve: { tsconfigPaths: true },
    server: { proxy: { "/api": "http://127.0.0.1:8321" } },
  };
});
