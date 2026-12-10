import type { SetSummary } from "../api/types"

type ModuleListProps = {
  sets: SetSummary[];
  onSelect: (set: SetSummary) => void;
};

export function ModuleList({ sets, onSelect }: ModuleListProps) {
  if (sets.length === 0) {
    return (
      <section style={{ maxWidth: "600px", margin: "4rem auto", fontFamily: "sans-serif", textAlign: "center" }}>
        <h1>Доступные модули</h1>
        <p>Сейчас нет доступных модулей.</p>
      </section>
    );
  }

  return (
    <section style={{ maxWidth: "600px", margin: "4rem auto", fontFamily: "sans-serif" }}>
      <h1>Доступные модули</h1>
      <ul style={{ listStyle: "none", padding: 0 }}>
        {sets.map((set) => (
          <li key={set.id} style={{ marginBottom: "1rem" }}>
            <button
              onClick={() => onSelect(set)}
              style={{
                width: "100%",
                padding: "1rem",
                textAlign: "left",
                backgroundColor: "#f5f5f5",
                border: "1px solid #ddd",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              <strong>{set.title}</strong>
              <br />
              <span style={{ color: "#666" }}>Заданий: {set.taskCount}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}