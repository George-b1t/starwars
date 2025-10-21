import { useQuery } from '@tanstack/react-query'
import axios from 'axios';

interface SearchParams {
  searchOption: string;
  searchInput: string;
}

export interface Result {
  name?: string;
  title?: string;
  url: string;
}

interface ApiResponse {
  results: Result[];
}

export function useResults(searchParams: SearchParams) {
  return useQuery<Result[]>({
    queryKey: ['searchResults', searchParams],
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      if (!searchParams.searchInput) {
        return [];
      }

      const response = await axios.get<ApiResponse>('http://localhost:8000/' + searchParams.searchOption + '?search=' + searchParams.searchInput);
      return response.data.results;
    },
  });
}
