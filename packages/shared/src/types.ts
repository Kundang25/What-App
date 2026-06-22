import type {
  AI_TONES,
  CHAT_CHANNELS,
  LEAD_SOURCES,
  LEAD_STATUSES,
  SUBSCRIPTION_PLANS,
  USER_ROLES,
} from "./constants";

export type LeadStatus = (typeof LEAD_STATUSES)[number];
export type LeadSource = (typeof LEAD_SOURCES)[number];
export type UserRole = (typeof USER_ROLES)[number];
export type SubscriptionPlan = (typeof SUBSCRIPTION_PLANS)[number];
export type AiTone = (typeof AI_TONES)[number];
export type ChatChannel = (typeof CHAT_CHANNELS)[number];

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string | null;
  role: UserRole;
  businessId: string | null;
}

export interface OnboardingStatus {
  step: number;
  completed: boolean;
  businessDetails: boolean;
  knowledgeUploaded: boolean;
  channelsConnected: boolean;
  aiCustomized: boolean;
}

export interface DashboardAnalytics {
  totalChats: number;
  leadsGenerated: number;
  conversionRate: number;
  aiResponseCount: number;
  leadsThisWeek: number;
  chatsThisWeek: number;
}

export interface ChatMessageInput {
  content: string;
  sessionId?: string;
  channel: ChatChannel;
  visitorName?: string;
  visitorPhone?: string;
  visitorEmail?: string;
}

export interface ChatMessageResponse {
  reply: string;
  sessionId: string;
  leadCreated?: boolean;
  leadId?: string;
}
