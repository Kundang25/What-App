"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api, getToken } from "@/lib/api";

const STEPS = [
  "Business details",
  "Upload knowledge",
  "Connect channels",
  "Customize AI",
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [businessId, setBusinessId] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [industry, setIndustry] = useState("");
  const [address, setAddress] = useState("");
  const [website, setWebsite] = useState("");

  const [faqQ, setFaqQ] = useState("");
  const [faqA, setFaqA] = useState("");
  const [uploading, setUploading] = useState(false);

  const [aiTone, setAiTone] = useState("PROFESSIONAL");
  const [aiPrompt, setAiPrompt] = useState("");
  const [whatsappEnabled, setWhatsappEnabled] = useState(false);

  useEffect(() => {
    if (!getToken()) router.replace("/login");
  }, [router]);

  async function createBusiness() {
    setLoading(true);
    const res = await api<{ id: string }>("/api/business", {
      method: "POST",
      body: JSON.stringify({ name, industry, address, website: website || undefined }),
    });
    setLoading(false);
    if (res.success && res.data) {
      setBusinessId(res.data.id);
      setStep(2);
      await api("/api/business/onboarding/advance", {
        method: "POST",
        body: JSON.stringify({ step: 1 }),
      });
    }
  }

  async function uploadFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const form = new FormData();
    form.append("file", file);
    const token = getToken();
    const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
    await fetch(`${API_URL}/api/knowledge/documents/upload`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: form,
    });
    setUploading(false);
  }

  async function addFaq() {
    if (!faqQ || !faqA) return;
    await api("/api/knowledge/faqs", {
      method: "POST",
      body: JSON.stringify({ question: faqQ, answer: faqA }),
    });
    setFaqQ("");
    setFaqA("");
  }

  async function saveChannels() {
    await api("/api/business/profile", {
      method: "PATCH",
      body: JSON.stringify({ whatsappEnabled, websiteEnabled: true }),
    });
    await api("/api/business/onboarding/advance", {
      method: "POST",
      body: JSON.stringify({ step: 3 }),
    });
    setStep(4);
  }

  async function finish() {
    await api("/api/business/profile", {
      method: "PATCH",
      body: JSON.stringify({ aiTone, aiSystemPrompt: aiPrompt || undefined }),
    });
    await api("/api/business/onboarding/advance", {
      method: "POST",
      body: JSON.stringify({ step: 4 }),
    });
    router.push("/dashboard");
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-2xl px-4 py-12">
        <h1 className="text-2xl font-bold">Set up your AI office</h1>
        <div className="mt-6 flex gap-2">
          {STEPS.map((label, i) => (
            <div
              key={label}
              className={`flex-1 rounded-lg px-2 py-2 text-center text-xs ${
                step === i + 1
                  ? "bg-indigo-600 text-white"
                  : step > i + 1
                    ? "bg-indigo-100 text-indigo-700"
                    : "bg-slate-200 text-slate-500"
              }`}
            >
              {i + 1}. {label}
            </div>
          ))}
        </div>

        <div className="mt-8 rounded-2xl border bg-white p-8">
          {step === 1 && (
            <div className="space-y-4">
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Business name *"
                className="w-full rounded-lg border px-4 py-2"
              />
              <input
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                placeholder="Industry (e.g. Clinic, Agency)"
                className="w-full rounded-lg border px-4 py-2"
              />
              <input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Address"
                className="w-full rounded-lg border px-4 py-2"
              />
              <input
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="Website URL"
                className="w-full rounded-lg border px-4 py-2"
              />
              <button
                type="button"
                onClick={createBusiness}
                disabled={loading || !name}
                className="w-full rounded-lg bg-indigo-600 py-3 text-white disabled:opacity-50"
              >
                Continue
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <p className="text-sm text-slate-600">
                Upload PDFs or add FAQs so your AI can answer accurately.
              </p>
              <input type="file" accept=".pdf,.docx,.txt,.csv" onChange={uploadFile} />
              {uploading && <p className="text-sm text-indigo-600">Uploading...</p>}
              <div className="border-t pt-4">
                <p className="text-sm font-medium">Add FAQ manually</p>
                <input
                  value={faqQ}
                  onChange={(e) => setFaqQ(e.target.value)}
                  placeholder="Question"
                  className="mt-2 w-full rounded-lg border px-4 py-2"
                />
                <textarea
                  value={faqA}
                  onChange={(e) => setFaqA(e.target.value)}
                  placeholder="Answer"
                  className="mt-2 w-full rounded-lg border px-4 py-2"
                />
                <button
                  type="button"
                  onClick={addFaq}
                  className="mt-2 rounded-lg border px-4 py-2 text-sm"
                >
                  Add FAQ
                </button>
              </div>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="w-full rounded-lg bg-indigo-600 py-3 text-white"
              >
                Continue
              </button>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked
                  disabled
                  className="rounded"
                />
                Website chat widget (enabled by default)
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={whatsappEnabled}
                  onChange={(e) => setWhatsappEnabled(e.target.checked)}
                  className="rounded"
                />
                WhatsApp AI (configure Meta API in settings later)
              </label>
              <button
                type="button"
                onClick={saveChannels}
                className="w-full rounded-lg bg-indigo-600 py-3 text-white"
              >
                Continue
              </button>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <label className="block text-sm font-medium">AI tone</label>
              <select
                value={aiTone}
                onChange={(e) => setAiTone(e.target.value)}
                className="w-full rounded-lg border px-4 py-2"
              >
                <option value="PROFESSIONAL">Professional</option>
                <option value="FRIENDLY">Friendly</option>
                <option value="SALES_FOCUSED">Sales-focused</option>
                <option value="FORMAL">Formal</option>
              </select>
              <textarea
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="Custom instructions (optional)"
                rows={4}
                className="w-full rounded-lg border px-4 py-2"
              />
              <button
                type="button"
                onClick={finish}
                className="w-full rounded-lg bg-indigo-600 py-3 text-white"
              >
                Go to dashboard
              </button>
            </div>
          )}
        </div>
        {businessId && step > 1 && (
          <p className="mt-4 text-center text-xs text-slate-500">
            Business ID for widget: {businessId}
          </p>
        )}
      </div>
    </div>
  );
}
