"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { ChatWidget } from "@/components/ChatWidget";

interface Analytics {
  totalChats: number;
  leadsGenerated: number;
  conversionRate: number;
  aiResponseCount: number;
  leadsThisWeek: number;
  chatsThisWeek: number;
}

interface Business {
  id: string;
  name: string;
}

export default function DashboardPage() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [business, setBusiness] = useState<Business | null>(null);

  useEffect(() => {
    api<Business>("/api/business/me").then((res) => {
      if (res.success && res.data) setBusiness(res.data);
    });
    api<Analytics>("/api/analytics/dashboard").then((res) => {
      if (res.success && res.data) setAnalytics(res.data);
    });
  }, []);

  const cards = analytics
    ? [
        { label: "Total chats", value: analytics.totalChats },
        { label: "Leads generated", value: analytics.leadsGenerated },
        { label: "Conversion rate", value: `${analytics.conversionRate}%` },
        { label: "AI responses", value: analytics.aiResponseCount },
        { label: "Leads this week", value: analytics.leadsThisWeek },
        { label: "Chats this week", value: analytics.chatsThisWeek },
      ]
    : [];

  return (
    <div>
      <h1 className="text-2xl font-bold">
        {business ? `Welcome, ${business.name}` : "Dashboard"}
      </h1>
      <p className="mt-1 text-slate-600">Your AI office at a glance.</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <div
            key={c.label}
            className="rounded-xl border border-slate-200 bg-white p-6"
          >
            <p className="text-sm text-slate-500">{c.label}</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">{c.value}</p>
          </div>
        ))}
      </div>

      {business && (
        <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="font-semibold">Website chat widget</h2>
          <p className="mt-2 text-sm text-slate-600">
            Preview your widget below. Embed on your site with business ID:{" "}
            <code className="rounded bg-slate-100 px-2 py-1 text-xs">
              {business.id}
            </code>
          </p>
          <pre className="mt-4 overflow-x-auto rounded-lg bg-slate-900 p-4 text-xs text-green-400">
            {`<!-- Add before </body> -->
<script>
  window.AIStaff = { businessId: "${business.id}" };
</script>
<!-- Or use React: <ChatWidget businessId="${business.id}" />`}
          </pre>
        </div>
      )}

      {business && <ChatWidget businessId={business.id} />}
    </div>
  );
}
