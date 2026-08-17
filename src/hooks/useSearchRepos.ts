import { useInfiniteQuery } from '@tanstack/react-query';

import { nextSearchPage, queryKeys, searchRepositories } from '@/api/github';

export function useSearchRepos(query: string) {
  const trimmed = query.trim();
  const enabled = trimmed.length >= 2;

  const result = useInfiniteQuery({
    queryKey: queryKeys.search(trimmed),
    queryFn: ({ pageParam, signal }) =>
      searchRepositories(trimmed, pageParam, signal),
    initialPageParam: 1,
    getNextPageParam: nextSearchPage,
    enabled,
  });

  const items = result.data?.pages.flatMap((page) => page.items) ?? [];
  const totalCount = result.data?.pages[0]?.total_count ?? 0;

  return { ...result, items, totalCount, enabled };
}
