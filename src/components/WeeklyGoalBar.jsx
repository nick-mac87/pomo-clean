import { useTheme } from "../context/ThemeContext.jsx";

export default function WeeklyGoalBar({ project, progress, onRemove }) {
  const { s } = useTheme();

  if (!progress) return null;

  return (
    <div style={{ marginBottom: "10px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "4px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <span
            style={{
              width: "10px",
              height: "10px",
              borderRadius: "50%",
              background: project.color,
              flexShrink: 0,
            }}
          />
          <span style={{ fontSize: "var(--font-size-sm)", color: "var(--text-primary)" }}>
            {project.name}
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{ fontSize: "var(--font-size-sm)", color: "var(--text-muted)" }}>
            {s.goalProgress(progress.current, progress.target)}
          </span>
          {onRemove && (
            <button
              onClick={onRemove}
              style={{
                background: "none",
                border: "1px solid var(--accent-danger)",
                color: "var(--accent-danger)",
                fontFamily: "var(--font-primary)",
                fontSize: "var(--font-size-xs)",
                padding: "1px 5px",
                cursor: "pointer",
                borderRadius: "4px",
              }}
            >
              {"\u2716"}
            </button>
          )}
        </div>
      </div>
      <div
        style={{
          width: "100%",
          height: "8px",
          background: "var(--bg-secondary)",
          borderRadius: "4px",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${progress.percent}%`,
            background:
              progress.percent >= 100 ? "var(--accent-success)" : project.color,
            borderRadius: "4px",
            transition: "width 0.3s ease",
          }}
        />
      </div>
    </div>
  );
}
