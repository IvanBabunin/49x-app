import type { Driver } from '@/types/models/driver';

export type LoginRequest = { identifier: string; password: string };
export type AuthTokensResponse = { accessToken: string; refreshToken: string };
export type AuthResponse = AuthTokensResponse & { user: Driver };
export type RefreshTokenRequest = { refreshToken: string };
