import { Button } from "antd";

import styles from "./AmountButton.module.css";

type Props = { children: string; label: string; onClick: () => void };

/** Сумма, по которой открывается расшифровка. `label` называет показатель для экранного диктора. */
export function AmountButton({ children, label, onClick }: Props) {
  return (
    <Button type="link" className={styles.amount} aria-label={`${label}: ${children}. Показать расчёт`} onClick={onClick}>
      {children}
    </Button>
  );
}
