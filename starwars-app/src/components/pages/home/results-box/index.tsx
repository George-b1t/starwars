'use client';

import { Separator } from '@/components/common/separator';
import styles from './styles.module.scss';
import { ResultsItem } from '../results-item';
import { Result } from '@/hooks/useResults';

export interface ResultsBoxProps {
  data: Result[] | undefined;
  isLoading: boolean;
}

export function ResultsBox({ data, isLoading }: ResultsBoxProps) {
  function renderResults() {
    if (isLoading) {
      return (
        <div className={styles.infoBox}>
          <p className={styles.loading}>Searching...</p>
        </div>
      );
    }

    if (!data || data.length === 0) {
      return (
        <div className={styles.infoBox}>
          <p>There are zero matches.</p>
          <p>Use the form to search for People or Movies.</p>
        </div>
      );
    }

    return data.map((item: Result) => (
      <ResultsItem key={item.name ?? item.title} result={item} />
    ));
  }

  return (
    <div className={styles.container}>
      <p className={styles.title}>Results</p>
      <Separator />

      {renderResults()}
    </div>
  )
}
