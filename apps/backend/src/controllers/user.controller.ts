import type { Request, Response } from "express";
import {
  getUserById,
  onboardUser,
  updateUserProfile,
} from "../services/user.service.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { AppError } from "../utils/appError.js";
import { clearAuthCookie, setAuthCookie } from "../utils/authCookie.js";
import type {
  OnboardUserInput,
  UpdateProfileInput,
} from "../validators/user.validator.js";

export async function onboard(req: Request, res: Response): Promise<void> {
  const { user, token } = await onboardUser(req.body as OnboardUserInput);
  setAuthCookie(res, token);
  sendSuccess(res, { user }, 201);
}

export function logout(_req: Request, res: Response): void {
  clearAuthCookie(res);
  sendSuccess(res, { message: "Logged out successfully" });
}

export async function getMe(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    throw new AppError(401, "UNAUTHORIZED", "Authentication required");
  }

  const user = await getUserById(req.user.userId);
  sendSuccess(res, { user });
}

export async function updateMe(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    throw new AppError(401, "UNAUTHORIZED", "Authentication required");
  }

  const user = await updateUserProfile(
    req.user.userId,
    req.body as UpdateProfileInput,
  );
  sendSuccess(res, { user });
}
