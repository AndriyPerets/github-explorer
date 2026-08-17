import { useQuery } from '@tanstack/react-query';

import { getRepository, queryKeys } from '@/api/github';

export function useRepoDetail(owner: string, name: string) {
  return useQuery({
    queryKey: queryKeys.repo(owner, name),
    queryFn: ({ signal }) => getRepository(owner, name, signal),
    enabled: owner.length > 0 && name.length > 0,
  });
}
