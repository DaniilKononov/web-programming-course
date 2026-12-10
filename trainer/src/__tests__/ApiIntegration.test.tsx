import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../App";
import type { AvailableSetsResponse, Attempt } from "../api/types";

// Мокаем fetch на уровне сети, чтобы увидеть заголовки
const mockFetch = vi.fn();
vi.stubGlobal("fetch", mockFetch);

const mockSetsResponse: AvailableSetsResponse = {
  sets: [
    { id: "web-basics", title: "Базовый модуль", taskCount: 4 },
    { id: "web-advanced", title: "Повышенный модуль", taskCount: 3 },
  ],
  currentAttemptId: null,
};

const mockAttempt: Attempt = {
  id: "attempt-456",
  setId: "web-basics",
  status: "in-progress",
  answers: [],
  tasks: [
    { id: "task-1", kind: "short-text", topic: "JS", prompt: "Вопрос 1" },
  ],
};

describe("ApiIntegration", () => {
  let user: ReturnType<typeof userEvent.setup>;

  beforeEach(() => {
    user = userEvent.setup();
    vi.clearAllMocks();
    localStorage.clear();

    // Первый вызов — /api/available-sets, второй — /api/attempts
    mockFetch
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockSetsResponse),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockAttempt),
      });
  });

  it("код уходит в заголовке запроса модулей, а setId выбранного модуля — в создание попытки", async () => {
    render(<App />);

    const codeInput = screen.getByRole("textbox", { name: /код доступа/i });
    await user.type(codeInput, "DEMO-A6");
    await user.click(screen.getByRole("button", { name: /подключиться/i }));

    // Ждём появления списка модулей
    expect(await screen.findByText(/Базовый модуль/i)).toBeInTheDocument();

    // Проверяем первый запрос: заголовок X-Access-Code
    const firstCall = mockFetch.mock.calls[0];
    const firstUrl = firstCall[0] as string;
    const firstInit = firstCall[1] as RequestInit;
    expect(firstUrl).toContain("/api/available-sets");
    expect((firstInit.headers as Record<string, string>)["X-Access-Code"]).toBe("DEMO-A6");

    // Выбираем модуль
    await user.click(screen.getByRole("button", { name: /базовый модуль/i }));

    // Ждём появления задания
    expect(await screen.findByText(/Вопрос 1/i)).toBeInTheDocument();

    // Проверяем второй запрос: заголовок и тело
    const secondCall = mockFetch.mock.calls[1];
    const secondUrl = secondCall[0] as string;
    const secondInit = secondCall[1] as RequestInit;
    expect(secondUrl).toContain("/api/attempts");
    expect((secondInit.headers as Record<string, string>)["X-Access-Code"]).toBe("DEMO-A6");
    expect(JSON.parse(secondInit.body as string)).toEqual({ setId: "web-basics" });
  });
});