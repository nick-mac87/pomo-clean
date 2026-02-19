import { useState } from "react";
import { useTheme } from "../context/ThemeContext.jsx";
import SessionNotesInput from "./SessionNotesInput.jsx";

export default function StopwatchTimer({
  elapsed,
  isRunning,
  focusedTask,
  focusedTaskProject,
  formatTime,
  onStart,
  onStop,
  onReset,
  onRecord,
}) {
  const { s } = useTheme();
  const [showNotes, setShowNotes] = useState(false);
  const [notes, setNotes] = useState("");

  const handleRecord = () => {
    if (elapsed < 1) return;
    if (!showNotes) {
      onStop();
      setShowNotes(true);
      return;
    }
    onRecord(notes);
    setNotes("");
    setShowNotes(false);
  };

  const handleReset = () => {
    onReset();
    setNotes("");
    setShowNotes(false);
  };

  return (
    <div>
      {/* Timer Display */}
      <div
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border-primary)",
          borderRadius: "var(--border-radius-lg)",
          padding: "32px 20px",
          boxShadow: "var(--card-shadow)",
          overflow: "hidden",
          marginBottom: "20px",
        }}
      >
        {/* Mode label */}
        <div
          style={{
            textAlign: "center",
            fontSize: "var(--font-size-base)",
            color: "var(--text-muted)",
            marginBottom: "8px",
            letterSpacing: "2px",
          }}
        >
          {s.stopwatchMode}
        </div>

        {/* Current task banner */}
        {focusedTask && (
          <div
            style={{
              textAlign: "center",
              fontSize: "var(--font-size-base)",
              color: "var(--accent-focus)",
              marginBottom: "16px",
              padding: "8px 16px",
              background: "var(--bg-secondary)",
              border: "1px solid var(--border-primary)",
              borderRadius: "var(--border-radius)",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            <span>{s.currentQuest}</span>
            <div
              style={{
                marginTop: "4px",
                fontSize: "var(--font-size-sm)",
                color: "var(--text-primary)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "6px",
              }}
            >
              {focusedTaskProject && (
                <span
                  style={{
                    width: "8px",
                    height: "8px",
                    borderRadius: "50%",
                    background: focusedTaskProject.color,
                    flexShrink: 0,
                  }}
                />
              )}
              <span>{focusedTask.text}</span>
            </div>
          </div>
        )}

        {/* Time display */}
        <div
          style={{
            textAlign: "center",
            fontSize: "var(--font-size-timer)",
            color: isRunning ? "var(--accent-work)" : "var(--text-primary)",
            marginBottom: "16px",
            letterSpacing: "4px",
            fontFamily: "var(--font-primary)",
            fontWeight: 600,
            transition: "color 0.2s",
          }}
        >
          {formatTime(elapsed)}
        </div>

        {/* Notes input (shown after stopping to record) */}
        {showNotes && (
          <div style={{ maxWidth: "360px", margin: "0 auto 16px" }}>
            <SessionNotesInput value={notes} onChange={setNotes} />
          </div>
        )}
      </div>

      {/* Controls */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: "12px",
          flexWrap: "wrap",
        }}
      >
        {!isRunning && !showNotes ? (
          <button
            className="clean-btn"
            onClick={onStart}
            style={{
              background: "var(--accent-success)",
              color: "#fff",
              fontSize: "var(--font-size-md)",
              padding: "12px 24px",
            }}
          >
            {elapsed > 0 ? s.resumeBtn : s.startBtn}
          </button>
        ) : !showNotes ? (
          <button
            className="clean-btn"
            onClick={onStop}
            style={{
              background: "var(--accent-work)",
              color: "#fff",
              fontSize: "var(--font-size-md)",
              padding: "12px 24px",
            }}
          >
            {s.pauseBtn}
          </button>
        ) : null}

        {elapsed > 0 && (
          <button
            className="clean-btn"
            onClick={handleRecord}
            style={{
              background: "var(--accent-longbreak)",
              color: "#fff",
              fontSize: "var(--font-size-md)",
              padding: "12px 24px",
            }}
          >
            {s.stopwatchRecord}
          </button>
        )}

        <button
          className="clean-btn"
          onClick={handleReset}
          style={{
            background: "var(--accent-muted-btn)",
            color: "#fff",
            fontSize: "var(--font-size-md)",
            padding: "12px 24px",
          }}
        >
          {s.resetBtn}
        </button>
      </div>
    </div>
  );
}
