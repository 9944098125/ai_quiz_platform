import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import app from "../../src/app.js";
import { env } from "../../src/config/env.js";
import { AUTH_COOKIE_NAME } from "../../src/utils/authCookie.js";

/**
 * Full end-to-end MongoDB + Supertest integration suite.
 * Run with: pnpm --filter backend test:integration
 */
describe("QuizGen AI MongoDB Integration", () => {
  let mongoServer: MongoMemoryServer | undefined;

  beforeAll(async () => {
    (env as { jwtSecret: string }).jwtSecret = "integration-test-jwt-secret";
    (env.llm as { provider: string }).provider = "mock";

    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer?.stop();
  });

  beforeEach(async () => {
    const collections = mongoose.connection.collections;
    await Promise.all(
      Object.values(collections).map((collection) => collection.deleteMany({})),
    );
  });

  it("runs onboarding -> AI quiz generation -> attempt scoring -> dashboard -> leaderboard", async () => {
    const agent = request.agent(app);

    const onboardRes = await agent
      .post("/api/users/onboard")
      .send({ username: "maya_ai", preferredTopic: "TypeScript" });

    expect(onboardRes.status).toBe(201);
    expect(onboardRes.body.data).not.toHaveProperty("token");
    expect(onboardRes.headers["set-cookie"]?.[0]).toContain(
      `${AUTH_COOKIE_NAME}=`,
    );

    const genRes = await agent
      .post("/api/quizzes/generate")
      .send({ topic: "TypeScript", difficulty: "medium", questionCount: 5 });

    expect(genRes.status).toBe(201);
    const quiz = genRes.body.data.quiz as {
      id: string;
      questions: Array<{ id: string; options: string[] }>;
    };
    expect(quiz.questions).toHaveLength(5);
    expect(quiz.questions[0]).not.toHaveProperty("correctAnswer");
    expect(quiz.questions[0]).not.toHaveProperty("explanation");

    const fetchQuizRes = await agent.get(`/api/quizzes/${quiz.id}`);
    expect(fetchQuizRes.status).toBe(200);
    expect(fetchQuizRes.body.data.quiz.questions[0]).not.toHaveProperty(
      "correctAnswer",
    );

    const attemptRes = await agent.post("/api/attempts").send({
      quizId: quiz.id,
      answers: quiz.questions.map((q) => ({
        questionId: q.id,
        selectedAnswer: q.options[0]!,
      })),
      timeSpentSeconds: 42,
    });

    expect(attemptRes.status).toBe(201);
    expect(attemptRes.body.data.attempt.score).toBe(5);
    expect(attemptRes.body.data.attempt.percentage).toBe(100);

    const dashboardRes = await agent.get("/api/dashboard");

    expect(dashboardRes.status).toBe(200);
    expect(dashboardRes.body.data.stats.totalAttempts).toBe(1);
    expect(dashboardRes.body.data.stats.bestScore).toBe(100);

    const leaderboardRes = await agent.get("/api/leaderboard");

    expect(leaderboardRes.status).toBe(200);
    expect(leaderboardRes.body.data.entries).toHaveLength(1);
    expect(leaderboardRes.body.data.entries[0].username).toBe("maya_ai");
    expect(leaderboardRes.body.data.entries[0].isCurrentUser).toBe(true);
  });
});
