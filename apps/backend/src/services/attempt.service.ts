import { Types } from "mongoose";
import {
  AttemptModel,
  type AttemptDocument,
  type IAttemptAnswer,
} from "../models/attempt.model.js";
import {
  QuizModel,
  type IQuestion,
  type QuizDocument,
} from "../models/quiz.model.js";
import type { PaginationMeta } from "../utils/apiResponse.js";
import { AppError } from "../utils/appError.js";
import type {
  AttemptHistoryQuery,
  SubmitAnswerInput,
  SubmitAttemptInput,
} from "../validators/attempt.validator.js";
import type { QuizDifficulty } from "../validators/quiz.validator.js";

export interface AttemptQuestionReviewDto {
  questionId: string;
  question: string;
  options: string[];
  selectedAnswer: string | null;
  correctAnswer: string;
  isCorrect: boolean;
  explanation: string;
}

export interface AttemptResultDto {
  id: string;
  quizId: string;
  quizTitle: string;
  topic: string;
  difficulty: QuizDifficulty | null;
  score: number;
  totalQuestions: number;
  correctCount: number;
  incorrectCount: number;
  percentage: number;
  timeSpentSeconds: number | null;
  completedAt: string;
  review: AttemptQuestionReviewDto[];
}

export interface AttemptSummaryDto {
  id: string;
  quizId: string;
  quizTitle: string;
  topic: string;
  difficulty: QuizDifficulty | null;
  score: number;
  totalQuestions: number;
  percentage: number;
  timeSpentSeconds: number | null;
  completedAt: string;
}

export interface ScoredAttemptData {
  selectedAnswers: IAttemptAnswer[];
  score: number;
  totalQuestions: number;
  correctCount: number;
  incorrectCount: number;
  percentage: number;
}

/**
 * Pure server-side scoring function.
 * Rejects duplicate/unknown question IDs and invalid answer options, then grades against authoritative answers.
 */
export function scoreQuizAttempt(
  quizQuestions: ReadonlyArray<IQuestion>,
  submittedAnswers: ReadonlyArray<SubmitAnswerInput>,
): ScoredAttemptData {
  if (quizQuestions.length === 0) {
    throw new AppError(
      400,
      "BAD_REQUEST",
      "Quiz does not contain any scorable questions",
    );
  }

  const questionMap = new Map<string, IQuestion>();
  for (const question of quizQuestions) {
    questionMap.set(question._id.toString(), question);
  }

  const submittedMap = new Map<string, string | null>();
  for (const answer of submittedAnswers) {
    if (submittedMap.has(answer.questionId)) {
      throw new AppError(
        400,
        "VALIDATION_ERROR",
        `Duplicate answer submitted for question ${answer.questionId}`,
      );
    }

    const matchingQuestion = questionMap.get(answer.questionId);
    if (!matchingQuestion) {
      throw new AppError(
        400,
        "VALIDATION_ERROR",
        `Question ${answer.questionId} does not belong to this quiz`,
      );
    }

    if (
      answer.selectedAnswer !== null &&
      !matchingQuestion.options.includes(answer.selectedAnswer)
    ) {
      throw new AppError(
        400,
        "VALIDATION_ERROR",
        `Selected answer is not a valid option for question ${answer.questionId}`,
      );
    }

    submittedMap.set(answer.questionId, answer.selectedAnswer);
  }

  let score = 0;
  const selectedAnswers: IAttemptAnswer[] = quizQuestions.map((question) => {
    const qId = question._id.toString();
    const selectedAnswer = submittedMap.get(qId) ?? null;
    const isCorrect = selectedAnswer === question.correctAnswer;
    if (isCorrect) {
      score += 1;
    }

    return {
      questionId: question._id,
      selectedAnswer,
      isCorrect,
    };
  });

  const totalQuestions = quizQuestions.length;
  const incorrectCount = totalQuestions - score;
  const percentage = Math.round((score / totalQuestions) * 100);

  return {
    selectedAnswers,
    score,
    totalQuestions,
    correctCount: score,
    incorrectCount,
    percentage,
  };
}

