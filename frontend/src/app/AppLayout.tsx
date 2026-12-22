import { Flex, Layout, Menu, Modal, Typography } from "antd";
import { useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";

import { AddOperation } from "@/features/add-operation";
import { ImpactView } from "@/features/impact";
import { PeriodPicker } from "@/features/period";
import type { Schemas } from "@/shared/api/client";

import styles from "./AppLayout.module.css";

const SECTIONS = [
  { path: "/", title: "Сводка" },
  { path: "/operations", title: "Операции" },
  { path: "/stock", title: "Остатки" },
];

export function AppLayout() {
  const { pathname, search } = useLocation();
  const [impact, setImpact] = useState<Schemas["Impact"] | null>(null);
  return (
    <Layout className={styles.layout}>
      <header className={styles.header}>
        <Flex wrap align="center" justify="space-between" gap="small" className={styles.wrap}>
          <Flex align="center" gap="middle" className={styles.nav}>
            <Typography.Text strong className={styles.brand}>EXPIM</Typography.Text>
            <Menu
              mode="horizontal"
              disabledOverflow
              selectedKeys={[pathname]}
              items={SECTIONS.map(({ path, title }) => ({
                key: path,
                label: <Link to={{ pathname: path, search }}>{title}</Link>,
              }))}
            />
          </Flex>
          <div className={styles.period}>
            <PeriodPicker />
          </div>
          <AddOperation onSaved={setImpact} />
        </Flex>
      </header>
      <main className={styles.wrap}>
        <Outlet />
      </main>
      <Modal open={impact !== null} title="Операция сохранена" footer={null} onCancel={() => setImpact(null)}>
        {impact && <ImpactView impact={impact} />}
      </Modal>
    </Layout>
  );
}
