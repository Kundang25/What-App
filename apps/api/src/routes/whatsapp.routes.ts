import { Router } from "express";
import { loadEnv } from "../lib/env";
import { handleWhatsAppWebhook } from "../services/whatsapp.service";

export const whatsappRouter = Router();

const env = () => loadEnv();

whatsappRouter.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === env().WHATSAPP_VERIFY_TOKEN) {
    res.status(200).send(challenge);
    return;
  }
  res.sendStatus(403);
});

whatsappRouter.post("/webhook", async (req, res) => {
  res.sendStatus(200);
  try {
    await handleWhatsAppWebhook(req.body);
  } catch (err) {
    console.error("WhatsApp webhook error:", err);
  }
});
