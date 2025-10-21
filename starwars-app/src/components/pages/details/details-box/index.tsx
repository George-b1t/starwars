'use client';

import { Separator } from "@/components/common/separator";
import styles from "./styles.module.scss";
import { Button } from "@/components/common/button";
import { useRouter } from "next/navigation";

interface DetailsBoxProps {
  title: string;
  children: React.ReactNode;
}

export function DetailsBox({ title, children }: DetailsBoxProps) {
  const router = useRouter();

  function handleBackToSearch() {
    router.push("/");
  }

  return (
    <div className={styles.container}>
      <h2 className={styles.boxTitle}>{title}</h2>

      <div className={styles.content}>
        {children}
      </div>

      <Button onClick={handleBackToSearch}>
        BACK TO SEARCH
      </Button>
    </div>
  )
}

interface DetailsBoxSectionProps {
  title: string;
  children: React.ReactNode;
}

export function DetailsBoxSection({ title, children }: DetailsBoxSectionProps) {
  return (
    <div className={styles.section}>
      <h3 className={styles.title}>{title}</h3>
      <Separator />
      <div className={styles.info}>{children}</div>
    </div>
  )
}
