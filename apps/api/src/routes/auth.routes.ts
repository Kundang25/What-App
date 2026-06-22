import { Router } from "express";
import { z } from "zod";
import {
  loginWithPassword,
  registerWithPassword,
  requestOtp,
  verifyOtp,
} from "../services/auth.service";

export const authRouter = Router();

authRouter.post("/register", async (req, res, next) => {
  try {
    const body = z
      .object({
        email: z.string().email(),
        password: z.string().min(8),
        name: z.string().optional(),
      })
      .parse(req.body);

    const result = await registerWithPassword(body);
    res.json({ success: true, data: result });
  } catch (err) {
    if (err instanceof Error && err.message === "Email already registered") {
      res.status(409).json({ success: false, error: err.message });
      return;
    }
    next(err);
  }
});

authRouter.post("/login", async (req, res, next) => {
  try {
    const body = z
      .object({ email: z.string().email(), password: z.string() })
      .parse(req.body);

    const result = await loginWithPassword(body);
    res.json({ success: true, data: result });
  } catch (err) {
    if (err instanceof Error && err.message === "Invalid credentials") {
      res.status(401).json({ success: false, error: err.message });
      return;
    }
    next(err);
  }
});

authRouter.post("/otp/request", async (req, res, next) => {
  try {
    const { email } = z.object({ email: z.string().email() }).parse(req.body);
    await requestOtp(email);
    res.json({ success: true, message: "OTP sent (check server logs in dev)" });
  } catch (err) {
    next(err);
  }
});

authRouter.post("/otp/verify", async (req, res, next) => {
  try {
    const body = z
      .object({ email: z.string().email(), code: z.string().length(6) })
      .parse(req.body);

    const result = await verifyOtp(body);
    res.json({ success: true, data: result });
  } catch (err) {
    if (err instanceof Error) {
      res.status(400).json({ success: false, error: err.message });
      return;
    }
    next(err);
  }
});
