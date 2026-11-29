import { Router } from "express";
import { getLeaderboard } from "../controllers/leaderboard.controller.js";
import { optionalAuth } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { leaderboardQuerySchema } from "../validators/leaderboard.validator.js";

const leaderboardRouter = Router();

leaderboardRouter.get(
  "/",
  optionalAuth,
  validate({ query: leaderboardQuerySchema }),
  getLeaderboard,
);

export default leaderboardRouter;
