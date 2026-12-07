import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { AiUsageResponse } from '@/types';

export const AI_USAGE_QUERY_KEY = ['ai-usage'];

export function useAiUsage() {
  return useQuery<AiUsageResponse>({
    queryKey: AI_USAGE_QUERY_KEY,
    queryFn: async () => {
      const { data } = await api.get('/api/ai/usage');
      return data;
    },
    staleTime: 30_000,
    retry: 1,
  });
}
