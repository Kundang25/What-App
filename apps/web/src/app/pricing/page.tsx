import Link from "next/link";
import { Navbar } from "@/components/Navbar";

const plans = [
  {
    name: "Free",
    price: "₹0",
    period: "/month",
    features: ["500 AI messages", "Website widget", "5 documents", "Basic analytics"],
  },
  {
    name: "Starter",
    price: "₹2,999",
    period: "/month",
    popular: true,
    features: [
      "5,000 AI messages",
      "WhatsApp AI",
      "Unlimited documents",
      "Lead CRM",
      "Email support",
    ],
  },
  {
    name: "Growth",
    price: "₹7,999",
    period: "/month",
    features: [
      "25,000 AI messages",
      "Multi-staff",
      "Follow-up automation",
      "Priority support",
    ],
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "",
    features: ["Unlimited usage", "Voice AI", "Dedicated support", "SLA"],
  },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-16">
        <h1 className="text-center text-4xl font-bold">Simple pricing</h1>
        <p className="mt-4 text-center text-slate-600">
          Start free. Upgrade when you&apos;re ready to scale.
        </p>
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-2xl border bg-white p-6 ${
                plan.popular ? "border-indigo-500 ring-2 ring-indigo-500" : "border-slate-200"
              }`}
            >
              {plan.popular && (
                <span className="text-xs font-semibold text-indigo-600">Most popular</span>
              )}
              <h2 className="mt-2 text-xl font-bold">{plan.name}</h2>
              <p className="mt-2">
                <span className="text-3xl font-bold">{plan.price}</span>
                <span className="text-slate-500">{plan.period}</span>
              </p>
              <ul className="mt-6 space-y-2 text-sm text-slate-600">
                {plan.features.map((f) => (
                  <li key={f}>✓ {f}</li>
                ))}
              </ul>
              <Link
                href="/register"
                className="mt-6 block rounded-lg bg-indigo-600 py-2 text-center text-sm font-medium text-white hover:bg-indigo-700"
              >
                Get started
              </Link>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
