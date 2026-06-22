"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { api, setToken } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"password" | "otp">("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handlePasswordLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await api<{ user: unknown; token: string }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setLoading(false);
    if (res.success && res.data) {
      setToken(res.data.token);
      router.push("/dashboard");
    } else {
      setError(res.error ?? "Login failed");
    }
  }

  async function requestOtp() {
    setLoading(true);
    setError("");
    const res = await api("/api/auth/otp/request", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
    setLoading(false);
    if (res.success) {
      setOtpSent(true);
    } else {
      setError(res.error ?? "Failed to send OTP");
    }
  }

  async function verifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await api<{ user: unknown; token: string }>("/api/auth/otp/verify", {
      method: "POST",
      body: JSON.stringify({ email, code: otp }),
    });
    setLoading(false);
    if (res.success && res.data) {
      setToken(res.data.token);
      router.push("/dashboard");
    } else {
      setError(res.error ?? "Invalid OTP");
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-md px-4 py-16">
        <h1 className="text-2xl font-bold">Login</h1>
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={() => setMode("password")}
            className={`rounded-lg px-3 py-1 text-sm ${mode === "password" ? "bg-indigo-600 text-white" : "bg-slate-200"}`}
          >
            Password
          </button>
          <button
            type="button"
            onClick={() => setMode("otp")}
            className={`rounded-lg px-3 py-1 text-sm ${mode === "otp" ? "bg-indigo-600 text-white" : "bg-slate-200"}`}
          >
            Email OTP
          </button>
        </div>
        {error && (
          <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>
        )}
        {mode === "password" ? (
          <form onSubmit={handlePasswordLogin} className="mt-6 space-y-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              className="w-full rounded-lg border px-4 py-2"
            />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full rounded-lg border px-4 py-2"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-indigo-600 py-3 text-white disabled:opacity-50"
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>
        ) : (
          <form onSubmit={verifyOtp} className="mt-6 space-y-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              className="w-full rounded-lg border px-4 py-2"
            />
            {!otpSent ? (
              <button
                type="button"
                onClick={requestOtp}
                disabled={loading}
                className="w-full rounded-lg bg-indigo-600 py-3 text-white"
              >
                Send OTP
              </button>
            ) : (
              <>
                <input
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="6-digit OTP"
                  maxLength={6}
                  className="w-full rounded-lg border px-4 py-2"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-lg bg-indigo-600 py-3 text-white"
                >
                  Verify & sign in
                </button>
              </>
            )}
          </form>
        )}
        <p className="mt-6 text-center text-sm text-slate-600">
          No account?{" "}
          <Link href="/register" className="text-indigo-600 hover:underline">
            Register
          </Link>
        </p>
      </main>
    </div>
  );
}
