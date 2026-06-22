import { loadEnv } from "../lib/env";
import { processChatMessage } from "./chat.service";

const env = () => loadEnv();

export async function sendWhatsAppMessage(to: string, text: string): Promise<void> {
  const token = env().WHATSAPP_ACCESS_TOKEN;
  const phoneId = env().WHATSAPP_PHONE_NUMBER_ID;

  if (!token || !phoneId) {
    console.log(`[WhatsApp stub] To ${to}: ${text}`);
    return;
  }

  const res = await fetch(
    `https://graph.facebook.com/v21.0/${phoneId}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: to.replace(/\D/g, ""),
        type: "text",
        text: { body: text },
      }),
    }
  );

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`WhatsApp API error: ${err}`);
  }
}

export async function handleWhatsAppWebhook(body: {
  entry?: Array<{
    changes?: Array<{
      value?: {
        messages?: Array<{
          from: string;
          id: string;
          type: string;
          text?: { body: string };
        }>;
        metadata?: { phone_number_id?: string };
      };
    }>;
  }>;
}): Promise<void> {
  const messages =
    body.entry?.[0]?.changes?.[0]?.value?.messages ?? [];

  for (const msg of messages) {
    if (msg.type !== "text" || !msg.text?.body) continue;

    const phoneNumberId =
      body.entry?.[0]?.changes?.[0]?.value?.metadata?.phone_number_id;

    const { prisma } = await import("../lib/prisma");
    const business = await prisma.business.findFirst({
      where: {
        OR: [
          { whatsappPhoneId: phoneNumberId ?? undefined },
          { whatsappEnabled: true },
        ],
      },
    });

    if (!business) {
      console.warn("No business found for WhatsApp message");
      continue;
    }

    const result = await processChatMessage({
      businessId: business.id,
      channel: "WHATSAPP",
      content: msg.text.body,
      sessionId: `wa-${msg.from}`,
      visitorPhone: msg.from,
    });

    await sendWhatsAppMessage(msg.from, result.reply);
  }
}
