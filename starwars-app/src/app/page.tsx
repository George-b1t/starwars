'use client';

import { SearchBox } from "@/components/pages/home/search-box";
import styles from "./styles.module.scss";
import { ResultsBox } from "@/components/pages/home/results-box";
import { useResults } from "@/hooks/useResults";
import { useState } from "react";

export default function HomePage() {
  const [searchOption, setSearchOption] = useState('people');
  const [searchInput, setSearchInput] = useState('');

  const { data, isLoading } = useResults({ searchInput, searchOption });

  function handleSearch(option: string, input: string) {
    setSearchOption(option);
    setSearchInput(input);
  }

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.searchBox}>
          <SearchBox onSearch={handleSearch} isLoading={isLoading} />
        </div>

        <div className={styles.results}>
          <ResultsBox data={data} isLoading={isLoading} />
        </div>
      </div>
    </div>
  );
}
