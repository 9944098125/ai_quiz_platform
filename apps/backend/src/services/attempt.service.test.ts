import { Types } from "mongoose";
import { describe, expect, it } from "vitest";
import type { IQuestion } from "../models/quiz.model.js";
import { AppError } from "../utils/appError.js";
import { scoreQuizAttempt } from "./attempt.service.js";

function createSampleQuestions(): IQuestion[] {
  return [
    {
      _id: new Types.ObjectId("65f000000000000000000001"),
      question: "Which keyword declares a block-scoped variable?",
      options: ["var", "let", "function", "global"],
      correctAnswer: "let",
      explanation: "let declares a block-scoped variable.",
    },
    {
      _id: new Types.ObjectId("65f000000000000000000002"),
      question: "What does JSON stand for?",
      options: [
        "JavaScript Object Notation",
        "Java Source Open Network",
        "Joined Schema Object Node",
        "None of the above",
      ],
      correctAnswer: "JavaScript Object Notation",
      explanation: "JSON stands for JavaScript Object Notation.",
    },
    {
      _id: new Types.ObjectId("65f000000000000000000003"),
      question: "Which array method creates a new transformed array?",
      options: ["forEach", "map", "push", "splice"],
      correctAnswer: "map",
      explanation: "Array.prototype.map returns a new transformed array.",
    },
  ];
}

describe("scoreQuizAttempt", () => {
  it("calculates exact score, incorrectCount, and rounded percentage", () => {
    const questions = createSampleQuestions();
    const result = scoreQuizAttempt(questions, [
      { questionId: questions[0]!._id.toString(), selectedAnswer: "let" },
      {
        questionId: questions[1]!._id.toString(),
        selectedAnswer: "Java Source Open Network",
      },
      { questionId: questions[2]!._id.toString(), selectedAnswer: "map" },
    ]);

    expect(result.score).toBe(2);
    expect(result.correctCount).toBe(2);
    expect(result.incorrectCount).toBe(1);
    expect(result.totalQuestions).toBe(3);
    expect(result.percentage).toBe(67);
    expect(result.selectedAnswers.map((a) => a.isCorrect)).toEqual([
      true,
      false,
      true,
    ]);
  });

  it("treats unanswered or omitted questions as null and incorrect", () => {
    const questions = createSampleQuestions();
    const result = scoreQuizAttempt(questions, [
      { questionId: questions[0]!._id.toString(), selectedAnswer: "let" },
      { questionId: questions[1]!._id.toString(), selectedAnswer: null },
    ]);

    expect(result.score).toBe(1);
    expect(result.incorrectCount).toBe(2);
    expect(result.percentage).toBe(33);
    expect(result.selectedAnswers[1]?.selectedAnswer).toBeNull();
    expect(result.selectedAnswers[2]?.selectedAnswer).toBeNull();
  });

  it("rejects duplicate question submissions", () => {
    const questions = createSampleQuestions();
    const qId = questions[0]!._id.toString();

    expect(() =>
      scoreQuizAttempt(questions, [
        { questionId: qId, selectedAnswer: "let" },
        { questionId: qId, selectedAnswer: "var" },
      ]),
    ).toThrowError(AppError);
  });

  it("rejects unknown question IDs", () => {
    const questions = createSampleQuestions();

    expect(() =>
      scoreQuizAttempt(questions, [
        {
          questionId: "65f000000000000000000099",
          selectedAnswer: "let",
        },
      ]),
    ).toThrowError(AppError);
  });

  it("rejects answers that are not one of the question options", () => {
    const questions = createSampleQuestions();

    expect(() =>
      scoreQuizAttempt(questions, [
        {
          questionId: questions[0]!._id.toString(),
          selectedAnswer: "const",
        },
      ]),
    ).toThrowError(AppError);
  });
});
