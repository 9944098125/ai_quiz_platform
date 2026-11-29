import type { Request, Response } from "express";
import { getGlobalLeaderboard } from "../services/leaderboard.service.js";
import { sendSuccess } from "../utils/apiResponse.js";
import type { LeaderboardQuery } from "../validators/leaderboard.validator.js";

export async function getLeaderboard(
  req: Request,
  res: Response,
): Promise<void> {
  const query = res.locals.validatedQuery as LeaderboardQuery;
  const { rankingRule, entries, meta } = await getGlobalLeaderboard(
    query,
    req.user?.userId,
  );
  sendSuccess(res, { rankingRule, entries }, 200, meta);
}
