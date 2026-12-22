import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ConfigProvider } from "antd";
import ruRU from "antd/locale/ru_RU";
import "dayjs/locale/ru";
import { createBrowserRouter, Navigate, RouterProvider } from "react-router-dom";

import { OperationsPage } from "@/pages/operations/OperationsPage";
import { StockPage } from "@/pages/stock/StockPage";
import { SummaryPage } from "@/pages/summary/SummaryPage";

import { AppLayout } from "./AppLayout";
import { theme } from "./theme";

const queryClient = new QueryClient();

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
        <RouterProvider router={router} />
      </ConfigProvider>
    </QueryClientProvider>
  );
}
