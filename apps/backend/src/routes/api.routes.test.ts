import request from "supertest";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import app from "../app.js";
import { env } from "../config/env.js";
import * as attemptService from "../services/attempt.service.js";
import * as dashboardService from "../services/dashboard.service.js";
import * as leaderboardService from "../services/leaderboard.service.js";
import * as quizService from "../services/quiz.service.js";
import * as userService from "../services/user.service.js";
import { AppError } from "../utils/appError.js";
import { AUTH_COOKIE_NAME } from "../utils/authCookie.js";
import { signUserToken } from "../utils/jwt.js";

vi.mock("../services/user.service.js");
vi.mock("../services/quiz.service.js");
vi.mock("../services/attempt.service.js");
vi.mock("../services/dashboard.service.js");
vi.mock("../services/leaderboard.service.js");

const SAMPLE_USER_ID = "65f000000000000000000010";
const SAMPLE_QUIZ_ID = "65f000000000000000000020";
const SAMPLE_ATTEMPT_ID = "65f000000000000000000030";
const SAMPLE_QUESTION_ID = "65f000000000000000000040";

describe("REST API routes", () => {
  let authToken: string;

  beforeAll(() => {
    if (!env.jwtSecret) {
      (env as { jwtSecret: string }).jwtSecret = "supertest-jwt-secret";
    }
    authToken = signUserToken({
      userId: SAMPLE_USER_ID,
      username: "alex_dev",
    });
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("GET /api/health returns 200 UP", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("UP");
  });

  it("unknown route returns 404 NOT_FOUND", async () => {
    const res = await request(app).get("/api/does-not-exist");
    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      success: false,
      error: {
        code: "NOT_FOUND",
        message: "Route GET /api/does-not-exist not found",
      },
    });
  });

  it("POST /api/users/onboard creates user, stores JWT in HttpOnly cookie, and omits token from body", async () => {
    vi.mocked(userService.onboardUser).mockResolvedValue({
      user: {
        id: SAMPLE_USER_ID,
        username: "alex_dev",
        preferredTopic: "JavaScript",
        createdAt: "2026-11-28T00:00:00.000Z",
        updatedAt: "2026-11-28T00:00:00.000Z",
      },
      token: authToken,
    });

    const res = await request(app)
      .post("/api/users/onboard")
      .send({ username: "alex_dev", preferredTopic: "JavaScript" });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.username).toBe("alex_dev");
    expect(res.body.data).not.toHaveProperty("token");

    const setCookieHeader = res.headers["set-cookie"]?.[0] ?? "";
    expect(setCookieHeader).toContain(`${AUTH_COOKIE_NAME}=${authToken}`);
    expect(setCookieHeader).toContain("HttpOnly");
    expect(setCookieHeader).toContain("SameSite=Lax");
  });

  it("POST /api/users/logout clears the auth cookie", async () => {
    const res = await request(app).post("/api/users/logout");

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    const setCookieHeader = res.headers["set-cookie"]?.[0] ?? "";
    expect(setCookieHeader).toContain(`${AUTH_COOKIE_NAME}=;`);
  });

  it("GET /api/users/me requires auth and returns profile when authenticated via cookie", async () => {
    const unauth = await request(app).get("/api/users/me");
    expect(unauth.status).toBe(401);

    vi.mocked(userService.getUserById).mockResolvedValue({
      id: SAMPLE_USER_ID,
      username: "alex_dev",
      preferredTopic: "JavaScript",
      createdAt: "2026-11-28T00:00:00.000Z",
      updatedAt: "2026-11-28T00:00:00.000Z",
    });

    const authRes = await request(app)
      .get("/api/users/me")
      .set("Cookie", [`${AUTH_COOKIE_NAME}=${authToken}`]);

    expect(authRes.status).toBe(200);
    expect(authRes.body.data.user.username).toBe("alex_dev");
  });

  it("POST /api/quizzes/generate validates questionCount and returns public quiz DTO", async () => {
    const badRes = await request(app)
      .post("/api/quizzes/generate")
      .set("Cookie", [`${AUTH_COOKIE_NAME}=${authToken}`])
      .send({ topic: "JS", difficulty: "medium", questionCount: 7 });

    expect(badRes.status).toBe(400);
    expect(badRes.body.error.code).toBe("VALIDATION_ERROR");

    vi.mocked(quizService.generateAndSaveQuiz).mockResolvedValue({
      id: SAMPLE_QUIZ_ID,
      title: "JavaScript Medium Quiz",
      topic: "JavaScript",
      difficulty: "medium",
      questionCount: 5,
      questions: [
        {
          id: SAMPLE_QUESTION_ID,
          question: "Which keyword declares a block-scoped variable?",
          options: ["var", "let", "function", "global"],
        },
      ],
      isOwner: true,
      createdAt: "2026-11-28T00:00:00.000Z",
    });

    const okRes = await request(app)
      .post("/api/quizzes/generate")
      .set("Cookie", [`${AUTH_COOKIE_NAME}=${authToken}`])
      .send({ topic: "JavaScript", difficulty: "medium", questionCount: 5 });

    expect(okRes.status).toBe(201);
    expect(okRes.body.data.quiz.questions[0]).not.toHaveProperty(
      "correctAnswer",
    );
    expect(okRes.body.data.quiz.questions[0]).not.toHaveProperty("explanation");
  });

  it("DELETE /api/quizzes/:id returns 403 when non-owner attempts deletion", async () => {
    vi.mocked(quizService.deleteQuizById).mockRejectedValue(
      new AppError(403, "FORBIDDEN", "You can only delete your own quizzes"),
    );

    const res = await request(app)
      .delete(`/api/quizzes/${SAMPLE_QUIZ_ID}`)
      .set("Cookie", [`${AUTH_COOKIE_NAME}=${authToken}`]);

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe("FORBIDDEN");
  });

  it("POST /api/attempts returns server-scored attempt result", async () => {
    vi.mocked(attemptService.submitAttempt).mockResolvedValue({
      id: SAMPLE_ATTEMPT_ID,
      quizId: SAMPLE_QUIZ_ID,
      quizTitle: "JavaScript Medium Quiz",
      topic: "JavaScript",
      difficulty: "medium",
      score: 1,
      totalQuestions: 1,
      correctCount: 1,
      incorrectCount: 0,
      percentage: 100,
      timeSpentSeconds: 25,
      completedAt: "2026-11-28T00:05:00.000Z",
      review: [
        {
          questionId: SAMPLE_QUESTION_ID,
          question: "Which keyword declares a block-scoped variable?",
          options: ["var", "let", "function", "global"],
          selectedAnswer: "let",
          correctAnswer: "let",
          isCorrect: true,
          explanation: "let declares a block-scoped variable.",
        },
      ],
    });

    const res = await request(app)
      .post("/api/attempts")
      .set("Cookie", [`${AUTH_COOKIE_NAME}=${authToken}`])
      .send({
        quizId: SAMPLE_QUIZ_ID,
        answers: [{ questionId: SAMPLE_QUESTION_ID, selectedAnswer: "let" }],
        timeSpentSeconds: 25,
      });

    expect(res.status).toBe(201);
    expect(res.body.data.attempt.score).toBe(1);
    expect(res.body.data.attempt.review[0].explanation).toBeTruthy();
  });

  it("GET /api/attempts/history returns paginated attempts", async () => {
    vi.mocked(attemptService.getAttemptHistory).mockResolvedValue({
      attempts: [],
      meta: { page: 1, limit: 10, total: 0, totalPages: 1 },
    });

    const res = await request(app)
      .get("/api/attempts/history?page=1&limit=10")
      .set("Cookie", [`${AUTH_COOKIE_NAME}=${authToken}`]);

    expect(res.status).toBe(200);
    expect(res.body.data.attempts).toEqual([]);
    expect(res.body.meta).toEqual({
      page: 1,
      limit: 10,
      total: 0,
      totalPages: 1,
    });
  });

  it("GET /api/dashboard returns user KPIs and trend data", async () => {
    vi.mocked(dashboardService.getUserDashboard).mockResolvedValue({
      stats: {
        totalAttempts: 2,
        averageScore: 85,
        bestScore: 90,
        totalQuizzesCreated: 1,
      },
      recentAttempts: [],
      performanceTrend: [],
    });

    const res = await request(app)
      .get("/api/dashboard")
      .set("Cookie", [`${AUTH_COOKIE_NAME}=${authToken}`]);

    expect(res.status).toBe(200);
    expect(res.body.data.stats.averageScore).toBe(85);
  });

  it("GET /api/leaderboard works publicly and even with an expired cookie token", async () => {
    vi.mocked(leaderboardService.getGlobalLeaderboard).mockResolvedValue({
      rankingRule: leaderboardService.LEADERBOARD_RANKING_RULE,
      entries: [
        {
          rank: 1,
          userId: SAMPLE_USER_ID,
          username: "alex_dev",
          totalAttempts: 3,
          bestScore: 100,
          averageScore: 93.3,
          isCurrentUser: false,
        },
      ],
      meta: { page: 1, limit: 20, total: 1, totalPages: 1 },
    });

    const res = await request(app)
      .get("/api/leaderboard")
      .set("Cookie", [`${AUTH_COOKIE_NAME}=invalid-stale-token`]);

    expect(res.status).toBe(200);
    expect(res.body.data.rankingRule).toBe(
      leaderboardService.LEADERBOARD_RANKING_RULE,
    );
    expect(res.body.data.entries[0].rank).toBe(1);
  });
});
