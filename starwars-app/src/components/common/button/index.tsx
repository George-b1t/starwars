import styles from "./styles.module.scss";
import { ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
}

export function Button({ loading, ...props }: ButtonProps) {
  return (
    <button
      {...props}
      className={styles.container}
      disabled={loading || props.disabled}
    >
      {props.children}
    </button>
  )
}
