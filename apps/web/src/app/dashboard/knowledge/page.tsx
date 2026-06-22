"use client";

import { useEffect, useState } from "react";
import { api, getToken } from "@/lib/api";

interface Document {
  id: string;
  originalName: string;
  status: string;
  chunkCount: number;
  createdAt: string;
}

export default function KnowledgePage() {
  const [docs, setDocs] = useState<Document[]>([]);
  const [uploading, setUploading] = useState(false);

  async function load() {
    const res = await api<Document[]>("/api/knowledge/documents");
    if (res.success && res.data) setDocs(res.data);
  }

  useEffect(() => {
    load();
  }, []);

  async function upload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const form = new FormData();
    form.append("file", file);
    const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
    await fetch(`${API_URL}/api/knowledge/documents/upload`, {
      method: "POST",
      headers: { Authorization: `Bearer ${getToken()}` },
      body: form,
    });
    setUploading(false);
    load();
  }

  async function remove(id: string) {
    await api(`/api/knowledge/documents/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">Knowledge base</h1>
      <p className="mt-1 text-slate-600">
        Upload PDFs, DOCX, TXT, or CSV. AI answers from this content.
      </p>

      <div className="mt-6 rounded-xl border border-dashed border-indigo-300 bg-indigo-50/50 p-8 text-center">
        <input type="file" accept=".pdf,.docx,.txt,.csv" onChange={upload} />
        {uploading && <p className="mt-2 text-sm text-indigo-600">Processing...</p>}
      </div>

      <ul className="mt-8 space-y-3">
        {docs.map((doc) => (
          <li
            key={doc.id}
            className="flex items-center justify-between rounded-lg border bg-white px-4 py-3"
          >
            <div>
              <p className="font-medium">{doc.originalName}</p>
              <p className="text-xs text-slate-500">
                {doc.status} · {doc.chunkCount} chunks
              </p>
            </div>
            <button
              type="button"
              onClick={() => remove(doc.id)}
              className="text-sm text-red-600 hover:underline"
            >
              Delete
            </button>
          </li>
        ))}
        {docs.length === 0 && (
          <p className="text-slate-500">No documents yet.</p>
        )}
      </ul>
    </div>
  );
}
