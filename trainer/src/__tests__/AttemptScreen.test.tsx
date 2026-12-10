import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AttemptScreen } from "../components/AttemptScreen";
import type { TrainingSet } from "../domain/domain";
import type { SetSummary } from "../api/types";
import * as trainerApi from "../api/trainerApi";

// Мокаем весь модуль API — тесты не зависят от сети
vi.mock("../api/trainerApi", () => ({
  createAttempt: vi.fn(),
  getAttempt: vi.fn(),
  saveAnswer: vi.fn(),
  deleteAnswer: vi.fn(),
  submitAttempt: vi.fn(),
  getResult: vi.fn(),
  getApiConfig: vi.fn(() => ({ baseUrl: "http://localhost:3001", accessCode: "" })),
}));

const mockTrainingSet: TrainingSet = {
  id: "test-set-1",
  title: "Тестовый набор",
  tasks: [
    { id: "task-1", kind: "short-text", topic: "JavaScript", prompt: "Что такое замыкание?" },
    { id: "task-2", kind: "short-text", topic: "React", prompt: "Что такое хук?" },
  ],
};

const mockSet: SetSummary = {
  id: "test-set-1",
  title: "Тестовый набор",
  taskCount: 2,
};

describe("AttemptScreen", () => {
  let user: ReturnType<typeof userEvent.setup>;

  beforeEach(() => {
    user = userEvent.setup();
    vi.clearAllMocks();
    localStorage.clear();

    vi.mocked(trainerApi.createAttempt).mockResolvedValue({
      id: "attempt-123",
      setId: "test-set-1",
      status: "in-progress",
      answers: [],
      tasks: mockTrainingSet.tasks,
    });
    vi.mocked(trainerApi.saveAnswer).mockResolvedValue({} as any);
    vi.mocked(trainerApi.deleteAnswer).mockResolvedValue({} as any);
  });

  it("успешно инициализируется и отображает первое задание", async () => {
    render(<AttemptScreen set={mockSet} />);
    expect(await screen.findByText(/Задание 1 из 2/i)).toBeInTheDocument();
    expect(trainerApi.createAttempt).toHaveBeenCalledWith("test-set-1");
  });

  it("пробельный ввод не засчитывается как ответ", async () => {
    render(<AttemptScreen set={mockSet} />);
    await screen.findByText(/Задание 1 из 2/i);

    const textarea = screen.getByRole("textbox", { name: /ваш ответ/i });
    await user.type(textarea, "   ");

    expect(screen.getByText(/Прогресс: 0\/2/i)).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /сохранить ответ/i })
    ).not.toBeInTheDocument();
  });

  it("непустой ввод засчитывается как ответ", async () => {
    render(<AttemptScreen set={mockSet} />);
    await screen.findByText(/Задание 1 из 2/i);

    const textarea = screen.getByRole("textbox", { name: /ваш ответ/i });
    await user.type(textarea, "Замыкание");

    expect(await screen.findByText(/Прогресс: 1\/2/i)).toBeInTheDocument();
  });

  it("сохраняет ответ при навигации назад и вперёд", async () => {
    render(<AttemptScreen set={mockSet} />);
    await screen.findByText(/Задание 1 из 2/i);

    const textarea = screen.getByRole("textbox", { name: /ваш ответ/i });
    await user.type(textarea, "Замыкание — это функция");
    await user.click(screen.getByRole("button", { name: /сохранить ответ/i }));
    await screen.findByText(/Сохранено/i);

    await user.click(screen.getByRole("button", { name: /далее/i }));
    expect(await screen.findByText(/Задание 2 из 2/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /назад/i }));
    expect(await screen.findByText(/Задание 1 из 2/i)).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: /ваш ответ/i })).toHaveValue(
      "Замыкание — это функция"
    );
  });

  it("показывает ошибку при сохранении, сохраняет ввод и даёт повтор", async () => {
    vi.mocked(trainerApi.saveAnswer).mockRejectedValueOnce(new Error("Сетевая ошибка"));
    render(<AttemptScreen set={mockSet} />);
    await screen.findByText(/Задание 1 из 2/i);

    const textarea = screen.getByRole("textbox", { name: /ваш ответ/i });
    await user.type(textarea, "Мой ответ");
    await user.click(screen.getByRole("button", { name: /сохранить ответ/i }));

    expect(await screen.findByText(/Сетевая ошибка/i)).toBeInTheDocument();
    expect(textarea).toHaveValue("Мой ответ");
    expect(screen.getByRole("button", { name: /повторить/i })).toBeInTheDocument();
  });
});