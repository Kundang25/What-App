import { Router } from "express";
import { z } from "zod";
import { requireAuth, AuthRequest } from "../middleware/auth";
import {
  advanceOnboarding,
  createBusinessForUser,
  getOnboardingStatus,
  updateBusinessProfile,
} from "../services/business.service";
import { prisma } from "../lib/prisma";

export const businessRouter = Router();

businessRouter.use(requireAuth);

businessRouter.get("/me", async (req: AuthRequest, res, next) => {
  try {
    if (!req.user?.businessId) {
      res.json({ success: true, data: null });
      return;
    }
    const business = await prisma.business.findUnique({
      where: { id: req.user.businessId },
      include: { subscription: true },
    });
    res.json({ success: true, data: business });
  } catch (err) {
    next(err);
  }
});

businessRouter.post("/", async (req: AuthRequest, res, next) => {
  try {
    const body = z
      .object({
        name: z.string().min(1),
        industry: z.string().optional(),
        address: z.string().optional(),
        website: z.string().url().optional().or(z.literal("")),
      })
      .parse(req.body);

    if (req.user!.businessId) {
      res.status(400).json({ success: false, error: "Business already exists" });
      return;
    }

    const business = await createBusinessForUser(req.user!.id, {
      ...body,
      website: body.website || undefined,
    });
    res.status(201).json({ success: true, data: business });
  } catch (err) {
    next(err);
  }
});

businessRouter.patch("/profile", async (req: AuthRequest, res, next) => {
  try {
    if (!req.user?.businessId) {
      res.status(400).json({ success: false, error: "No business" });
      return;
    }

    const business = await updateBusinessProfile(req.user.businessId, req.body);
    res.json({ success: true, data: business });
  } catch (err) {
    next(err);
  }
});

businessRouter.get("/onboarding", async (req: AuthRequest, res, next) => {
  try {
    if (!req.user?.businessId) {
      res.status(400).json({ success: false, error: "No business" });
      return;
    }
    const status = await getOnboardingStatus(req.user.businessId);
    res.json({ success: true, data: status });
  } catch (err) {
    next(err);
  }
});

businessRouter.post("/onboarding/advance", async (req: AuthRequest, res, next) => {
  try {
    if (!req.user?.businessId) {
      res.status(400).json({ success: false, error: "No business" });
      return;
    }
    const { step } = z.object({ step: z.number().min(1).max(4) }).parse(req.body);
    const business = await advanceOnboarding(req.user.businessId, step);
    res.json({ success: true, data: business });
  } catch (err) {
    next(err);
  }
});
