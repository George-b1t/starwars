'use client';

import { Button } from '@/components/common/button';
import styles from './styles.module.scss';
import { Result } from '@/hooks/useResults';
import { useRouter } from 'next/navigation';

interface ResultsItemProps {
  result: Result;
}

export function ResultsItem({ result }: ResultsItemProps) {
  const router = useRouter();

  function handleSeeDetails() {
    const idFromUrl = result.url.split('/').filter(Boolean).pop();
    const isPerson = result.url.includes('people');

    const detailsPath = isPerson
      ? `/details/people/${idFromUrl}`
      : `/details/movies/${idFromUrl}`;

    router.push(detailsPath);
  }

  return (
    <div className={styles.container}>
      <p>{result.name ?? result.title}</p>

      <Button onClick={handleSeeDetails}>SEE DETAILS</Button>
    </div>
  )
}
