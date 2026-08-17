import { ZodError, type ZodType } from 'zod';

const GITHUB_API = 'https://api.github.com';

export class GitHubApiError extends Error {
  readonly status: number;
  readonly remaining: number | undefined;
  readonly resetAt: Date | undefined;

  constructor(
    message: string,
    status: number,
    remaining?: number,
    resetAt?: Date,
  ) {
    super(message);
    this.name = 'GitHubApiError';
    this.status = status;
    this.remaining = remaining;
    this.resetAt = resetAt;
  }
}

export class SchemaError extends Error {
  constructor(cause: unknown) {
    super('GitHub returned a response this app could not parse.');
    this.name = 'SchemaError';
    this.cause = cause;
  }
}

function readErrorMessage(body: unknown): string | undefined {
  if (
    typeof body === 'object' &&
    body !== null &&
    'message' in body &&
    typeof body.message === 'string'
  ) {
    return body.message;
  }
  return undefined;
}

function parseHeaderInt(value: string | null): number | undefined {
  if (value === null) {
    return undefined;
  }
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function buildHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'GitHubExplorer/1.0',
  };

  const token = process.env.EXPO_PUBLIC_GITHUB_TOKEN;
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
}

export async function githubFetch<T>(
  path: string,
  schema: ZodType<T>,
  signal?: AbortSignal,
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${GITHUB_API}${path}`, {
      headers: buildHeaders(),
      signal,
    });
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw error;
    }
    throw new GitHubApiError(
      'Could not reach GitHub. Check your connection and try again.',
      0,
    );
  }

  const remaining = parseHeaderInt(response.headers.get('X-RateLimit-Remaining'));
  const resetUnix = parseHeaderInt(response.headers.get('X-RateLimit-Reset'));
  const resetAt = resetUnix === undefined ? undefined : new Date(resetUnix * 1000);

  if (!response.ok) {
    let body: unknown;
    try {
      body = await response.json();
    } catch {
      body = undefined;
    }

    const apiMessage = readErrorMessage(body);
    throw new GitHubApiError(
      friendlyHttpMessage(response.status, apiMessage, resetAt),
      response.status,
      remaining,
      resetAt,
    );
  }

  const json: unknown = await response.json();
  try {
    return schema.parse(json);
  } catch (error) {
    throw new SchemaError(error instanceof ZodError ? error : error);
  }
}

function friendlyHttpMessage(
  status: number,
  apiMessage: string | undefined,
  resetAt: Date | undefined,
): string {
  if (status === 403 || status === 429) {
    const when = resetAt
      ? ` Try again at ${resetAt.toLocaleTimeString()}.`
      : '';
    return `GitHub rate limit reached.${when} Add EXPO_PUBLIC_GITHUB_TOKEN to raise the cap.`;
  }
  if (status === 404) {
    return 'Repository not found.';
  }
  if (status === 422) {
    return apiMessage ?? 'That search is not valid.';
  }
  return apiMessage ?? `GitHub request failed (${status}).`;
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof GitHubApiError || error instanceof SchemaError) {
    return error.message;
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return 'Something went wrong.';
}
