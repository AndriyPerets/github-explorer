import { z } from 'zod';

export const githubUserSchema = z.object({
  login: z.string(),
  avatar_url: z.string(),
  html_url: z.string(),
  type: z.string().optional(),
});

export const licenseSchema = z
  .object({
    spdx_id: z.string().nullable(),
  })
  .nullable();

/**
 * Shared shape for search hits and GET /repos/{owner}/{repo}.
 * Optional fields are present on the detail endpoint but not always on search.
 */
export const repositorySchema = z.object({
  id: z.number(),
  name: z.string(),
  full_name: z.string(),
  description: z.string().nullable(),
  html_url: z.string(),
  stargazers_count: z.number(),
  forks_count: z.number(),
  open_issues_count: z.number(),
  watchers_count: z.number(),
  language: z.string().nullable(),
  updated_at: z.string(),
  created_at: z.string(),
  pushed_at: z.string().optional(),
  owner: githubUserSchema,
  license: licenseSchema,
  topics: z.array(z.string()).optional(),
  homepage: z.string().nullable().optional(),
  default_branch: z.string().optional(),
  subscribers_count: z.number().optional(),
  size: z.number().optional(),
});

export const searchRepositoriesSchema = z.object({
  total_count: z.number(),
  incomplete_results: z.boolean(),
  items: z.array(repositorySchema),
});

export type GitHubUser = z.infer<typeof githubUserSchema>;
export type Repository = z.infer<typeof repositorySchema>;
export type SearchRepositoriesResponse = z.infer<typeof searchRepositoriesSchema>;
