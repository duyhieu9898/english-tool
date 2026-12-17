import { useQuery } from '@tanstack/react-query';
import http from './http';

export type AuthSession = { username: string | null };
export const authSessionKey = ['auth', 'session'] as const;

export function useAuthSession() {
  return useQuery({
    queryKey: authSessionKey,
    staleTime: 0,
    queryFn: async ({ signal }) => (await http.get<AuthSession>('/auth/session', { signal })).data,
  });
}
