import { LeadStatus, Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma";
import type { ChatChannel, LeadSource } from "@aistaff/shared";

const PHONE_REGEX = /(?:\+91|91)?[6-9]\d{9}|\+\d{10,15}/;
const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;

function channelToSource(channel: ChatChannel): LeadSource {
  return channel === "WHATSAPP" ? "WHATSAPP" : "WEBSITE";
}

function extractContactInfo(message: string): {
  phone?: string;
  email?: string;
} {
  const phoneMatch = message.match(PHONE_REGEX);
  const emailMatch = message.match(EMAIL_REGEX);
  return {
    phone: phoneMatch?.[0],
    email: emailMatch?.[0],
  };
}

export async function extractOrUpdateLead(input: {
  businessId: string;
  chatId: string;
  message: string;
  channel: ChatChannel;
  visitorName?: string;
  visitorPhone?: string;
  visitorEmail?: string;
}): Promise<{ created: boolean; leadId?: string }> {
  const extracted = extractContactInfo(input.message);
  const phone = input.visitorPhone ?? extracted.phone;
  const email = input.visitorEmail ?? extracted.email;
  const name = input.visitorName;

  const hasContact = Boolean(phone || email || name);
  const interestKeywords = /price|cost|fee|demo|book|appointment|interested|buy|quote|plan/i;
  const hasInterest = interestKeywords.test(input.message);

  if (!hasContact && !hasInterest) {
    return { created: false };
  }

  const existing = await prisma.lead.findFirst({
    where: {
      businessId: input.businessId,
      OR: [
        phone ? { phone } : {},
        email ? { email } : {},
      ].filter((c) => Object.keys(c).length > 0),
    },
    orderBy: { createdAt: "desc" },
  });

  if (existing) {
    await prisma.chat.update({
      where: { id: input.chatId },
      data: { leadId: existing.id },
    });
    if (hasInterest && !existing.interest) {
      await prisma.lead.update({
        where: { id: existing.id },
        data: { interest: input.message.slice(0, 500) },
      });
    }
    return { created: false, leadId: existing.id };
  }

  const lead = await prisma.lead.create({
    data: {
      businessId: input.businessId,
      name: name ?? null,
      phone: phone ?? null,
      email: email ?? null,
      interest: hasInterest ? input.message.slice(0, 500) : null,
      source: channelToSource(input.channel),
      status: "NEW",
    },
  });

  await prisma.chat.update({
    where: { id: input.chatId },
    data: { leadId: lead.id },
  });

  return { created: true, leadId: lead.id };
}

export async function listLeads(
  businessId: string,
  filters?: { status?: string; search?: string }
) {
  const where: Record<string, unknown> = { businessId };

  if (filters?.status) {
    where.status = filters.status;
  }

  if (filters?.search) {
    where.OR = [
      { name: { contains: filters.search, mode: "insensitive" } },
      { phone: { contains: filters.search, mode: "insensitive" } },
      { email: { contains: filters.search, mode: "insensitive" } },
      { interest: { contains: filters.search, mode: "insensitive" } },
    ];
  }

  return prisma.lead.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });
}

export async function updateLead(
  businessId: string,
  leadId: string,
  data: Partial<{
    name: string;
    phone: string;
    email: string;
    interest: string;
    status: LeadStatus;
    notes: string;
    tags: string[];
  }>
) {
  const lead = await prisma.lead.findFirst({
    where: { id: leadId, businessId },
  });
  if (!lead) throw new Error("Lead not found");

  return prisma.lead.update({
    where: { id: leadId },
    data: data as Prisma.LeadUpdateInput,
  });
}
