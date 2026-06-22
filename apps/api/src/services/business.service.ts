import { AiTone, Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma";
import type { OnboardingStatus } from "@aistaff/shared";

export async function createBusinessForUser(
  userId: string,
  data: {
    name: string;
    industry?: string;
    address?: string;
    website?: string;
  }
) {
  const business = await prisma.business.create({
    data: {
      name: data.name,
      industry: data.industry,
      address: data.address,
      website: data.website,
      onboardingStep: 2,
      subscription: {
        create: { plan: "FREE", messageLimit: 500 },
      },
    },
  });

  await prisma.user.update({
    where: { id: userId },
    data: { businessId: business.id },
  });

  return business;
}

export async function updateBusinessProfile(
  businessId: string,
  data: Partial<{
    name: string;
    industry: string;
    address: string;
    website: string;
    description: string;
    services: string;
    products: string;
    contactEmail: string;
    contactPhone: string;
    officeHours: string;
    pricing: string;
    aiTone: AiTone;
    aiSystemPrompt: string;
    whatsappEnabled: boolean;
    websiteEnabled: boolean;
    whatsappPhoneId: string;
  }>
) {
  return prisma.business.update({
    where: { id: businessId },
    data: data as Prisma.BusinessUpdateInput,
  });
}

export async function getOnboardingStatus(businessId: string): Promise<OnboardingStatus> {
  const business = await prisma.business.findUniqueOrThrow({
    where: { id: businessId },
    include: {
      documents: { where: { status: "INDEXED" }, take: 1 },
      faqs: { take: 1 },
    },
  });

  const businessDetails = Boolean(business.name && business.industry);
  const knowledgeUploaded =
    business.documents.length > 0 || business.faqs.length > 0;
  const channelsConnected = business.whatsappEnabled || business.websiteEnabled;
  const aiCustomized = Boolean(business.aiSystemPrompt || business.aiTone);

  const step = business.onboardingStep;
  const completed = business.onboardingDone;

  return {
    step,
    completed,
    businessDetails,
    knowledgeUploaded,
    channelsConnected,
    aiCustomized,
  };
}

export async function advanceOnboarding(businessId: string, step: number) {
  const done = step >= 4;
  return prisma.business.update({
    where: { id: businessId },
    data: {
      onboardingStep: Math.min(step + 1, 4),
      onboardingDone: done,
    },
  });
}
