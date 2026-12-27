
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { useAuth } from '@/lib/auth';

export interface RestaurantResponse {
  id: string;
  name: string;
  slug: string;
  status: string;
  createdAt: string;
  logoUrl: string | null;
  primaryColor: string | null;
  hasLogo: boolean;
}

export interface UpdateRestaurantRequest {
  name: string;
  logoUrl: string | null;
  primaryColor: string | null;
}

export const RESTAURANT_KEY = ['restaurant-me'];

export function useMyRestaurant(enabled = true) {
  const { user, isLoading } = useAuth();
  const canAccessRestaurant = !isLoading && user?.role === 'OWNER';

  return useQuery<RestaurantResponse>({
    queryKey: RESTAURANT_KEY,
    enabled: enabled && canAccessRestaurant,
    queryFn: async () => {
      const { data } = await api.get('/api/restaurants/me');
      return data;
    },
  });
}

export function useUpdateMyRestaurant() {
  const qc = useQueryClient();

  return useMutation<RestaurantResponse, Error, UpdateRestaurantRequest>({
    mutationFn: async (body) => {
      const { data } = await api.put('/api/restaurants/me', body);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: RESTAURANT_KEY }),
  });
}

export function useUploadLogo() {
  const qc = useQueryClient();

  return useMutation<RestaurantResponse, Error, File>({
    mutationFn: async (file) => {
      const formData = new FormData();
      formData.append('file', file);
      const { data } = await api.post('/api/restaurants/me/logo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: RESTAURANT_KEY }),
  });
}

export function useRemoveLogo() {
  const qc = useQueryClient();

  return useMutation<RestaurantResponse, Error, void>({
    mutationFn: async () => {
      const { data } = await api.delete('/api/restaurants/me/logo');
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: RESTAURANT_KEY }),
  });
}

export function getLogoUrl(slug: string): string {
  return `/api/restaurants/${slug}/logo`;
}
