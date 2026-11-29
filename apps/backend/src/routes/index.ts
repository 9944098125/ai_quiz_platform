import { Router } from "express";
import attemptRouter from "./attempt.routes.js";
import dashboardRouter from "./dashboard.routes.js";
import healthRouter from "./health.routes.js";
import leaderboardRouter from "./leaderboard.routes.js";
import quizRouter from "./quiz.routes.js";
import userRouter from "./user.routes.js";

const apiRouter = Router();

apiRouter.use("/health", healthRouter);
apiRouter.use("/users", userRouter);
apiRouter.use("/quizzes", quizRouter);
apiRouter.use("/attempts", attemptRouter);
apiRouter.use("/dashboard", dashboardRouter);
apiRouter.use("/leaderboard", leaderboardRouter);

export default apiRouter;
