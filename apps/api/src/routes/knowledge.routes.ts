import { Router } from "express";
import multer from "multer";
import { z } from "zod";
import { requireAuth, AuthRequest } from "../middleware/auth";
import {
  addFaq,
  deleteDocument,
  listDocuments,
  saveUploadedDocument,
} from "../services/knowledge.service";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/plain",
      "text/csv",
      "application/csv",
    ];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Unsupported file type"));
    }
  },
});

export const knowledgeRouter = Router();

knowledgeRouter.use(requireAuth);

knowledgeRouter.get("/documents", async (req: AuthRequest, res, next) => {
  try {
    if (!req.user?.businessId) {
      res.status(400).json({ success: false, error: "No business" });
      return;
    }
    const docs = await listDocuments(req.user.businessId);
    res.json({ success: true, data: docs });
  } catch (err) {
    next(err);
  }
});

knowledgeRouter.post(
  "/documents/upload",
  upload.single("file"),
  async (req: AuthRequest, res, next) => {
    try {
      if (!req.user?.businessId) {
        res.status(400).json({ success: false, error: "No business" });
        return;
      }
      if (!req.file) {
        res.status(400).json({ success: false, error: "No file uploaded" });
        return;
      }
      const doc = await saveUploadedDocument(req.user.businessId, req.file);
      res.status(201).json({ success: true, data: doc });
    } catch (err) {
      next(err);
    }
  }
);

knowledgeRouter.delete("/documents/:id", async (req: AuthRequest, res, next) => {
  try {
    if (!req.user?.businessId) {
      res.status(400).json({ success: false, error: "No business" });
      return;
    }
    await deleteDocument(req.user.businessId, String(req.params.id));
    res.json({ success: true, message: "Document deleted" });
  } catch (err) {
    if (err instanceof Error && err.message === "Document not found") {
      res.status(404).json({ success: false, error: err.message });
      return;
    }
    next(err);
  }
});

knowledgeRouter.post("/faqs", async (req: AuthRequest, res, next) => {
  try {
    if (!req.user?.businessId) {
      res.status(400).json({ success: false, error: "No business" });
      return;
    }
    const body = z
      .object({ question: z.string().min(1), answer: z.string().min(1) })
      .parse(req.body);

    const faq = await addFaq(req.user.businessId, body.question, body.answer);
    res.status(201).json({ success: true, data: faq });
  } catch (err) {
    next(err);
  }
});
