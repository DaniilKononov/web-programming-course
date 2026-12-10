import type { TrainingSet, Answer, Task } from "../domain/domain.js";
import type {
  SetSummary,
  Attempt,
  Result,
  ApiErrorBody,
  AvailableSetsResponse,
} from "./types.js";

type ApiConfig = {
  baseUrl: string;
  accessCode: string;
};

let config: ApiConfig = {
  baseUrl: "http://localhost:3001",
  accessCode: "",
};

// Вызывается экраном подключения. Срезает завершающие слеши,
// чтобы путь не склеился в "//api/...".
export function configureApi(baseUrl: string, accessCode: string): void {
  config = {
    baseUrl: baseUrl.trim().replace(/\/+$/, ""),
    accessCode: accessCode.trim(),
  };
}

// Текущие настройки: экран подключения подставляет адрес в поле ввода,
// тесты читают конфигурацию для проверки.
export function getApiConfig(): ApiConfig {
  return { ...config };
}

async function request<T>(
  path: string,
  init?: { method?: "POST" | "PUT" | "DELETE"; body?: unknown }
): Promise<T> {
  const options: RequestInit = { method: init?.method ?? "GET" };

  // Заголовки собираются отдельно от тела:
  // код доступа нужен КАЖДОМУ запросу, Content-Type — только когда есть тело.
  const headers: Record<string, string> = {};
  if (config.accessCode !== "") {
    headers["X-Access-Code"] = config.accessCode;
  }
  if (init?.body !== undefined) {
    headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(init.body);
  }
  options.headers = headers;

  const response = await fetch(`${config.baseUrl}${path}`, options);

  if (!response.ok) {
    let message = `HTTP ${response.status}`;
    try {
      const errorBody = (await response.json()) as ApiErrorBody;
      message = errorBody.error.message;
    } catch {
      // тело ошибки не читается — оставляем сообщение с кодом статуса
    }
    throw new Error(message);
  }
  return (await response.json()) as T;
}

// GET /api/available-sets — модули, доступные с введённым кодом (A6)
export function getAvailableSets(): Promise<AvailableSetsResponse> {
  return request<AvailableSetsResponse>("/api/available-sets");
}

// GET /api/sets — открытый каталог A5
export function getSets(): Promise<SetSummary[]> {
  return request<SetSummary[]>("/api/sets");
}

// GET /api/sets/:id — задания открытого модуля A5
export function getSet(setId: string): Promise<TrainingSet> {
  return request<TrainingSet>(`/api/sets/${setId}`);
}

// POST /api/attempts — создать попытку; тело ровно { setId }
export function createAttempt(setId: string): Promise<Attempt> {
  return request<Attempt>("/api/attempts", { method: "POST", body: { setId } });
}

// GET /api/attempts/:id — прочитать подтверждённую попытку
export function getAttempt(attemptId: string): Promise<Attempt> {
  return request<Attempt>(`/api/attempts/${attemptId}`);
}

// PUT /api/attempts/:id/answers/:taskId — сохранить/заменить ответ
export function saveAnswer(attemptId: string, answer: Answer): Promise<Attempt> {
  return request<Attempt>(
    `/api/attempts/${attemptId}/answers/${answer.taskId}`,
    { method: "PUT", body: answer }
  );
}

// DELETE /api/attempts/:id/answers/:taskId — очистить ответ
export function deleteAnswer(attemptId: string, taskId: string): Promise<Attempt> {
  return request<Attempt>(
    `/api/attempts/${attemptId}/answers/${taskId}`,
    { method: "DELETE" }
  );
}

// POST /api/attempts/:id/submit — завершить; тело ровно {}
export function submitAttempt(attemptId: string): Promise<Result> {
  return request<Result>(`/api/attempts/${attemptId}/submit`, {
    method: "POST",
    body: {},
  });
}

// GET /api/attempts/:id/result — результат (409 до завершения)
export function getResult(attemptId: string): Promise<Result> {
  return request<Result>(`/api/attempts/${attemptId}/result`);
}