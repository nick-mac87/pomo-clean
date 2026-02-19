import { useTheme } from "../context/ThemeContext.jsx";

export default function FocusPrompt({ onStartAnyway }) {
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
          fontSize: "var(--font-size-md)",
          color: "var(--accent-focus)",
          marginBottom: "12px",
        }}
      >
        {s.focusPromptTitle}
      </p>
      <p
        style={{
          fontSize: "var(--font-size-sm)",
          color: "var(--text-muted)",
          marginBottom: "16px",
          lineHeight: "1.8",
        }}
      >
        {s.focusPromptSub}
      </p>
      <button
        className="clean-btn"
        onClick={onStartAnyway}
        style={{
          background: "var(--accent-work)",
          color: "#fff",
          fontSize: "var(--font-size-base)",
          padding: "10px 20px",
        }}
      >
        {s.startAnyway}
      </button>
    </div>
  );
}
