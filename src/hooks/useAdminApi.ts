import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';

export interface AdminRestaurant {
  id: string;
  name: string;
  slug: string;
  status: 'ACTIVE' | 'SUSPENDED';
  createdAt: string;
  ownerName: string | null;
  ownerEmail: string | null;
  branchCount: number;
  feedbackCount: number;
}

export interface AdminStats {
  restaurantCount: number;
  userCount: number;
  feedbackTotal: number;
  feedbackToday: number;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  active: boolean;
  createdAt: string;
  restaurantName: string | null;
  planName: string | null;
  planCode: string | null;
  subscriptionStatus: string | null;
}

export interface AdminPaymentReview {
  paymentId: string;
  restaurantId: string;
  restaurantName: string;
  transactionId: string;
  planCode: string;
  amountBdt: number;
  currency: string;
  status: string;
  customerName: string | null;
  customerEmail: string | null;
  customerPhone: string | null;
  gatewayStatus: string | null;
  validationId: string | null;
  gatewayTransactionId: string | null;
  bankTransactionId: string | null;
  riskLevel: string | null;
  riskTitle: string | null;
  cardType: string | null;
  cardBrand: string | null;
  cardIssuer: string | null;
  initiatedAt: string | null;
  verifiedAt: string | null;
  reviewedAt: string | null;
  reviewedByUserId: string | null;
  reviewReason: string | null;
}

export interface AdminPaymentReviewPage {
  items: AdminPaymentReview[];
  totalElements: number;
  totalPages: number;
  page: number;
  size: number;
}

export type AdminPaymentStatus =
  | 'PENDING'
  | 'VALID'
  | 'FAILED'
  | 'CANCELLED'
  | 'REVIEW_REQUIRED'
  | 'REVIEW_REJECTED';

export interface AdminPaymentFilters {
  status?: AdminPaymentStatus;
  restaurantId?: string;
  transactionId?: string;
}

export interface AdminPaymentReviewDecision {
  reason: string;
}

export function useAdminRestaurants() {
  return useQuery<AdminRestaurant[]>({
    queryKey: ['admin-restaurants'],
    queryFn: async () => {
      const { data } = await api.get('/api/admin/restaurants');
      return data;
    },
  });
}

export function useAdminStats() {
  return useQuery<AdminStats>({
    queryKey: ['admin-stats'],
    queryFn: async () => {
      const { data } = await api.get('/api/admin/stats');
      return data;
    },
  });
}

export function useAdminUsers() {
  return useQuery<AdminUser[]>({
    queryKey: ['admin-users'],
    queryFn: async () => {
      const { data } = await api.get('/api/admin/users');
      return data;
    },
  });
}

export function useUpdateAdminUserStatus() {
  const qc = useQueryClient();

  return useMutation<void, Error, { id: string; active: boolean }>({
    mutationFn: async ({ id, active }) => {
      await api.patch(`/api/admin/users/${id}/status`, { active });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-users'] }),
  });
}

export function useDeleteAdminUser() {
  const qc = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: async (id) => {
      await api.delete(`/api/admin/users/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-users'] }),
  });
}

export function useUpdateRestaurantStatus() {
  const qc = useQueryClient();

  return useMutation<
    AdminRestaurant,
    Error,
    { id: string; status: 'ACTIVE' | 'SUSPENDED' }
  >({
    mutationFn: async ({ id, status }) => {
      const { data } = await api.patch(
        `/api/admin/restaurants/${id}/status`,
        { status },
      );
      return data;
    },
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ['admin-restaurants'] }),
  });
}

export function useAdminPaymentReviewQueue(page: number, size = 10) {
  return useQuery<AdminPaymentReviewPage>({
    queryKey: ['admin-payment-reviews', page, size],
    queryFn: async () => {
      const { data } = await api.get<AdminPaymentReviewPage>(
        '/api/admin/payments/review',
        { params: { page, size } },
      );
      return data;
    },
  });
}

export function useAdminAllPayments(
  page: number,
  size = 10,
  filters: AdminPaymentFilters = {},
) {
  return useQuery<AdminPaymentReviewPage>({
    queryKey: [
      'admin-all-payments',
      page,
      size,
      filters.status ?? '',
      filters.restaurantId ?? '',
      filters.transactionId ?? '',
    ],
    queryFn: async () => {
      const { data } = await api.get<AdminPaymentReviewPage>(
        '/api/admin/payments',
        {
          params: {
            page,
            size,
            ...(filters.status ? { status: filters.status } : {}),
            ...(filters.restaurantId ? { restaurantId: filters.restaurantId } : {}),
            ...(filters.transactionId ? { transactionId: filters.transactionId } : {}),
          },
        },
      );
      return data;
    },
  });
}

export function useAdminPaymentDetails(paymentId: string | null) {
  return useQuery<AdminPaymentReview>({
    queryKey: ['admin-payment-review-detail', paymentId],
    queryFn: async () => {
      const { data } = await api.get<AdminPaymentReview>(
        `/api/admin/payments/${paymentId}`,
      );
      return data;
    },
    enabled: Boolean(paymentId),
  });
}

export function useAdminPaymentDecision() {
  const qc = useQueryClient();

  return useMutation<
    AdminPaymentReview,
    Error,
    { paymentId: string; decision: 'approve' | 'reject'; reason: string }
  >({
    mutationFn: async ({ paymentId, decision, reason }) => {
      const { data } = await api.post<AdminPaymentReview>(
        `/api/admin/payments/${paymentId}/${decision}`,
        { reason },
      );
      return data;
    },
    onSuccess: async (_data, variables) => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['admin-payment-reviews'] }),
        qc.invalidateQueries({ queryKey: ['admin-all-payments'] }),
        qc.invalidateQueries({
          queryKey: ['admin-payment-review-detail', variables.paymentId],
        }),
      ]);
    },
  });
}
