import { Router } from "express";
import {
  createAttempt,
  getAttemptResult,
  listAttemptHistory,
} from "../controllers/attempt.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  attemptHistoryQuerySchema,
  attemptIdParamSchema,
  submitAttemptSchema,
} from "../validators/attempt.validator.js";

const attemptRouter = Router();

attemptRouter.post(
  "/",
  requireAuth,
  validate({ body: submitAttemptSchema }),
  createAttempt,
);

// Registered before /:id so "history" is not treated as an attempt ID
attemptRouter.get(
  "/history",
  requireAuth,
  validate({ query: attemptHistoryQuerySchema }),
  listAttemptHistory,
);

attemptRouter.get(
  "/:id",
  requireAuth,
  validate({ params: attemptIdParamSchema }),
  getAttemptResult,
);

export default attemptRouter;
