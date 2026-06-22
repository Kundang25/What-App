"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

interface Business {
  id: string;
  name: string;
  description: string | null;
  aiTone: string;
  aiSystemPrompt: string | null;
  whatsappEnabled: boolean;
  contactPhone: string | null;
  contactEmail: string | null;
}

export default function SettingsPage() {
  const [business, setBusiness] = useState<Business | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api<Business>("/api/business/me").then((res) => {
      if (res.success && res.data) setBusiness(res.data);
    });
  }, []);

  async function save() {
    if (!business) return;
    await api("/api/business/profile", {
      method: "PATCH",
      body: JSON.stringify({
        name: business.name,
        description: business.description,
        aiTone: business.aiTone,
        aiSystemPrompt: business.aiSystemPrompt,
        whatsappEnabled: business.whatsappEnabled,
        contactPhone: business.contactPhone,
        contactEmail: business.contactEmail,
      }),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  if (!business) return <p>Loading...</p>;

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-bold">Settings</h1>
      <p className="mt-1 text-slate-600">Company profile and AI configuration.</p>

      <div className="mt-8 space-y-4">
        <input
          value={business.name}
          onChange={(e) => setBusiness({ ...business, name: e.target.value })}
          className="w-full rounded-lg border px-4 py-2"
          placeholder="Business name"
        />
        <textarea
          value={business.description ?? ""}
          onChange={(e) =>
            setBusiness({ ...business, description: e.target.value })
          }
          className="w-full rounded-lg border px-4 py-2"
          placeholder="Description"
          rows={3}
        />
        <select
          value={business.aiTone}
          onChange={(e) => setBusiness({ ...business, aiTone: e.target.value })}
          className="w-full rounded-lg border px-4 py-2"
        >
          <option value="PROFESSIONAL">Professional</option>
          <option value="FRIENDLY">Friendly</option>
          <option value="SALES_FOCUSED">Sales-focused</option>
          <option value="FORMAL">Formal</option>
        </select>
        <textarea
          value={business.aiSystemPrompt ?? ""}
          onChange={(e) =>
            setBusiness({ ...business, aiSystemPrompt: e.target.value })
          }
          className="w-full rounded-lg border px-4 py-2"
          placeholder="Custom AI instructions"
          rows={4}
        />
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={business.whatsappEnabled}
            onChange={(e) =>
              setBusiness({ ...business, whatsappEnabled: e.target.checked })
            }
          />
          WhatsApp AI enabled
        </label>
        <button
          type="button"
          onClick={save}
          className="rounded-lg bg-indigo-600 px-6 py-2 text-white"
        >
          Save changes
        </button>
        {saved && <p className="text-sm text-green-600">Saved!</p>}
      </div>

      <div className="mt-12 rounded-xl border bg-slate-50 p-6 text-sm text-slate-600">
        <h2 className="font-semibold text-slate-900">WhatsApp setup</h2>
        <p className="mt-2">
          Set <code>WHATSAPP_ACCESS_TOKEN</code> and{" "}
          <code>WHATSAPP_PHONE_NUMBER_ID</code> in API env. Webhook URL:{" "}
          <code>{process.env.NEXT_PUBLIC_API_URL}/api/whatsapp/webhook</code>
        </p>
      </div>
    </div>
  );
}
