import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/appError.js";
import { AUTH_COOKIE_NAME, extractCookieValue } from "../utils/authCookie.js";
import { verifyUserToken } from "../utils/jwt.js";

/** Extracts a JWT from the HttpOnly auth cookie, falling back to Bearer header. */
function extractAuthToken(req: Request): string | undefined {
  const cookieToken = extractCookieValue(req.headers.cookie, AUTH_COOKIE_NAME);
  if (cookieToken) {
    return cookieToken;
  }

  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith("Bearer ")) {
    const bearerToken = authHeader.slice("Bearer ".length).trim();
    if (bearerToken) {
      return bearerToken;
    }
  }

  return undefined;
}

/** Protects routes by requiring a valid JWT from cookie or Authorization header. */
export function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  const token = extractAuthToken(req);
  if (!token) {
    next(new AppError(401, "UNAUTHORIZED", "Authentication token is required"));
    return;
  }

  req.user = verifyUserToken(token);
  next();
}

/** Attaches req.user if a valid JWT is present; does not block guests. */
export function optionalAuth(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  const token = extractAuthToken(req);
  if (!token) {
    next();
    return;
  }

  try {
    req.user = verifyUserToken(token);
  } catch {
    // Ignore invalid or expired tokens on optional-auth routes so guests are not blocked.
  }
  next();
}
