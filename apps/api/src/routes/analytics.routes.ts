import { Router } from "express";
import { requireAuth, AuthRequest } from "../middleware/auth";
import { getDashboardAnalytics } from "../services/analytics.service";

export const analyticsRouter = Router();

analyticsRouter.use(requireAuth);

analyticsRouter.get("/dashboard", async (req: AuthRequest, res, next) => {
  try {
    if (!req.user?.businessId) {
      res.status(400).json({ success: false, error: "No business" });
      return;
    }
    const analytics = await getDashboardAnalytics(req.user.businessId);
    res.json({ success: true, data: analytics });
  } catch (err) {
    next(err);
  }
});
