import type { ReactNode } from "react";

import styles from "./Page.module.css";

type HeadProps = { title: ReactNode; lead?: ReactNode; children?: ReactNode };

/** Тёмная полоса с заголовком раздела: продолжает шапку сайта на всю ширину. */
export function PageHead({ title, lead, children }: HeadProps) {
  return (
    <div className={styles.head}>
      <div className={styles.wrap}>
        <h1>{title}</h1>
        {lead && <p className={styles.lead}>{lead}</p>}
        {children}
      </div>
    </div>
  );
}

export function PageBody({ children }: { children: ReactNode }) {
  return <div className={`${styles.wrap} ${styles.body}`}>{children}</div>;
}

type SectionProps = { title: string; note?: ReactNode; children: ReactNode };

export function Section({ title, note, children }: SectionProps) {
  return (
    <section className={styles.section}>
      <div className={styles.sectionHead}>
        <h2>{title}</h2>
        {note && <p>{note}</p>}
      </div>
      {children}
    </section>
  );
}
