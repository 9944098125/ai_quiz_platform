import type { NextFunction, Request, Response } from "express";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { env } from "../config/env.js";
import { AppError } from "../utils/appError.js";
import { AUTH_COOKIE_NAME } from "../utils/authCookie.js";
import { signUserToken } from "../utils/jwt.js";
import { optionalAuth, requireAuth } from "./auth.middleware.js";

describe("requireAuth middleware", () => {
  beforeAll(() => {
    if (!env.jwtSecret) {
      (env as { jwtSecret: string }).jwtSecret = "test-secret-for-unit-tests";
    }
  });

  it("rejects missing cookie and Authorization header with 401", () => {
    const req = { headers: {} } as Request;
    const next = vi.fn();

    requireAuth(req, {} as Response, next as unknown as NextFunction);

    const err = next.mock.calls[0]?.[0];
    expect(err).toBeInstanceOf(AppError);
    expect(err.statusCode).toBe(401);
  });

  it("attaches req.user for a valid auth cookie", () => {
    const token = signUserToken({ userId: "user123", username: "alex_dev" });
    const req = {
      headers: { cookie: `theme=dark; ${AUTH_COOKIE_NAME}=${token}` },
    } as Request;
    const next = vi.fn();

    requireAuth(req, {} as Response, next as unknown as NextFunction);

    expect(req.user).toEqual({ userId: "user123", username: "alex_dev" });
    expect(next).toHaveBeenCalledWith();
  });

  it("attaches req.user for a valid Bearer JWT fallback", () => {
    const token = signUserToken({ userId: "user123", username: "alex_dev" });
    const req = {
      headers: { authorization: `Bearer ${token}` },
    } as Request;
    const next = vi.fn();

    requireAuth(req, {} as Response, next as unknown as NextFunction);

    expect(req.user).toEqual({ userId: "user123", username: "alex_dev" });
    expect(next).toHaveBeenCalledWith();
  });

  it("attaches req.user on optionalAuth when auth cookie is valid and ignores invalid cookie", () => {
    const token = signUserToken({ userId: "user123", username: "alex_dev" });
    const validReq = {
      headers: { cookie: `${AUTH_COOKIE_NAME}=${token}` },
    } as Request;
    const validNext = vi.fn();

    optionalAuth(
      validReq,
      {} as Response,
      validNext as unknown as NextFunction,
    );

    expect(validReq.user).toEqual({ userId: "user123", username: "alex_dev" });
    expect(validNext).toHaveBeenCalledWith();

    const invalidReq = {
      headers: { cookie: `${AUTH_COOKIE_NAME}=invalid-token` },
    } as Request;
    const invalidNext = vi.fn();

    optionalAuth(
      invalidReq,
      {} as Response,
      invalidNext as unknown as NextFunction,
    );

    expect(invalidReq.user).toBeUndefined();
    expect(invalidNext).toHaveBeenCalledWith();
  });
});
