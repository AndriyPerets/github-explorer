import { githubFetch } from './client';
import {
  repositorySchema,
  searchRepositoriesSchema,
  type Repository,
  type SearchRepositoriesResponse,
} from './schemas';

/** Assignment requires per_page=100. GitHub search max is also 100. */
export const SEARCH_PAGE_SIZE = 100;
const SEARCH_HARD_CAP = 1000;

export const queryKeys = {
  search: (query: string) => ['github', 'search', query] as const,
  repo: (owner: string, name: string) => ['github', 'repo', owner, name] as const,
};

export async function searchRepositories(
  query: string,
  page: number,
  signal?: AbortSignal,
): Promise<SearchRepositoriesResponse> {
  const params = new URLSearchParams({
    q: query,
    per_page: String(SEARCH_PAGE_SIZE),
    page: String(page),
  });

  return githubFetch(
    `/search/repositories?${params.toString()}`,
    searchRepositoriesSchema,
    signal,
  );
}

export async function getRepository(
  owner: string,
  name: string,
  signal?: AbortSignal,
): Promise<Repository> {
  return githubFetch(
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}`,
    repositorySchema,
    signal,
  );
}

export function nextSearchPage(
  lastPage: SearchRepositoriesResponse,
  allPages: SearchRepositoriesResponse[],
): number | undefined {
  const loaded = allPages.reduce((sum, page) => sum + page.items.length, 0);
  if (lastPage.items.length < SEARCH_PAGE_SIZE) {
    return undefined;
  }
  if (loaded >= Math.min(lastPage.total_count, SEARCH_HARD_CAP)) {
    return undefined;
  }
  return allPages.length + 1;
}
