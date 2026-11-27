export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  PROFILE: '/profile',
  ASSIGNMENT: (id: string) => ({ pathname: '/assignments/[id]', params: { id } }) as const,
} as const;
