import OpenAI from "openai";
import { v4 as uuidv4 } from "uuid";
import { prisma } from "../lib/prisma";
import { loadEnv } from "../lib/env";
import { searchKnowledge } from "./knowledge.service";
import { extractOrUpdateLead } from "./lead.service";
import type { ChatChannel } from "@aistaff/shared";

const env = () => loadEnv();

const TONE_PROMPTS: Record<string, string> = {
  PROFESSIONAL:
    "Respond in a professional, clear, and helpful tone suitable for business communication.",
  FRIENDLY: "Respond in a warm, friendly, and approachable tone.",
  SALES_FOCUSED:
    "Respond with a sales-oriented tone: highlight benefits, suggest next steps, and gently qualify interest.",
  FORMAL: "Respond in a formal, respectful tone appropriate for corporate clients.",
};

function getOpenAI(): OpenAI | null {
  const key = env().OPENAI_API_KEY;
  if (!key) return null;
  return new OpenAI({ apiKey: key });
}

function buildSystemPrompt(business: {
  name: string;
  description: string | null;
  services: string | null;
  products: string | null;
  pricing: string | null;
  officeHours: string | null;
  contactPhone: string | null;
  contactEmail: string | null;
  aiTone: string;
  aiSystemPrompt: string | null;
}): string {
  const tone = TONE_PROMPTS[business.aiTone] ?? TONE_PROMPTS.PROFESSIONAL;
  const profile = [
    `You are the AI assistant for ${business.name}.`,
    business.description && `About: ${business.description}`,
    business.services && `Services: ${business.services}`,
    business.products && `Products: ${business.products}`,
    business.pricing && `Pricing: ${business.pricing}`,
    business.officeHours && `Office hours: ${business.officeHours}`,
    business.contactPhone && `Phone: ${business.contactPhone}`,
    business.contactEmail && `Email: ${business.contactEmail}`,
    tone,
    "Answer using the provided knowledge context when relevant.",
    "If you don't know something, say so and offer to connect them with a human.",
    "Support English, Hindi, and Hinglish naturally.",
    "When the user shares name, phone, or email, acknowledge and remember it.",
    business.aiSystemPrompt,
  ]
    .filter(Boolean)
    .join("\n");

  return profile;
}

async function fallbackReply(
  businessName: string,
  userMessage: string,
  context: string[]
): Promise<string> {
  if (context.length > 0) {
    return `Thanks for reaching out to ${businessName}! Based on our information: ${context[0].slice(0, 400)}... How else can I help you?`;
  }
  return `Hello! Welcome to ${businessName}. I'm here to help with questions about our services. ${userMessage.includes("?") ? "Let me find that for you — a team member can follow up shortly." : "What would you like to know?"}`;
}

export async function processChatMessage(input: {
  businessId: string;
  channel: ChatChannel;
  content: string;
  sessionId?: string;
  visitorName?: string;
  visitorPhone?: string;
  visitorEmail?: string;
}): Promise<{
  reply: string;
  sessionId: string;
  leadCreated: boolean;
  leadId?: string;
}> {
  const business = await prisma.business.findUniqueOrThrow({
    where: { id: input.businessId },
  });

  const sessionId = input.sessionId ?? uuidv4();
  const context = await searchKnowledge(input.businessId, input.content);

  let chat = await prisma.chat.findUnique({
    where: {
      businessId_sessionId: {
        businessId: input.businessId,
        sessionId,
      },
    },
    include: { messages: { orderBy: { createdAt: "asc" }, take: 20 } },
  });

  if (!chat) {
    chat = await prisma.chat.create({
      data: {
        businessId: input.businessId,
        sessionId,
        channel: input.channel,
        visitorName: input.visitorName,
        visitorPhone: input.visitorPhone,
        visitorEmail: input.visitorEmail,
      },
      include: { messages: true },
    });
  }

  await prisma.message.create({
    data: { chatId: chat.id, role: "user", content: input.content },
  });

  const history = chat.messages.map((m) => ({
    role: m.role as "user" | "assistant" | "system",
    content: m.content,
  }));

  const systemPrompt = buildSystemPrompt(business);
  const contextBlock =
    context.length > 0
      ? `\n\nKnowledge context:\n${context.join("\n---\n")}`
      : "";

  const openai = getOpenAI();
  let reply: string;
  let tokens: number | undefined;

  if (openai) {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt + contextBlock },
        ...history,
        { role: "user", content: input.content },
      ],
      max_tokens: 500,
      temperature: 0.7,
    });
    reply =
      completion.choices[0]?.message?.content ??
      (await fallbackReply(business.name, input.content, context));
    tokens = completion.usage?.total_tokens;
  } else {
    reply = await fallbackReply(business.name, input.content, context);
  }

  await prisma.message.create({
    data: { chatId: chat.id, role: "assistant", content: reply, tokens },
  });

  await prisma.usageLog.create({
    data: {
      businessId: input.businessId,
      type: "AI_MESSAGE",
      count: 1,
      tokens,
    },
  });

  const leadResult = await extractOrUpdateLead({
    businessId: input.businessId,
    chatId: chat.id,
    message: input.content,
    channel: input.channel,
    visitorName: input.visitorName ?? chat.visitorName ?? undefined,
    visitorPhone: input.visitorPhone ?? chat.visitorPhone ?? undefined,
    visitorEmail: input.visitorEmail ?? chat.visitorEmail ?? undefined,
  });

  return {
    reply,
    sessionId,
    leadCreated: leadResult.created,
    leadId: leadResult.leadId,
  };
}
