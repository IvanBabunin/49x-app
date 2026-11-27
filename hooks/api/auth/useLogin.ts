import { useMutation, useQueryClient } from '@tanstack/react-query';

import { authApi } from '@/api/auth';
import { queryKeys } from '@/helpers/api/query-keys';
import { tokenStorage } from '@/helpers/storage';
import { useAuthStore } from '@/store/auth';
import type { LoginRequest } from '@/types/models/auth';

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: LoginRequest) => {
      const { accessToken, refreshToken, user } = await authApi.login(body);
      await tokenStorage.set({ accessToken, refreshToken });
      queryClient.setQueryData(queryKeys.auth.me(), user);
      useAuthStore.getState().signIn(user);
    },
  });
}
