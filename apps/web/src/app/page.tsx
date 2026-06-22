import Link from "next/link";
import { Navbar } from "@/components/Navbar";

const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME ?? "AIStaff";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <Navbar />
      <main>
        <section className="mx-auto max-w-6xl px-4 py-20 text-center">
          <p className="mb-4 text-sm font-medium text-indigo-600">
            AI Operating System for Small Businesses
          </p>
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-6xl">
            Your AI staff that never sleeps
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600">
            {APP_NAME} handles reception, sales, support, lead capture, and
            follow-ups on WhatsApp and your website — so you can focus on
            growing your business.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link
              href="/register"
              className="rounded-xl bg-indigo-600 px-8 py-3 font-semibold text-white hover:bg-indigo-700"
            >
              Start free trial
            </Link>
            <Link
              href="/contact"
              className="rounded-xl border border-slate-300 px-8 py-3 font-semibold text-slate-700 hover:bg-slate-50"
            >
              Book a demo
            </Link>
          </div>
        </section>

        <section className="border-t border-slate-200 bg-white py-20">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="text-center text-3xl font-bold text-slate-900">
              One platform. Seven roles.
            </h2>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[
                ["Receptionist", "Answer calls and messages 24/7"],
                ["Sales executive", "Qualify leads and follow up"],
                ["Support agent", "Resolve FAQs from your knowledge base"],
                ["Appointment manager", "Book and remind (coming soon)"],
                ["Lead manager", "Capture every conversation as a lead"],
                ["Follow-up executive", "Automated nurture sequences"],
                ["Knowledge manager", "Learn from your PDFs and FAQs"],
              ].map(([title, desc]) => (
                <div
                  key={title}
                  className="rounded-2xl border border-slate-200 p-6 hover:border-indigo-200 hover:shadow-md transition"
                >
                  <h3 className="font-semibold text-slate-900">{title}</h3>
                  <p className="mt-2 text-sm text-slate-600">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-20">
          <div className="mx-auto max-w-6xl px-4 text-center">
            <h2 className="text-3xl font-bold">Trusted by growing businesses</h2>
            <p className="mt-4 text-slate-600">
              Join clinics, agencies, and local shops using AI to win more customers.
            </p>
          </div>
        </section>

        <section className="border-t border-slate-200 bg-slate-50 py-16">
          <div className="mx-auto max-w-3xl px-4">
            <h2 className="text-center text-2xl font-bold">FAQ</h2>
            <dl className="mt-8 space-y-6">
              {[
                [
                  "Is this just a chatbot?",
                  "No. It's an AI operating system — chat is one channel. Leads, knowledge, analytics, and staff tools are built in.",
                ],
                [
                  "Do I need WhatsApp Business API?",
                  "Yes for production WhatsApp. We guide you through Meta setup during onboarding.",
                ],
                [
                  "What languages are supported?",
                  "English, Hindi, and Hinglish out of the box.",
                ],
              ].map(([q, a]) => (
                <div key={q}>
                  <dt className="font-semibold text-slate-900">{q}</dt>
                  <dd className="mt-1 text-slate-600">{a}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </main>
      <footer className="border-t py-8 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} {APP_NAME}. All rights reserved.
      </footer>
    </div>
  );
}
