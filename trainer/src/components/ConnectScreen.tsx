import { useState } from "react";
import { configureApi, getAvailableSets } from "../api/trainerApi.js";
import type { AvailableSetsResponse } from "../api/types.js";

type ConnectScreenProps = {
  onSuccess: (response: AvailableSetsResponse) => void;
};

export function ConnectScreen({ onSuccess }: ConnectScreenProps) {
  const [baseUrl, setBaseUrl] = useState("http://localhost:3001");
  const [accessCode, setAccessCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleConnect = async () => {
    setError(null);
    setIsLoading(true);
    try {
      configureApi(baseUrl, accessCode);
      const response = await getAvailableSets();
      onSuccess(response);
    } catch (e: any) {
      setError(e.message || "Не удалось подключиться");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section style={{ maxWidth: "500px", margin: "4rem auto", fontFamily: "sans-serif" }}>
      <h1>Подключение к API</h1>

      <div style={{ marginBottom: "1rem" }}>
        <label
          htmlFor="api-url"
          style={{ display: "block", marginBottom: "0.5rem", fontWeight: "bold" }}
        >
          Адрес API:
        </label>
        <input
          id="api-url"
          type="text"
          value={baseUrl}
          onChange={(e) => setBaseUrl(e.target.value)}
          style={{ width: "100%", padding: "0.75rem", fontFamily: "inherit", boxSizing: "border-box" }}
        />
      </div>

      <div style={{ marginBottom: "1rem" }}>
        <label
          htmlFor="access-code"
          style={{ display: "block", marginBottom: "0.5rem", fontWeight: "bold" }}
        >
          Код доступа:
        </label>
        <input
          id="access-code"
          type="text"
          value={accessCode}
          onChange={(e) => setAccessCode(e.target.value)}
          style={{ width: "100%", padding: "0.75rem", fontFamily: "inherit", boxSizing: "border-box" }}
        />
      </div>

      <button
        onClick={handleConnect}
        disabled={isLoading}
        style={{
          padding: "0.75rem 1.5rem",
          backgroundColor: "#2196F3",
          color: "white",
          border: "none",
          borderRadius: "4px",
          cursor: isLoading ? "not-allowed" : "pointer",
          opacity: isLoading ? 0.6 : 1,
          width: "100%",
        }}
      >
        {isLoading ? "Подключение..." : "Подключиться"}
      </button>

      {error && (
        <div style={{ marginTop: "1rem", padding: "1rem", backgroundColor: "#f8d7da", borderRadius: "4px" }}>
          Ошибка: {error}
        </div>
      )}
    </section>
  );
}