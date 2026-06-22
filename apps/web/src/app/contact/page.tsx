"use client";

import { useState } from "react";
import { Navbar } from "@/components/Navbar";

export default function ContactPage() {
  const [sent, setSent] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSent(true);
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-lg px-4 py-16">
        <h1 className="text-3xl font-bold">Contact us</h1>
        <p className="mt-2 text-slate-600">Book a demo or ask a question.</p>
        {sent ? (
          <p className="mt-8 rounded-lg bg-green-50 p-4 text-green-800">
            Thanks! We&apos;ll get back to you within 24 hours.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <input
              required
              name="name"
              placeholder="Your name"
              className="w-full rounded-lg border border-slate-300 px-4 py-2"
            />
            <input
              required
              type="email"
              name="email"
              placeholder="Email"
              className="w-full rounded-lg border border-slate-300 px-4 py-2"
            />
            <input
              name="phone"
              placeholder="Phone (optional)"
              className="w-full rounded-lg border border-slate-300 px-4 py-2"
            />
            <textarea
              required
              name="message"
              rows={4}
              placeholder="How can we help?"
              className="w-full rounded-lg border border-slate-300 px-4 py-2"
            />
            <button
              type="submit"
              className="w-full rounded-lg bg-indigo-600 py-3 font-medium text-white hover:bg-indigo-700"
            >
              Send message
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
