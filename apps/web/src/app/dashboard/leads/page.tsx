"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

interface Lead {
  id: string;
  name: string | null;
  phone: string | null;
  email: string | null;
  interest: string | null;
  source: string;
  status: string;
  createdAt: string;
}

const STATUSES = ["NEW", "CONTACTED", "INTERESTED", "FOLLOW_UP", "CONVERTED", "LOST"];

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [filter, setFilter] = useState("");

  async function load() {
    const q = filter ? `?status=${filter}` : "";
    const res = await api<Lead[]>(`/api/leads${q}`);
    if (res.success && res.data) setLeads(res.data);
  }

  useEffect(() => {
    load();
  }, [filter]);

  async function updateStatus(id: string, status: string) {
    await api(`/api/leads/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    load();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">Leads</h1>
      <p className="mt-1 text-slate-600">Every conversation can become a customer.</p>

      <select
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        className="mt-4 rounded-lg border px-3 py-2 text-sm"
      >
        <option value="">All statuses</option>
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>

      <div className="mt-6 overflow-x-auto rounded-xl border bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-slate-50">
            <tr>
              <th className="p-3">Contact</th>
              <th className="p-3">Source</th>
              <th className="p-3">Interest</th>
              <th className="p-3">Status</th>
              <th className="p-3">Date</th>
            </tr>
          </thead>
          <tbody>
            {leads.map((lead) => (
              <tr key={lead.id} className="border-b">
                <td className="p-3">
                  <p className="font-medium">{lead.name ?? "—"}</p>
                  <p className="text-xs text-slate-500">
                    {lead.phone ?? lead.email ?? "—"}
                  </p>
                </td>
                <td className="p-3">{lead.source}</td>
                <td className="p-3 max-w-xs truncate">{lead.interest ?? "—"}</td>
                <td className="p-3">
                  <select
                    value={lead.status}
                    onChange={(e) => updateStatus(lead.id, e.target.value)}
                    className="rounded border px-2 py-1 text-xs"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="p-3 text-slate-500">
                  {new Date(lead.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {leads.length === 0 && (
          <p className="p-8 text-center text-slate-500">No leads yet. Start chatting!</p>
        )}
      </div>
    </div>
  );
}
