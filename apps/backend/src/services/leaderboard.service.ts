import type { Types } from "mongoose";
import { AttemptModel } from "../models/attempt.model.js";
import { UserModel } from "../models/user.model.js";
import type { PaginationMeta } from "../utils/apiResponse.js";
import type { LeaderboardQuery } from "../validators/leaderboard.validator.js";

export const LEADERBOARD_RANKING_RULE =
  "Ranked by highest average score, then best score, then total attempts, then username.";

export interface LeaderboardEntryDto {
  rank: number;
  userId: string;
  username: string;
  totalAttempts: number;
  bestScore: number;
  averageScore: number;
  isCurrentUser: boolean;
}

interface AggregatedLeaderboardRow {
  _id: Types.ObjectId;
  username: string;
  totalAttempts: number;
  bestScore: number;
  averageScore: number;
}

interface FacetResult {
  entries: AggregatedLeaderboardRow[];
  totalCount: Array<{ total: number }>;
}

/** Computes paginated global leaderboard rankings from completed attempts. */
export async function getGlobalLeaderboard(
  query: LeaderboardQuery,
  viewerUserId?: string,
): Promise<{
  rankingRule: string;
  entries: LeaderboardEntryDto[];
  meta: PaginationMeta;
}> {
  const skip = (query.page - 1) * query.limit;

  const [facet] = await AttemptModel.aggregate<FacetResult>([
    {
      $group: {
        _id: "$userId",
        totalAttempts: { $sum: 1 },
        bestScore: { $max: "$percentage" },
        rawAverageScore: { $avg: "$percentage" },
      },
    },
    {
      $lookup: {
        from: UserModel.collection.name,
        localField: "_id",
        foreignField: "_id",
        as: "user",
      },
    },
    { $unwind: "$user" },
    {
      $project: {
        _id: 1,
        username: "$user.username",
        usernameLower: "$user.usernameLower",
        totalAttempts: 1,
        bestScore: 1,
        averageScore: { $round: ["$rawAverageScore", 1] },
      },
    },
    {
      $sort: {
        averageScore: -1,
        bestScore: -1,
        totalAttempts: -1,
        usernameLower: 1,
      },
    },
    {
      $facet: {
        entries: [{ $skip: skip }, { $limit: query.limit }],
        totalCount: [{ $count: "total" }],
      },
    },
  ]);

  const rows = facet?.entries ?? [];
  const total = facet?.totalCount[0]?.total ?? 0;

  const entries: LeaderboardEntryDto[] = rows.map((row, index) => ({
    rank: skip + index + 1,
    userId: row._id.toString(),
    username: row.username,
    totalAttempts: row.totalAttempts,
    bestScore: row.bestScore,
    averageScore: row.averageScore,
    isCurrentUser: Boolean(viewerUserId && row._id.toString() === viewerUserId),
  }));

  return {
    rankingRule: LEADERBOARD_RANKING_RULE,
    entries,
    meta: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / query.limit)),
    },
  };
}
