import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import {
  ManagerResponse,
  CreateManagerRequest,
  UpdateManagerRequest,
} from '@/types';
import { subscriptionQueryKey } from '@/features/billing/hooks/useSubscription';

export const MANAGERS_KEY = ['managers'];

export function useManagers(enabled = true) {
  return useQuery<ManagerResponse[]>({
    queryKey: MANAGERS_KEY,
    queryFn: async () => {
      const { data } = await api.get('/api/managers');
      return data;
    },
    enabled,
  });
}

export function useCreateManager() {
  const qc = useQueryClient();

  return useMutation<ManagerResponse, Error, CreateManagerRequest>({
    mutationFn: async (body) => {
      const { data } = await api.post('/api/managers', body);
      return data;
    },
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: MANAGERS_KEY }),
        qc.invalidateQueries({ queryKey: subscriptionQueryKey }),
      ]);
    },
  });
}

export function useUpdateManager(id: string) {
  const qc = useQueryClient();

  return useMutation<ManagerResponse, Error, UpdateManagerRequest>({
    mutationFn: async (body) => {
      const { data } = await api.put(`/api/managers/${id}`, body);
      return data;
    },
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: MANAGERS_KEY }),
        qc.invalidateQueries({ queryKey: subscriptionQueryKey }),
      ]);
    },
  });
}

export function useDeleteManager() {
  const qc = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: async (id) => {
      await api.delete(`/api/managers/${id}`);
    },
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: MANAGERS_KEY }),
        qc.invalidateQueries({ queryKey: subscriptionQueryKey }),
      ]);
    },
  });
}
