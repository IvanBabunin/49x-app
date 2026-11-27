import type { Driver } from '@/types/models/driver';

// The signed-in user of this app is always a driver.
export type User = Driver;
export type UpdateProfileRequest = { name?: string };
