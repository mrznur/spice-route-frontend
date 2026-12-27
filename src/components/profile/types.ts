import { z } from 'zod';
import type { User as UserType } from '@/types';

export interface ExtendedUser extends UserType {
  phone?: string;
  avatar?: string;
  restaurantName?: string;
  branchName?: string;
  subscriptionPlan?: 'STARTER' | 'GROWTH';
  subscriptionStatus?: 'ACTIVE' | 'TRIALING' | 'INACTIVE' | 'CANCELLED' | 'PAST_DUE';
  trialEndsAt?: string;
  active?: boolean;
  createdAt?: string;
  hasAvatar?: boolean;
  emailNotifications?: boolean;
  pushNotifications?: boolean;
  weeklyReports?: boolean;
  marketingEmails?: boolean;
}

export const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Enter a valid email'),
  phone: z.string().optional(),
});

export type ProfileFormData = z.infer<typeof profileSchema>;

export const notificationSchema = z.object({
  emailNotifications: z.boolean(),
  pushNotifications: z.boolean(),
  weeklyReports: z.boolean(),
  marketingEmails: z.boolean(),
});

export type NotificationFormData = z.infer<typeof notificationSchema>;
