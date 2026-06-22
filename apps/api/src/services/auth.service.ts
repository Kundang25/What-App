import bcrypt from "bcryptjs";
import jwt, { type SignOptions } from "jsonwebtoken";
import { prisma } from "../lib/prisma";
import { loadEnv } from "../lib/env";
import type { AuthUser } from "@aistaff/shared";

const env = () => loadEnv();

function signToken(user: {
  id: string;
  email: string;
  role: string;
  businessId: string | null;
}): string {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role,
      businessId: user.businessId,
    },
    env().JWT_SECRET,
    { expiresIn: env().JWT_EXPIRES_IN as SignOptions["expiresIn"] }
  );
}

function toAuthUser(user: {
  id: string;
  email: string;
  name: string | null;
  role: string;
  businessId: string | null;
}): AuthUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role as AuthUser["role"],
    businessId: user.businessId,
  };
}

export async function registerWithPassword(input: {
  email: string;
  password: string;
  name?: string;
}): Promise<{ user: AuthUser; token: string }> {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new Error("Email already registered");
  }

  const passwordHash = await bcrypt.hash(input.password, 12);
  const user = await prisma.user.create({
    data: {
      email: input.email,
      passwordHash,
      name: input.name,
      role: "BUSINESS_OWNER",
    },
  });

  const token = signToken(user);
  return { user: toAuthUser(user), token };
}

export async function loginWithPassword(input: {
  email: string;
  password: string;
}): Promise<{ user: AuthUser; token: string }> {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user?.passwordHash) {
    throw new Error("Invalid credentials");
  }

  const valid = await bcrypt.compare(input.password, user.passwordHash);
  if (!valid) {
    throw new Error("Invalid credentials");
  }

  const token = signToken(user);
  return { user: toAuthUser(user), token };
}

export async function requestOtp(email: string): Promise<void> {
  const code = String(Math.floor(100000 + Math.random() * 900000));
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  await prisma.user.upsert({
    where: { email },
    create: {
      email,
      otpCode: code,
      otpExpiresAt: expiresAt,
      role: "BUSINESS_OWNER",
    },
    update: {
      otpCode: code,
      otpExpiresAt: expiresAt,
    },
  });

  // MVP: log OTP to console (replace with email provider in production)
  console.log(`[OTP] ${email}: ${code}`);
}

export async function verifyOtp(input: {
  email: string;
  code: string;
}): Promise<{ user: AuthUser; token: string }> {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user?.otpCode || !user.otpExpiresAt) {
    throw new Error("No OTP requested");
  }
  if (user.otpExpiresAt < new Date()) {
    throw new Error("OTP expired");
  }
  if (user.otpCode !== input.code) {
    throw new Error("Invalid OTP");
  }

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: {
      emailVerified: true,
      otpCode: null,
      otpExpiresAt: null,
    },
  });

  const token = signToken(updated);
  return { user: toAuthUser(updated), token };
}
