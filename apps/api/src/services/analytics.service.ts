import { prisma } from "../lib/prisma";
import type { DashboardAnalytics } from "@aistaff/shared";

export async function getDashboardAnalytics(
  businessId: string
): Promise<DashboardAnalytics> {
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [
    totalChats,
    leadsGenerated,
    convertedLeads,
    aiResponseCount,
    leadsThisWeek,
    chatsThisWeek,
  ] = await Promise.all([
    prisma.chat.count({ where: { businessId } }),
    prisma.lead.count({ where: { businessId } }),
    prisma.lead.count({ where: { businessId, status: "CONVERTED" } }),
    prisma.message.count({
      where: { chat: { businessId }, role: "assistant" },
    }),
    prisma.lead.count({
      where: { businessId, createdAt: { gte: weekAgo } },
    }),
    prisma.chat.count({
      where: { businessId, createdAt: { gte: weekAgo } },
    }),
  ]);

  const conversionRate =
    leadsGenerated > 0
      ? Math.round((convertedLeads / leadsGenerated) * 1000) / 10
      : 0;

  return {
    totalChats,
    leadsGenerated,
    conversionRate,
    aiResponseCount,
    leadsThisWeek,
    chatsThisWeek,
  };
}
