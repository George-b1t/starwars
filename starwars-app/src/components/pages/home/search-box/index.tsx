'use client';

import { Button } from "@/components/common/button";
import styles from "./styles.module.scss";
import { useForm } from "react-hook-form";

type FormElements = {
  searchOption: string;
  searchInput: string;
};

export interface SearchBoxProps {
  onSearch: (option: string, input: string) => void;
  isLoading: boolean;
}

export function SearchBox({ onSearch, isLoading }: SearchBoxProps) {
  const {
    register,
    handleSubmit,
    formState: { isValid },
  } = useForm<FormElements>({
    mode: "onChange",
    defaultValues: { searchOption: "people", searchInput: "" },
  });

  const onSubmit = (data: FormElements) => {
    onSearch(data.searchOption, data.searchInput);
  };

  return (
    <form className={styles.container} onSubmit={handleSubmit(onSubmit)}>
      <p className={styles.title}>What are you searching for?</p>

      <div className={styles.options}>
        <div className={styles.option}>
          <input
            type="radio"
            id="people"
            value="people"
            {...register("searchOption", { required: true })}
          />
          <label htmlFor="people">People</label>
        </div>

        <div className={styles.option}>
          <input
            type="radio"
            id="films"
            value="films"
            {...register("searchOption", { required: true })}
          />
          <label htmlFor="films">Movies</label>
        </div>
      </div>

      <input
        type="text"
        className={styles.searchInput}
        placeholder="e.g. Chewbacca, Yoda, Boba Fett"
        {...register("searchInput", { required: true })}
      />

      <Button
        disabled={!isValid}
      >
        {isLoading ? 'SEARCHING...' : 'SEARCH'}
      </Button>
    </form>
  );
}
