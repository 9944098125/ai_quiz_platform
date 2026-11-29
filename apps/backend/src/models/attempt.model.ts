import { Schema, model, type HydratedDocument, type Types } from "mongoose";

export interface IAttemptAnswer {
  questionId: Types.ObjectId;
  selectedAnswer: string | null;
  isCorrect: boolean;
}

export interface IAttempt {
  userId: Types.ObjectId;
  quizId: Types.ObjectId;
  selectedAnswers: IAttemptAnswer[];
  score: number;
  totalQuestions: number;
  percentage: number;
  timeSpentSeconds?: number;
  completedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export type AttemptDocument = HydratedDocument<IAttempt>;

const attemptAnswerSchema = new Schema<IAttemptAnswer>(
  {
    questionId: {
      type: Schema.Types.ObjectId,
      required: true,
    },
    selectedAnswer: {
      type: String,
      default: null,
      trim: true,
    },
    isCorrect: {
      type: Boolean,
      required: true,
    },
  },
  { _id: false },
);

const attemptSchema = new Schema<IAttempt>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    quizId: {
      type: Schema.Types.ObjectId,
      ref: "Quiz",
      required: true,
      index: true,
    },
    selectedAnswers: {
      type: [attemptAnswerSchema],
      required: true,
    },
    score: {
      type: Number,
      required: true,
      min: 0,
    },
    totalQuestions: {
      type: Number,
      required: true,
      min: 1,
    },
    percentage: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    timeSpentSeconds: {
      type: Number,
      min: 0,
    },
    completedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  { timestamps: true },
);

attemptSchema.index({ userId: 1, completedAt: -1 });
attemptSchema.index({ userId: 1, quizId: 1 });

export const AttemptModel = model<IAttempt>("Attempt", attemptSchema);
