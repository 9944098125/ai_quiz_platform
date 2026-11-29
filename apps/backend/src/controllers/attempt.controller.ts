import type { Request, Response } from "express";
import {
  getAttemptById,
  getAttemptHistory,
  submitAttempt,
} from "../services/attempt.service.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { AppError } from "../utils/appError.js";
import type {
  AttemptHistoryQuery,
  SubmitAttemptInput,
} from "../validators/attempt.validator.js";

export async function createAttempt(
  req: Request,
  res: Response,
): Promise<void> {
  if (!req.user) {
    throw new AppError(401, "UNAUTHORIZED", "Authentication required");
  }

  const attempt = await submitAttempt(
    req.user.userId,
    req.body as SubmitAttemptInput,
  );
  sendSuccess(res, { attempt }, 201);
}

export async function listAttemptHistory(
  req: Request,
  res: Response,
): Promise<void> {
  if (!req.user) {
    throw new AppError(401, "UNAUTHORIZED", "Authentication required");
  }

  const query = res.locals.validatedQuery as AttemptHistoryQuery;
  const { attempts, meta } = await getAttemptHistory(req.user.userId, query);
  sendSuccess(res, { attempts }, 200, meta);
}

export async function getAttemptResult(
  req: Request,
  res: Response,
): Promise<void> {
  if (!req.user) {
    throw new AppError(401, "UNAUTHORIZED", "Authentication required");
  }

  const attemptId = req.params.id as string;
  const attempt = await getAttemptById(attemptId, req.user.userId);
  sendSuccess(res, { attempt });
}
