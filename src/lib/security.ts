/**
 * Strips ASCII control characters and angle brackets to prevent HTML injection
 * while keeping normal punctuation intact.
 */
export function sanitizeText(value: string): string {
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/[<>]/g, "")
    .trim();
}

const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

/**
 * Simple in-memory sliding-window rate limiter per IP for public form endpoints.
 */
export function checkRateLimit(
  identifier: string,
  maxRequests = 8,
  windowMs = 10 * 60 * 1000
): { allowed: boolean; retryAfterSeconds?: number } {
  const now = Date.now();
  const entry = rateLimitStore.get(identifier);

  if (!entry || now > entry.resetAt) {
    rateLimitStore.set(identifier, { count: 1, resetAt: now + windowMs });
    return { allowed: true };
  }

  if (entry.count >= maxRequests) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((entry.resetAt - now) / 1000),
    };
  }

  entry.count += 1;
  return { allowed: true };
}
