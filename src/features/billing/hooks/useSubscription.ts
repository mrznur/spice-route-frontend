import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type {
  SubscriptionPlan,
  SubscriptionResponse,
} from '@/types/subscription';

export const subscriptionQueryKey = ['subscription', 'me'] as const;

export function useSubscription(enabled = true) {
  return useQuery<SubscriptionResponse>({
    queryKey: subscriptionQueryKey,
    queryFn: async () => {
      const { data } = await api.get<SubscriptionResponse>(
        '/api/subscription/me',
      );

      return data;
    },
    enabled,
    staleTime: 60_000,
  });
}

export function getResourceLimit(
  plan: SubscriptionPlan,
  resource: 'branches' | 'tables' | 'managers',
): number | null {
  switch (resource) {
    case 'branches':
      return plan.maxBranches;
    case 'tables':
      return plan.maxTables;
    case 'managers':
      return plan.maxManagers;
  }
}
