import { Types } from "mongoose";
import { AttemptModel } from "../models/attempt.model.js";
import { QuizModel } from "../models/quiz.model.js";
import type { QuizDifficulty } from "../validators/quiz.validator.js";
import type { AttemptSummaryDto } from "./attempt.service.js";

export interface DashboardStatsDto {
  totalAttempts: number;
  averageScore: number;
  bestScore: number;
  totalQuizzesCreated: number;
}

export interface PerformancePointDto {
  attemptId: string;
  quizTitle: string;
  topic: string;
  percentage: number;
  completedAt: string;
}

export interface DashboardDto {
  stats: DashboardStatsDto;
  recentAttempts: AttemptSummaryDto[];
  performanceTrend: PerformancePointDto[];
}

interface AggregatedStatsRow {
  totalAttempts: number;
  averageScore: number;
  bestScore: number;
}

interface PopulatedQuizMeta {
  _id: Types.ObjectId;
  title: string;
  topic: string;
  difficulty: QuizDifficulty;
}

/** Computes dashboard KPIs, recent attempts, and trend series for a user. */
export async function getUserDashboard(userId: string): Promise<DashboardDto> {
  const userObjectId = new Types.ObjectId(userId);

  const [aggregatedRows, totalQuizzesCreated, recentDocs, trendDocs] =
    await Promise.all([
      AttemptModel.aggregate<AggregatedStatsRow>([
        { $match: { userId: userObjectId } },
        {
          $group: {
            _id: null,
            totalAttempts: { $sum: 1 },
            averageScore: { $avg: "$percentage" },
            bestScore: { $max: "$percentage" },
          },
        },
      ]),
      QuizModel.countDocuments({ userId: userObjectId }),
      AttemptModel.find({ userId: userObjectId })
        .sort({ completedAt: -1 })
        .limit(5)
        .populate<{ quizId: PopulatedQuizMeta | null }>(
          "quizId",
          "title topic difficulty",
        ),
      AttemptModel.find({ userId: userObjectId })
        .sort({ completedAt: -1 })
        .limit(10)
        .populate<{ quizId: PopulatedQuizMeta | null }>(
          "quizId",
          "title topic difficulty",
        ),
    ]);

  const statsRow = aggregatedRows[0];

  const stats: DashboardStatsDto = {
    totalAttempts: statsRow?.totalAttempts ?? 0,
    averageScore: statsRow
      ? Math.round(statsRow.averageScore * 10) / 10
      : 0,
    bestScore: statsRow?.bestScore ?? 0,
    totalQuizzesCreated,
  };

  const recentAttempts: AttemptSummaryDto[] = recentDocs.map((attempt) => {
    const quiz = attempt.quizId;
    return {
      id: attempt._id.toString(),
      quizId: quiz ? quiz._id.toString() : "",
      quizTitle: quiz?.title ?? "Deleted Quiz",
      topic: quiz?.topic ?? "Unknown",
      difficulty: quiz?.difficulty ?? null,
      score: attempt.score,
      totalQuestions: attempt.totalQuestions,
      percentage: attempt.percentage,
      timeSpentSeconds: attempt.timeSpentSeconds ?? null,
      completedAt: attempt.completedAt.toISOString(),
    };
  });

  const performanceTrend: PerformancePointDto[] = [...trendDocs]
    .reverse()
    .map((attempt) => {
      const quiz = attempt.quizId;
      return {
        attemptId: attempt._id.toString(),
        quizTitle: quiz?.title ?? "Deleted Quiz",
        topic: quiz?.topic ?? "Unknown",
        percentage: attempt.percentage,
        completedAt: attempt.completedAt.toISOString(),
      };
    });

  return {
    stats,
    recentAttempts,
    performanceTrend,
  };
}
