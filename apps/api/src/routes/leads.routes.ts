import { Router } from "express";
import { z } from "zod";
import { requireAuth, AuthRequest } from "../middleware/auth";
import { listLeads, updateLead } from "../services/lead.service";

export const leadsRouter = Router();

leadsRouter.use(requireAuth);

leadsRouter.get("/", async (req: AuthRequest, res, next) => {
  try {
    if (!req.user?.businessId) {
      res.status(400).json({ success: false, error: "No business" });
      return;
    }
    const leads = await listLeads(req.user.businessId, {
      status: req.query.status as string | undefined,
      search: req.query.search as string | undefined,
    });
    res.json({ success: true, data: leads });
  } catch (err) {
    next(err);
  }
});

leadsRouter.patch("/:id", async (req: AuthRequest, res, next) => {
  try {
    if (!req.user?.businessId) {
      res.status(400).json({ success: false, error: "No business" });
      return;
    }
    const lead = await updateLead(req.user.businessId, String(req.params.id), req.body);
    res.json({ success: true, data: lead });
  } catch (err) {
    if (err instanceof Error && err.message === "Lead not found") {
      res.status(404).json({ success: false, error: err.message });
      return;
    }
    next(err);
  }
});
