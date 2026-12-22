import { Flex, Layout, Menu } from "antd";
import { Link, Outlet, useLocation } from "react-router-dom";

import { PeriodPicker } from "@/features/period";

const SECTIONS = [
  { path: "/", title: "Сводка" },
  { path: "/operations", title: "Операции" },
  { path: "/stock", title: "Остатки" },
];

export function AppLayout() {
  const { pathname, search } = useLocation();
  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Flex component="header" wrap align="center" justify="space-between" gap="small" style={{ padding: 16 }}>
        <Menu
          mode="horizontal"
          disabledOverflow
          selectedKeys={[pathname]}
          items={SECTIONS.map(({ path, title }) => ({
            key: path,
            label: <Link to={{ pathname: path, search }}>{title}</Link>,
          }))}
        />
        <PeriodPicker />
      </Flex>
      <Layout.Content style={{ padding: 16 }}>
        <Outlet />
      </Layout.Content>
    </Layout>
  );
}
