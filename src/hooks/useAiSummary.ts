import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { AiSummaryRequest, AiSummaryResponse } from '@/types';
import { AxiosError } from 'axios';
import { AI_USAGE_QUERY_KEY } from '@/hooks/useAiUsage';

export function useAiSummary() {
  const queryClient = useQueryClient();

  return useMutation<AiSummaryResponse, AxiosError, AiSummaryRequest>({
    mutationFn: async (body) => {
      const { data } = await api.post('/api/ai/summary', body);
      return data;
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({
        queryKey: AI_USAGE_QUERY_KEY,
      });
    },
  });
}
