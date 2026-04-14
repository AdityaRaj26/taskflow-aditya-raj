import { useQuery } from '@tanstack/react-query';
import { usersApi } from '@/services/api';

export function useUsers() {
  return useQuery({
    queryKey: ['users'],
    queryFn: usersApi.getAll,
    staleTime: 60_000,
  });
}
