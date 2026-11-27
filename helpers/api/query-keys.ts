/**
 * Every TanStack Query key in one place. A new domain = a new block.
 * Keys are functions, so parameters are always part of the key.
 */
export const queryKeys = {
  auth: {
    me: () => ['auth', 'me'] as const,
  },
  assignments: {
    all: () => ['assignments'] as const,
    list: () => ['assignments', 'list'] as const,
  },
  profile: {
    all: () => ['profile'] as const,
    detail: () => ['profile', 'detail'] as const,
  },
};
