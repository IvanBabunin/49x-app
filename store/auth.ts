import { create } from 'zustand';

import { storage, tokenStorage } from '@/helpers/storage';
import type { User } from '@/types/models/user';

type Status = 'restoring' | 'restoreFailed' | 'signedIn' | 'signedOut';

type AuthState = {
  status: Status;
  user: User | null;
  signIn: (user: User) => void;
  signOut: () => Promise<void>;
  setUser: (user: User) => void;
  setStatus: (status: Status) => void;
};

/**
 * The last signed-in profile (MMKV, not secret: no tokens), so a cold start opens the app at
 * once and checks the session in the background. Removed on sign-out.
 */
const USER_KEY = 'session.user';

export function cachedUser(): User | null {
  const raw = storage.getString(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

const remember = (user: User) => storage.set(USER_KEY, JSON.stringify(user));

// Tokens live in secure-store and are written only by the sign-in step and the refresh
// interceptor; the store holds session state only.
export const useAuthStore = create<AuthState>()((set) => ({
  status: 'restoring',
  user: null,
  signIn: (user) => {
    remember(user);
    set({ status: 'signedIn', user });
  },
  signOut: async () => {
    storage.remove(USER_KEY);
    await tokenStorage.clear();
    set({ status: 'signedOut', user: null });
  },
  setUser: (user) => {
    remember(user);
    set({ user });
  },
  setStatus: (status) => set({ status }),
}));
