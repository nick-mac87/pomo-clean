import { useTheme } from "../context/ThemeContext.jsx";

export default function TransitionPrompt({ timerMode, nextMode, TIMER_MODES, onAccept, onDismiss }) {
  const { s } = useTheme();

  return (
    <div
      style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border-primary)",
        borderRadius: "var(--border-radius-lg)",
        padding: "24px",
        marginBottom: "20px",
        textAlign: "center",
        animation: "slideIn 0.3s ease",
        boxShadow: "var(--card-shadow)",
      }}
    >
      <p
        style={{
          fontSize: "var(--font-size-base)",
          marginBottom: "8px",
          color: "var(--accent-success)",
        }}
      >
        {timerMode === "WORK" ? s.sessionComplete : s.breakOver}
      </p>
      <p
        style={{
          fontSize: "var(--font-size-md)",
          color: "var(--text-primary)",
          marginBottom: "16px",
        }}
      >
        {s.readyFor} {TIMER_MODES[nextMode]?.label}?
      </p>
      <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
        <button
          className="clean-btn"
          onClick={onAccept}
          style={{
            background: "var(--btn-primary-bg)",
            color: "var(--btn-primary-text)",
            fontSize: "var(--font-size-base)",
          }}
        >
          {s.startBtn}
        </button>
        <button
          className="clean-btn"
          onClick={onDismiss}
          style={{
            background: "var(--accent-muted-btn)",
            color: "#fff",
            fontSize: "var(--font-size-base)",
          }}
        >
          {s.skipBtn}
        </button>
      </div>
    </div>
  );
}
