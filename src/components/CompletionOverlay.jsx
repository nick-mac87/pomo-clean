import { useState } from "react";
import { useTheme } from "../context/ThemeContext.jsx";
import SessionNotesInput from "./SessionNotesInput.jsx";

export default function CompletionOverlay({ focusedTask, duration, onYes, onNo }) {
  const { s } = useTheme();
  const [notes, setNotes] = useState("");

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: "var(--bg-overlay)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 10000,
        animation: "slideIn 0.3s ease",
      }}
    >
      <div
        style={{
          background: "var(--bg-primary)",
          border: "1px solid var(--border-primary)",
          borderRadius: "var(--border-radius-lg)",
          padding: "32px 40px",
          textAlign: "center",
          maxWidth: "440px",
          width: "90%",
          boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
        }}
      >
        <div
          style={{
            fontSize: "var(--font-size-lg)",
            color: "var(--accent-success)",
            marginBottom: "16px",
          }}
        >
          {s.sessionComplete}
        </div>

        <div
          style={{
            fontSize: "var(--font-size-xl)",
            color: "var(--accent-work)",
            marginBottom: "16px",
            animation: "cleanFadeUp 2s ease-in-out infinite",
          }}
        >
          {s.xpGain(duration)}
        </div>

        {focusedTask && (
          <div
            style={{
              fontSize: "var(--font-size-sm)",
              color: "var(--accent-longbreak)",
              marginBottom: "16px",
              padding: "8px",
              background: "var(--bg-secondary)",
              border: "1px solid var(--border-primary)",
              borderRadius: "var(--border-radius)",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {s.taskLabel}: {focusedTask.text}
          </div>
        )}

        <SessionNotesInput value={notes} onChange={setNotes} />

        <div
          style={{
            fontSize: "var(--font-size-md)",
            color: "var(--accent-focus)",
            marginBottom: "20px",
          }}
        >
          {s.taskComplete}
        </div>

        <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
          <button
            className="clean-btn"
            onClick={() => onYes(notes)}
            style={{
              background: "var(--accent-success)",
              color: "#fff",
              fontSize: "var(--font-size-base)",
              padding: "12px 24px",
            }}
          >
            {s.yesBtn}
          </button>
          <button
            className="clean-btn"
            onClick={() => onNo(notes)}
            style={{
              background: "var(--accent-muted-btn)",
              color: "#fff",
              fontSize: "var(--font-size-base)",
              padding: "12px 24px",
            }}
          >
            {s.notYetBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
