import fs from "fs/promises";
import path from "path";
import pdfParse from "pdf-parse";
import mammoth from "mammoth";
import { QdrantClient } from "@qdrant/js-client-rest";
import OpenAI from "openai";
import { prisma } from "../lib/prisma";
import { loadEnv } from "../lib/env";

const env = () => loadEnv();
const UPLOAD_DIR = path.join(process.cwd(), "uploads");
const CHUNK_SIZE = 800;
const CHUNK_OVERLAP = 100;
const COLLECTION_PREFIX = "business_";

function getOpenAI(): OpenAI | null {
  const key = env().OPENAI_API_KEY;
  if (!key) return null;
  return new OpenAI({ apiKey: key });
}

function getQdrant(): QdrantClient {
  return new QdrantClient({ url: env().QDRANT_URL });
}

function collectionName(businessId: string): string {
  return `${COLLECTION_PREFIX}${businessId}`;
}

async function ensureCollection(businessId: string): Promise<void> {
  const client = getQdrant();
  const name = collectionName(businessId);
  const collections = await client.getCollections();
  const exists = collections.collections.some((c) => c.name === name);
  if (!exists) {
    await client.createCollection(name, {
      vectors: { size: 1536, distance: "Cosine" },
    });
  }
}

function chunkText(text: string): string[] {
  const chunks: string[] = [];
  let start = 0;
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return chunks;

  while (start < cleaned.length) {
    const end = Math.min(start + CHUNK_SIZE, cleaned.length);
    chunks.push(cleaned.slice(start, end));
    start += CHUNK_SIZE - CHUNK_OVERLAP;
  }
  return chunks;
}

async function extractText(filePath: string, mimeType: string): Promise<string> {
  const buffer = await fs.readFile(filePath);

  if (mimeType === "application/pdf") {
    const parsed = await pdfParse(buffer);
    return parsed.text;
  }

  if (
    mimeType ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    mimeType === "application/msword"
  ) {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }

  if (mimeType.startsWith("text/") || mimeType === "application/csv") {
    return buffer.toString("utf-8");
  }

  throw new Error(`Unsupported file type: ${mimeType}`);
}

async function embedTexts(texts: string[]): Promise<number[][]> {
  const openai = getOpenAI();
  if (!openai) {
    // Dev fallback: zero vectors when OpenAI not configured
    return texts.map(() => new Array(1536).fill(0));
  }

  const response = await openai.embeddings.create({
    model: "text-embedding-3-small",
    input: texts,
  });
  return response.data.map((d) => d.embedding);
}

export async function saveUploadedDocument(
  businessId: string,
  file: Express.Multer.File
) {
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const storagePath = path.join(UPLOAD_DIR, `${businessId}-${Date.now()}-${file.originalname}`);
  await fs.writeFile(storagePath, file.buffer);

  const doc = await prisma.document.create({
    data: {
      businessId,
      filename: path.basename(storagePath),
      originalName: file.originalname,
      mimeType: file.mimetype,
      sizeBytes: file.size,
      storagePath,
      status: "PROCESSING",
    },
  });

  try {
    await indexDocument(doc.id);
  } catch (err) {
    await prisma.document.update({
      where: { id: doc.id },
      data: { status: "FAILED" },
    });
    throw err;
  }

  return prisma.document.findUniqueOrThrow({ where: { id: doc.id } });
}

export async function indexDocument(documentId: string): Promise<void> {
  const doc = await prisma.document.findUniqueOrThrow({
    where: { id: documentId },
  });

  const text = await extractText(doc.storagePath, doc.mimeType);
  const chunks = chunkText(text);

  if (chunks.length === 0) {
    await prisma.document.update({
      where: { id: doc.id },
      data: { status: "INDEXED", chunkCount: 0 },
    });
    return;
  }

  await ensureCollection(doc.businessId);
  const embeddings = await embedTexts(chunks);
  const client = getQdrant();
  const collection = collectionName(doc.businessId);

  const points = chunks.map((content, i) => ({
    id: crypto.randomUUID(),
    vector: embeddings[i],
    payload: { documentId: doc.id, businessId: doc.businessId, content, chunkIndex: i },
  }));

  await client.upsert(collection, { points });

  await prisma.knowledgeChunk.deleteMany({ where: { documentId: doc.id } });

  for (let i = 0; i < chunks.length; i++) {
    await prisma.knowledgeChunk.create({
      data: {
        documentId: doc.id,
        businessId: doc.businessId,
        content: chunks[i],
        chunkIndex: i,
        vectorId: String(points[i].id),
      },
    });
  }

  await prisma.document.update({
    where: { id: doc.id },
    data: { status: "INDEXED", chunkCount: chunks.length },
  });
}

export async function searchKnowledge(
  businessId: string,
  query: string,
  limit = 5
): Promise<string[]> {
  const openai = getOpenAI();
  const chunks = await prisma.knowledgeChunk.findMany({
    where: { businessId },
    take: 50,
    orderBy: { createdAt: "desc" },
  });

  if (!openai || chunks.length === 0) {
    const faqs = await prisma.faq.findMany({
      where: { businessId },
      take: limit,
    });
    return [
      ...faqs.map((f) => `Q: ${f.question}\nA: ${f.answer}`),
      ...chunks.slice(0, limit).map((c) => c.content),
    ];
  }

  try {
    const [queryEmbedding] = await embedTexts([query]);
    const client = getQdrant();
    const collection = collectionName(businessId);
    const collections = await client.getCollections();
    const exists = collections.collections.some((c) => c.name === collection);

    if (!exists) {
      return chunks.slice(0, limit).map((c) => c.content);
    }

    const results = await client.search(collection, {
      vector: queryEmbedding,
      limit,
    });

    return results
      .map((r) => (r.payload as { content?: string })?.content)
      .filter((c): c is string => Boolean(c));
  } catch {
    return chunks.slice(0, limit).map((c) => c.content);
  }
}

export async function listDocuments(businessId: string) {
  return prisma.document.findMany({
    where: { businessId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      originalName: true,
      mimeType: true,
      sizeBytes: true,
      status: true,
      chunkCount: true,
      version: true,
      createdAt: true,
    },
  });
}

export async function deleteDocument(businessId: string, documentId: string) {
  const doc = await prisma.document.findFirst({
    where: { id: documentId, businessId },
  });
  if (!doc) throw new Error("Document not found");

  try {
    const client = getQdrant();
    const collection = collectionName(businessId);
    const chunkIds = await prisma.knowledgeChunk.findMany({
      where: { documentId },
      select: { vectorId: true },
    });
    const ids = chunkIds.map((c) => c.vectorId).filter(Boolean) as string[];
    if (ids.length > 0) {
      await client.delete(collection, { points: ids });
    }
  } catch {
    // Qdrant may be unavailable in dev
  }

  try {
    await fs.unlink(doc.storagePath);
  } catch {
    // file may already be gone
  }

  await prisma.document.delete({ where: { id: documentId } });
}

export async function addFaq(
  businessId: string,
  question: string,
  answer: string
) {
  return prisma.faq.create({
    data: { businessId, question, answer },
  });
}
