import { Modal } from "antd";
import { useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";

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
  const { search } = useLocation();
  const [impact, setImpact] = useState<Schemas["Impact"] | null>(null);
  return (
    <>
      <header className={styles.header}>
        <div className={styles.bar}>
          <Link to={{ pathname: "/", search }} className={styles.brand}>
            <span className={styles.mark} aria-hidden>
              <i />
              <i />
              <i />
            </span>
            EXPIM
          </Link>
          <nav className={styles.nav} aria-label="Разделы">
            {SECTIONS.map(({ path, title }) => (
              <NavLink key={path} to={{ pathname: path, search }} end>
                {title}
              </NavLink>
            ))}
          </nav>
          <div className={styles.period}>
            <PeriodPicker />
          </div>
          <AddOperation onSaved={setImpact} />
        </div>
      </header>
      <main>
        <Outlet />
      </main>
      <Modal open={impact !== null} title="Операция сохранена" footer={null} onCancel={() => setImpact(null)}>
        {impact && <ImpactView impact={impact} />}
      </Modal>
    </>
  );
}
