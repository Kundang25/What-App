import { Router } from "express";
import { z } from "zod";
import { processChatMessage } from "../services/chat.service";
import { prisma } from "../lib/prisma";

export const chatRouter = Router();

// Public widget endpoint — businessId in URL
chatRouter.post("/:businessId", async (req, res, next) => {
  try {
    const businessId = req.params.businessId;
    const business = await prisma.business.findUnique({
      where: { id: businessId, websiteEnabled: true },
    });

    if (!business) {
      res.status(404).json({ success: false, error: "Business not found" });
      return;
    }

    const body = z
      .object({
        content: z.string().min(1),
        sessionId: z.string().optional(),
        visitorName: z.string().optional(),
        visitorPhone: z.string().optional(),
        visitorEmail: z.string().optional(),
      })
      .parse(req.body);

    const result = await processChatMessage({
      businessId,
      channel: "WEBSITE",
      ...body,
    });

    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});