function buildAttemptResultDto(
  attempt: AttemptDocument,
  quiz: QuizDocument | null,
): AttemptResultDto {
  const answerByQuestionId = new Map<string, IAttemptAnswer>();
  for (const item of attempt.selectedAnswers) {
    answerByQuestionId.set(item.questionId.toString(), item);
  }

  const review: AttemptQuestionReviewDto[] = quiz
    ? quiz.questions.map((question) => {
        const answer = answerByQuestionId.get(question._id.toString());
        return {
          questionId: question._id.toString(),
          question: question.question,
          options: question.options,
          selectedAnswer: answer?.selectedAnswer ?? null,
          correctAnswer: question.correctAnswer,
          isCorrect: answer?.isCorrect ?? false,
          explanation: question.explanation,
        };
      })
    : [];

  const quizIdStr = quiz ? quiz._id.toString() : attempt.quizId.toString();

  return {
    id: attempt._id.toString(),
    quizId: quizIdStr,
    quizTitle: quiz?.title ?? "Deleted Quiz",
    topic: quiz?.topic ?? "Unknown",
    difficulty: quiz?.difficulty ?? null,
    score: attempt.score,
    totalQuestions: attempt.totalQuestions,
    correctCount: attempt.score,
    incorrectCount: attempt.totalQuestions - attempt.score,
    percentage: attempt.percentage,
    timeSpentSeconds: attempt.timeSpentSeconds ?? null,
    completedAt: attempt.completedAt.toISOString(),
    review,
  };
}

/** Scores and persists a completed quiz attempt on the server. */
export async function submitAttempt(
  userId: string,
  input: SubmitAttemptInput,
): Promise<AttemptResultDto> {
  const quiz = await QuizModel.findById(input.quizId);
  if (!quiz) {
    throw new AppError(404, "NOT_FOUND", "Quiz not found");
  }

  const scored = scoreQuizAttempt(quiz.questions, input.answers);

  const attempt = await AttemptModel.create({
    userId: new Types.ObjectId(userId),
    quizId: quiz._id,
    selectedAnswers: scored.selectedAnswers,
    score: scored.score,
    totalQuestions: scored.totalQuestions,
    percentage: scored.percentage,
    ...(input.timeSpentSeconds !== undefined
      ? { timeSpentSeconds: input.timeSpentSeconds }
      : {}),
    completedAt: new Date(),
  });

  return buildAttemptResultDto(attempt, quiz);
}

interface PopulatedQuizMeta {
  _id: Types.ObjectId;
  title: string;
  topic: string;
  difficulty: QuizDifficulty;
}

/** Lists paginated attempt summaries for the authenticated user. */
export async function getAttemptHistory(
  userId: string,
  query: AttemptHistoryQuery,
): Promise<{ attempts: AttemptSummaryDto[]; meta: PaginationMeta }> {
  const filter = { userId: new Types.ObjectId(userId) };
  const skip = (query.page - 1) * query.limit;

  const [attempts, total] = await Promise.all([
    AttemptModel.find(filter)
      .sort({ completedAt: -1 })
      .skip(skip)
      .limit(query.limit)
      .populate<{ quizId: PopulatedQuizMeta | null }>(
        "quizId",
        "title topic difficulty",
      ),
    AttemptModel.countDocuments(filter),
  ]);

  const items: AttemptSummaryDto[] = attempts.map((attempt) => {
    const populatedQuiz = attempt.quizId;
    return {
      id: attempt._id.toString(),
      quizId: populatedQuiz ? populatedQuiz._id.toString() : "",
      quizTitle: populatedQuiz?.title ?? "Deleted Quiz",
      topic: populatedQuiz?.topic ?? "Unknown",
      difficulty: populatedQuiz?.difficulty ?? null,
      score: attempt.score,
      totalQuestions: attempt.totalQuestions,
      percentage: attempt.percentage,
      timeSpentSeconds: attempt.timeSpentSeconds ?? null,
      completedAt: attempt.completedAt.toISOString(),
    };
  });

  return {
    attempts: items,
    meta: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / query.limit)),
    },
  };
}

/** Fetches a single attempt with answers & explanations, enforcing ownership. */
export async function getAttemptById(
  attemptId: string,
  userId: string,
): Promise<AttemptResultDto> {
  const attempt = await AttemptModel.findById(attemptId);
  if (!attempt) {
    throw new AppError(404, "NOT_FOUND", "Attempt not found");
  }

  if (attempt.userId.toString() !== userId) {
    throw new AppError(
      403,
      "FORBIDDEN",
      "You can only view your own quiz attempts",
    );
  }

  const quiz = await QuizModel.findById(attempt.quizId);
  return buildAttemptResultDto(attempt, quiz);
}
