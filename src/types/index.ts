
export type Role = 'SUPER_ADMIN' | 'OWNER' | 'MANAGER' | 'WAITER' | 'KITCHEN_STAFF';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  restaurantId: string | null;
  mustChangePassword: boolean;
}

// Login, registration and refresh return the user directly.
// Authentication tokens are delivered through HttpOnly cookies.
export type AuthResponse = User;

export interface BranchResponse {
  id: string;
  name: string;
  address: string | null;
  active: boolean;
  createdAt: string;
  orderTimerEnabled: boolean;
  orderTimerCustomerVisible: boolean;
  defaultPreparationMinutes: number;
}

export interface BranchRequest {
  name: string;
  address?: string;
  active?: boolean;
  restaurantId?: string;
  orderTimerEnabled?: boolean;
  orderTimerCustomerVisible?: boolean;
  defaultPreparationMinutes?: number;
}
export interface ManagerBranchInfo {
  id: string;
  name: string;
}

export interface StaffResponse {
  id: string;
  name: string;
  email: string;
  role: 'WAITER' | 'KITCHEN_STAFF';
  active: boolean;
  createdAt: string;
  branches: ManagerBranchInfo[];
}

export interface CreateStaffRequest {
  name: string;
  email: string;
  password: string;
  role: 'WAITER' | 'KITCHEN_STAFF';
  branchIds: string[];
}

export interface ManagerResponse {
  id: string;
  name: string;
  email: string;
  active: boolean;
  createdAt: string;
  branches: ManagerBranchInfo[];
}

export interface CreateManagerRequest {
  name: string;
  email: string;
  password: string;
  branchIds: string[];
}

export interface UpdateManagerRequest {
  name: string;
  active?: boolean;
  branchIds: string[];
}

export interface TableResponse {
  id: string;
  branchId: string;
  label: string;
  qrToken: string;
  active: boolean;
  createdAt: string;
  activeSessionId: string | null;
  sessionOpenedAt: string | null;
  orderStatus: string | null;
  orderNumber: string | null;
}

export interface TableRequest {
  label: string;
  active?: boolean;
}

export interface BulkTablesRequest {
  count: number;
  prefix?: string;
}

export interface BulkTablesResponse {
  created: TableResponse[];
  skipped: string[];
}

export interface PublicTableInfo {
  restaurantName: string;
  branchName: string;
  tableLabel: string;
  logoUrl: string | null;
  primaryColor: string | null;
  slug: string | null;
}

export interface ApiError {
  status: number;
  error: string;
  errors?: Record<string, string>;
}

export interface MeResponse {
  userId: string;
  email: string;
  role: Role;
  restaurantId: string | null;
}

// ── Feedback ────────────────────────────────────────────────────


export interface FeedbackResponse {
  id: string;
  branchId: string;
  tableId: string;
  tableLabel: string | null;
  rating: number;
  comment: string | null;
  foodRating: number | null;
  foodComment: string | null;
  serviceRating: number | null;
  serviceComment: string | null;
  ambienceRating: number | null;
  ambienceComment: string | null;
  customerName: string | null;
  customerPhone: string | null;
  anonymous: boolean;
  language: string;
  createdAt: string;
}


export interface FeedbackPageResponse {
  content: FeedbackResponse[];
  totalElements: number;
  totalPages: number;
  page: number;
  size: number;
}

export interface FeedbackStatsResponse {
  totalFeedback: number;
  averageRating: number | null;
  fiveStar: number;
  fourStar: number;
  threeStar: number;
  twoStar: number;
  oneStar: number;
}

export interface SubmitFeedbackRequest {
  qrToken: string;
  rating: number;
  comment?: string;
  sessionToken: string;
  foodRating?: number;
  foodComment?: string;
  serviceRating?: number;
  serviceComment?: string;
  ambienceRating?: number;
  ambienceComment?: string;
  customerName?: string;
  customerPhone?: string;
  language?: string;
}

// ── AI Summary ──────────────────────────────────────────────────

export interface AiUsageResponse {
  date: string;
  usedToday: number;
  dailyLimit: number;
  remaining: number;
  resetsAt: string;
  timezone: string;
}

export interface AiSummaryRequest {
  branchId: string;
  dateFrom: string; // yyyy-MM-dd
  dateTo: string;   // yyyy-MM-dd
  forceRegenerate?: boolean;
}

export interface AiFinding {
  finding: string;
  mentionCount: number;
  examples: string[];
}

export interface AiSummaryResponse {
  summaryId: string;
  branchId: string;
  dateFrom: string;
  dateTo: string;
  commentCount: number;
  analysedCommentCount: number;
  excludedCommentCount: number;
  cached: boolean;
  generatedAt: string;
  overallSentiment: 'positive' | 'mixed' | 'negative';
  praises: AiFinding[];
  complaints: AiFinding[];
  recurringIssues: string[];
  suggestions: string[];
}
