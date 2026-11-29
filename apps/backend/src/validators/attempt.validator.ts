import { z } from "zod";

const objectIdRule = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid identifier format");

export const submitAnswerSchema = z.object({
  questionId: objectIdRule,
  selectedAnswer: z.string().trim().min(1).max(250).nullable(),
});

export const submitAttemptSchema = z.object({
  quizId: objectIdRule,
  answers: z.array(submitAnswerSchema).max(50),
  timeSpentSeconds: z.number().int().min(0).max(86400).optional(),
});

export const attemptHistoryQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const attemptIdParamSchema = z.object({
  id: objectIdRule,
});

export type SubmitAnswerInput = z.infer<typeof submitAnswerSchema>;
export type SubmitAttemptInput = z.infer<typeof submitAttemptSchema>;
export type AttemptHistoryQuery = z.infer<typeof attemptHistoryQuerySchema>;
