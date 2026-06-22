import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { loadEnv } from "./lib/env";
import { errorHandler } from "./middleware/error";
import { authRouter } from "./routes/auth.routes";
import { businessRouter } from "./routes/business.routes";
import { knowledgeRouter } from "./routes/knowledge.routes";
import { chatRouter } from "./routes/chat.routes";
import { leadsRouter } from "./routes/leads.routes";
import { analyticsRouter } from "./routes/analytics.routes";
import { whatsappRouter } from "./routes/whatsapp.routes";

const env = loadEnv();
const app = express();

app.use(helmet());
app.use(
  cors({
    origin: [env.WEB_URL, "http://localhost:3000"],
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "aistaff-api" });
});

app.use("/api/auth", authRouter);
app.use("/api/business", businessRouter);
app.use("/api/knowledge", knowledgeRouter);
app.use("/api/chat", chatRouter);
app.use("/api/leads", leadsRouter);
app.use("/api/analytics", analyticsRouter);
app.use("/api/whatsapp", whatsappRouter);

app.use(errorHandler);

app.listen(env.PORT, () => {
  console.log(`AIStaff API running on http://localhost:${env.PORT}`);
});
