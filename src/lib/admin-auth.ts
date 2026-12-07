import crypto from "node:crypto";
import { cookies } from "next/headers";
import { connectToDatabase, isMongoConfigured } from "@/lib/mongodb";
import { AdminUserModel } from "@/models/AdminUser";

export const ADMIN_SESSION_COOKIE = "yur_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

// Ephemeral fallback only for local dev if ADMIN_SESSION_SECRET is not set
const globalForSecret = globalThis as unknown as { __yurEphemeralSecret?: string };

function getSessionSecret(): string {
  const envSecret = process.env.ADMIN_SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return envSecret;
  }
  if (!globalForSecret.__yurEphemeralSecret) {
    globalForSecret.__yurEphemeralSecret = crypto.randomBytes(32).toString("hex");
  }
  return globalForSecret.__yurEphemeralSecret;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const keyBuffer = Buffer.from(keyHex, "hex");
  const derived = crypto.scryptSync(password, salt, 64);
  if (keyBuffer.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuffer, derived);
}

interface SessionPayload {
  sub: string;
  email: string;
  role: string;
  exp: number;
}

export function createSessionToken(payload: Omit<SessionPayload, "exp">): string {
  const fullPayload: SessionPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 2) return null;
    const [encoded, sig] = parts;
    if (!encoded || !sig) return null;

    const expectedSig = crypto
      .createHmac("sha256", getSessionSecret())
      .update(encoded)
      .digest("base64url");

    const sigBuf = Buffer.from(sig);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length) return null;
    if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as SessionPayload;

    if (!parsed.sub || !parsed.email || !parsed.exp) return null;
    if (parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export interface AuthenticatedAdmin {
  id: string;
  name: string;
  email: string;
  role: "admin";
}

export async function getAuthenticatedAdminFromToken(
  token?: string
): Promise<
  | {
      status: "ok";
      admin: AuthenticatedAdmin;
    }
  | {
      status: "unauthenticated" | "forbidden";
    }
> {
  if (!token) {
    return { status: "unauthenticated" };
  }

  const session = verifySessionToken(token);
  if (!session) {
    return { status: "unauthenticated" };
  }

  if (!isMongoConfigured()) {
    return { status: "unauthenticated" };
  }

  await connectToDatabase();
  const user = await AdminUserModel.findById(session.sub)
    .select("name email role isActive")
    .lean<{
      _id: unknown;
      name: string;
      email: string;
      role: string;
      isActive: boolean;
    } | null>();

  if (!user || !user.isActive) {
    return { status: "unauthenticated" };
  }

  if (user.role !== "admin") {
    return { status: "forbidden" };
  }

  return {
    status: "ok",
    admin: {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: "admin",
    },
  };
}

/**
 * Verifies the HTTP-only session cookie AND re-validates the user's role in MongoDB.
 * Never trusts a role value supplied by the client.
 */
export async function getAuthenticatedAdmin(): Promise<
  | {
      status: "ok";
      admin: AuthenticatedAdmin;
    }
  | {
      status: "unauthenticated" | "forbidden";
    }
> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  return getAuthenticatedAdminFromToken(token);
}

export function getSessionCookieOptions() {
  return {
    name: ADMIN_SESSION_COOKIE,
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
    secure: process.env.NODE_ENV === "production",
  };
}
