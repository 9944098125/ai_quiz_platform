import type { Request, Response } from "express";
import { getUserDashboard } from "../services/dashboard.service.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { AppError } from "../utils/appError.js";

export async function getDashboard(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    throw new AppError(401, "UNAUTHORIZED", "Authentication required");
  }

  const dashboard = await getUserDashboard(req.user.userId);
  sendSuccess(res, dashboard);
}
