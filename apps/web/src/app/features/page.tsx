import { Navbar } from "@/components/Navbar";

const features = [
  {
    title: "WhatsApp AI",
    description:
      "Answer FAQs, capture leads, book appointments, and escalate to humans — all on WhatsApp.",
  },
  {
    title: "Website AI",
    description:
      "Embeddable chat widget with live AI, typing indicators, and human handoff.",
  },
  {
    title: "Knowledge base",
    description: "Upload PDFs, DOCX, and FAQs. RAG-powered answers from your content.",
  },
  {
    title: "Lead generation",
    description: "Every conversation can become a lead with source tracking.",
  },
  {
    title: "Analytics",
    description: "Chats, leads, conversion rate, and AI usage in one dashboard.",
  },
  {
    title: "Voice AI",
    description: "Premium feature coming soon — AI phone receptionist.",
  },
];

export default function FeaturesPage() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-16">
        <h1 className="text-4xl font-bold">Features</h1>
        <p className="mt-4 max-w-2xl text-slate-600">
          Everything you need to run AI-powered customer operations — MVP today,
          enterprise tomorrow.
        </p>
        <div className="mt-12 grid gap-8 md:grid-cols-2">
          {features.map((f) => (
            <div key={f.title} className="rounded-2xl border border-slate-200 p-8">
              <h2 className="text-xl font-semibold text-indigo-600">{f.title}</h2>
              <p className="mt-3 text-slate-600">{f.description}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
