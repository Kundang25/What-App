"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { clearToken } from "@/lib/api";

const links = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/knowledge", label: "Knowledge" },
  { href: "/dashboard/leads", label: "Leads" },
  { href: "/dashboard/settings", label: "Settings" },
];

export function DashboardNav() {
  const pathname = usePathname();
  const router = useRouter();

  function logout() {
    clearToken();
    router.push("/login");
  }

  return (
    <aside className="flex w-56 flex-col border-r border-slate-200 bg-white p-4">
      <Link href="/dashboard" className="text-lg font-bold text-indigo-600">
        {process.env.NEXT_PUBLIC_APP_NAME ?? "AIStaff"}
      </Link>
      <nav className="mt-8 flex flex-1 flex-col gap-1">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`rounded-lg px-3 py-2 text-sm ${
              pathname === link.href
                ? "bg-indigo-50 font-medium text-indigo-700"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            {link.label}
          </Link>
        ))}
      </nav>
      <button
        type="button"
        onClick={logout}
        className="text-left text-sm text-slate-500 hover:text-red-600"
      >
        Log out
      </button>
    </aside>
  );
}
