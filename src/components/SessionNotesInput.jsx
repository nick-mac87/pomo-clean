import { useTheme } from "../context/ThemeContext.jsx";

export default function SessionNotesInput({ value, onChange }) {
  const { s } = useTheme();

  return (
    <div style={{ marginBottom: "16px" }}>
      <div
        style={{
          fontSize: "var(--font-size-xs)",
          color: "var(--text-muted)",
          marginBottom: "6px",
          textAlign: "left",
        }}
      >
        {s.sessionNote}
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value.slice(0, 200))}
        placeholder={s.sessionNotePlaceholder}
        autoFocus
        className="clean-input"
        style={{
          width: "100%",
          minHeight: "60px",
          fontSize: "var(--font-size-sm)",
          padding: "8px 10px",
          resize: "vertical",
          fontFamily: "var(--font-primary)",
          boxSizing: "border-box",
        }}
      />
    </div>
  );
}
