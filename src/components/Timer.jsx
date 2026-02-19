import { useTheme } from "../context/ThemeContext.jsx";

export default function Timer({
  timerMode,
  timeLeft,
  isRunning,
  sessionsCompleted,
  durations,
  TIMER_MODES,
  focusedTask,
  focusedTaskProject,
  formatTime,
  getTimerProgress,
  onStart,
  onPause,
  onReset,
  onSwitchMode,
  onAdjustDuration,
  onEndSession,
}) {
  const { s } = useTheme();
  const modeColor = TIMER_MODES[timerMode].color;

  return (
    <div>
      {/* Mode Selector */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: "8px",
          marginBottom: "20px",
          flexWrap: "wrap",
        }}
      >
        {Object.entries(TIMER_MODES).map(([key, mode]) => {
          const isActive = timerMode === key;
          return (
            <div
              key={key}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "4px",
              }}
            >
              <button
                onClick={() => onSwitchMode(key)}
                className="clean-btn"
                style={{
                  background: isActive ? mode.color : "var(--btn-secondary-bg)",
                  color: isActive ? "#fff" : "var(--btn-secondary-text)",
                  fontSize: "var(--font-size-sm)",
                  padding: "8px 14px",
                  width: "100%",
                  border: isActive ? "none" : "1px solid var(--border-primary)",
                }}
              >
                {mode.label}
              </button>
              <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                <button
                  onClick={() => onAdjustDuration(key, -5)}
                  style={{
                    background: "none",
                    border: `1px solid ${isActive ? mode.color : "var(--border-primary)"}`,
                    color: isActive ? mode.color : "var(--text-muted)",
                    fontFamily: "var(--font-primary)",
                    fontSize: "var(--font-size-xs)",
                    padding: "2px 5px",
                    cursor: isRunning ? "not-allowed" : "pointer",
                    opacity: isRunning ? 0.3 : 1,
                    borderRadius: "4px",
                  }}
                >
                  -
                </button>
                <span
                  style={{
                    fontSize: "var(--font-size-sm)",
                    color: isActive ? mode.color : "var(--text-muted)",
                    minWidth: "36px",
                    textAlign: "center",
                  }}
                >
                  {durations[key]}m
                </span>
                <button
                  onClick={() => onAdjustDuration(key, 5)}
                  style={{
                    background: "none",
                    border: `1px solid ${isActive ? mode.color : "var(--border-primary)"}`,
                    color: isActive ? mode.color : "var(--text-muted)",
                    fontFamily: "var(--font-primary)",
                    fontSize: "var(--font-size-xs)",
                    padding: "2px 5px",
                    cursor: isRunning ? "not-allowed" : "pointer",
                    opacity: isRunning ? 0.3 : 1,
                    borderRadius: "4px",
                  }}
                >
                  +
                </button>
              </div>
            </div>
          );
        })}
      </div>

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
          {TIMER_MODES[timerMode].label}
        </div>

        {/* Current task banner */}
        {focusedTask && timerMode === "WORK" && (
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
            color: "var(--text-primary)",
            marginBottom: "16px",
            letterSpacing: "4px",
            fontFamily: "var(--font-primary)",
            fontWeight: 600,
          }}
        >
          {formatTime(timeLeft)}
        </div>

        {/* Progress bar */}
        <div
          style={{
            width: "100%",
            height: "4px",
            background: "var(--bg-secondary)",
            borderRadius: "2px",
            marginBottom: "8px",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${getTimerProgress()}%`,
              background: modeColor,
              transition: "width 0.5s linear",
              borderRadius: "2px",
            }}
          />
        </div>

        {/* Session dots */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: "8px",
            marginTop: "8px",
          }}
        >
          {Array.from({ length: 4 }, (_, i) => {
            const filled = i < sessionsCompleted % 4;
            return (
              <div
                key={i}
                style={{
                  width: "8px",
                  height: "8px",
                  background: filled ? "var(--accent-work)" : "var(--border-subtle)",
                  borderRadius: "50%",
                  transition: "all 0.2s ease",
                }}
              />
            );
          })}
        </div>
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
        {!isRunning ? (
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
            {timeLeft === TIMER_MODES[timerMode].duration ? s.startBtn : s.resumeBtn}
          </button>
        ) : (
          <button
            className="clean-btn"
            onClick={onPause}
            style={{
              background: "var(--accent-work)",
              color: "#fff",
              fontSize: "var(--font-size-md)",
              padding: "12px 24px",
            }}
          >
            {s.pauseBtn}
          </button>
        )}
        {isRunning && onEndSession && (
          <button
            className="clean-btn"
            onClick={onEndSession}
            style={{
              background: "var(--accent-longbreak)",
              color: "#fff",
              fontSize: "var(--font-size-md)",
              padding: "12px 24px",
            }}
          >
            {timerMode === "WORK" ? s.endSessionBtn : s.skipBreakBtn}
          </button>
        )}
        <button
          className="clean-btn"
          onClick={onReset}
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
