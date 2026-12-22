import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { App as AntApp, ConfigProvider } from "antd";
import ruRU from "antd/locale/ru_RU";
import "@fontsource-variable/onest";
import "dayjs/locale/ru";
import { createBrowserRouter, Navigate, RouterProvider } from "react-router-dom";

import { OperationsPage } from "@/pages/operations/OperationsPage";
import { StockPage } from "@/pages/stock/StockPage";
import { SummaryPage } from "@/pages/summary/SummaryPage";

import { AppLayout } from "./AppLayout";
import "./global.css";
import { cssVars, theme } from "./theme";

for (const [name, value] of Object.entries(cssVars)) document.documentElement.style.setProperty(name, value);

const queryClient = new QueryClient({
  // Сервер локальный: ошибку показываем сразу, повтор — кнопкой на экране.
  defaultOptions: { queries: { retry: false } },
});

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: "/", element: <SummaryPage /> },
      { path: "/operations", element: <OperationsPage /> },
      { path: "/stock", element: <StockPage /> },
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ConfigProvider locale={ruRU} theme={theme}>
        <AntApp>
          <RouterProvider router={router} />
        </AntApp>
      </ConfigProvider>
    </QueryClientProvider>
  );
}
