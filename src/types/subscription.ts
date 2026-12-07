
export type SubscriptionStatus =
  | 'TRIALING'
  | 'ACTIVE'
  | 'PAST_DUE'
  | 'SUSPENDED'
  | 'CANCELLED'
  | 'EXPIRED';

export interface SubscriptionPlan {
  id: string;
  code: string;
  name: string;
  description: string;
  monthlyPriceBdt: number;
  maxBranches: number | null;
  maxTables: number | null;
  maxManagers: number | null;
  trialDays: number;
  qrCodes: boolean;
  basicAnalytics: boolean;
  fullAnalytics: boolean;
  managerAccounts: boolean;
  aiSummaries: boolean;
  pdfExports: boolean;
  emailSupport: boolean;
  prioritySupport: boolean;
  customIntegrations: boolean;
  ssoSaml: boolean;
  dedicatedOnboarding: boolean;
  sla: boolean;
  dedicatedSupport: boolean;
}

export interface SubscriptionUsage {
  activeBranches: number;
  activeTables: number;
  activeManagers: number;
}

export interface SubscriptionResponse {
  id: string;
  status: SubscriptionStatus;
  grandfathered: boolean;
  startedAt: string | null;
  trialStartedAt: string | null;
  trialEndsAt: string | null;
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  cancelledAt: string | null;
  plan: SubscriptionPlan;
  usage: SubscriptionUsage;
}
