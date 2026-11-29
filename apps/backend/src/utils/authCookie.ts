import type { CookieOptions, Response } from "express";
import { env } from "../config/env.js";

export const AUTH_COOKIE_NAME = "auth_token";

const DEFAULT_COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

/** Parses a JWT duration string (e.g. "7d", "24h", "30m", "60s") into ms. */
export function parseDurationToMs(
  value: string | undefined,
  fallbackMs = DEFAULT_COOKIE_MAX_AGE_MS,
): number {
  if (!value) {
    return fallbackMs;
  }

  const trimmed = value.trim();
  if (/^\d+$/.test(trimmed)) {
    return Number(trimmed) * 1000;
  }

  const match = /^(\d+)\s*(ms|s|m|h|d)$/i.exec(trimmed);
  if (!match) {
    return fallbackMs;
  }

  const amount = Number(match[1]);
  const unit = match[2]!.toLowerCase();

  const multipliers: Record<string, number> = {
    ms: 1,
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };

  return amount * (multipliers[unit] ?? 1);
}

/** Shared cookie security attributes for auth session cookies. */
export function getBaseAuthCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: env.isProduction,
    path: "/",
  };
}

/** Stores the signed JWT in an HttpOnly cookie on the response. */
export function setAuthCookie(res: Response, token: string): void {
  res.cookie(AUTH_COOKIE_NAME, token, {
    ...getBaseAuthCookieOptions(),
    maxAge: parseDurationToMs(env.jwtExpiresIn),
  });
}

/** Clears the auth session cookie from the browser. */
export function clearAuthCookie(res: Response): void {
  res.clearCookie(AUTH_COOKIE_NAME, getBaseAuthCookieOptions());
}

/** Extracts a named cookie value from an HTTP Cookie header. */
export function extractCookieValue(
  cookieHeader: string | undefined,
  cookieName: string,
): string | undefined {
  if (!cookieHeader) {
    return undefined;
  }

  for (const part of cookieHeader.split(";")) {
    const eqIndex = part.indexOf("=");
    if (eqIndex === -1) {
      continue;
    }

    const name = part.slice(0, eqIndex).trim();
    if (name !== cookieName) {
      continue;
    }

    const rawValue = part.slice(eqIndex + 1).trim();
    if (!rawValue) {
      return undefined;
    }

    try {
      return decodeURIComponent(rawValue);
    } catch {
      return rawValue;
    }
  }

  return undefined;
}
