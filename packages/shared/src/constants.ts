export const LEAD_STATUSES = [
  "NEW",
  "CONTACTED",
  "INTERESTED",
  "FOLLOW_UP",
  "CONVERTED",
  "LOST",
] as const;

export const LEAD_SOURCES = [
  "WEBSITE",
  "WHATSAPP",
  "INSTAGRAM",
  "FACEBOOK",
  "MANUAL",
] as const;

export const USER_ROLES = [
  "SUPER_ADMIN",
  "BUSINESS_OWNER",
  "STAFF_MEMBER",
] as const;

export const STAFF_ROLES = ["ADMIN", "SALES", "SUPPORT"] as const;

export const SUBSCRIPTION_PLANS = [
  "FREE",
  "STARTER",
  "GROWTH",
  "ENTERPRISE",
] as const;

export const AI_TONES = [
  "PROFESSIONAL",
  "FRIENDLY",
  "SALES_FOCUSED",
  "FORMAL",
] as const;

export const CHAT_CHANNELS = ["WEBSITE", "WHATSAPP"] as const;

export const ONBOARDING_STEPS = [1, 2, 3, 4] as const;
