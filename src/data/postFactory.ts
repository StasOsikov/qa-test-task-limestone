import type { NewPost } from '../api/types';

/** Unique payload per call, so parallel tests never share data. */
export function buildPost(overrides: Partial<NewPost> = {}): NewPost {
  const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return {
    userId: 1,
    title: `title ${unique}`,
    body: `body ${unique}`,
    ...overrides,
  };
}
