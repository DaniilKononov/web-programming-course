import { describe, it, expect } from "vitest";
import { reducer } from "../logic/AttemptReducer";
import type { AttemptState } from "../utils/draftValidation";
import type { Answer } from "../domain/domain";

describe("AttemptReducer", () => {
  it("не меняет ответы после завершения попытки", () => {
    const state: AttemptState = {
      currentIndex: 0,
      answers: [{ taskId: "task-1", kind: "short-text", text: "Ответ" }],
      status: "submitted",
      attemptId: "attempt-123",
    };

    const newAnswer: Answer = { taskId: "task-2", kind: "short-text", text: "Новый ответ" };
    const newState = reducer(state, { type: "answerChanged", answer: newAnswer });

    expect(newState.answers).toEqual(state.answers);
    expect(newState.answers.length).toBe(1);
  });
});