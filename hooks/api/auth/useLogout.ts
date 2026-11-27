import { useMutation, useQueryClient } from '@tanstack/react-query';

import { authApi } from '@/api/auth';
import { tokenStorage } from '@/helpers/storage';
import { useAuthStore } from '@/store/auth';

export function useLogout() {
  const queryClient = useQueryClient();
  const signOut = useAuthStore((s) => s.signOut);

  return useMutation({
    mutationFn: async () => {
      const refreshToken = await tokenStorage.getRefresh();
      if (refreshToken) await authApi.logout(refreshToken);
    },
    // Sign out locally even if the server did not respond.
    onSettled: async () => {
      await signOut();
      queryClient.clear();
    },
  });
}
