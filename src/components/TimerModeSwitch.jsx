import { useTheme } from "../context/ThemeContext.jsx";

export default function TimerModeSwitch({ timerType, onSwitch }) {
  const { s } = useTheme();

  const modes = [
    { key: "pomodoro", label: s.pomodoroMode },
    { key: "stopwatch", label: s.stopwatchMode },
  ];

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        gap: "4px",
        marginBottom: "16px",
        background: "var(--bg-card)",
        border: "1px solid var(--border-primary)",
        borderRadius: "var(--border-radius-lg)",
        padding: "4px",
        maxWidth: "260px",
        margin: "0 auto 16px",
      }}
    >
      {modes.map((mode) => {
        const isActive = timerType === mode.key;
        return (
          <button
            key={mode.key}
            onClick={() => onSwitch(mode.key)}
            className="clean-btn"
            style={{
              flex: 1,
              padding: "8px 12px",
              background: isActive ? "var(--btn-primary-bg)" : "transparent",
              color: isActive ? "var(--btn-primary-text)" : "var(--text-muted)",
              fontSize: "var(--font-size-sm)",
              border: "none",
              fontWeight: isActive ? 600 : 400,
            }}
          >
            {mode.label}
          </button>
        );
      })}
    </div>
  );
}
