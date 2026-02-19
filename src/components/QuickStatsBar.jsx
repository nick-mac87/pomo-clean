import { useTheme } from "../context/ThemeContext.jsx";

export default function QuickStatsBar({ todayCount, todayMinutes, streak, doneTotal, allTotal, goalsCompleted }) {
  const { s } = useTheme();

  const stats = [
    { label: s.todayLabel, value: todayCount, color: "var(--accent-work)" },
    { label: s.focusLabel, value: `${todayMinutes}m`, color: "var(--accent-longbreak)" },
    { label: s.streakLabel, value: `${streak}d`, color: "var(--accent-focus)" },
    { label: s.tasksLabel, value: `${doneTotal}/${allTotal}`, color: "var(--accent-success)" },
  ];

  if (goalsCompleted && goalsCompleted.total > 0) {
    stats.push({
      label: s.goalsLabel,
      value: s.goalsComplete(goalsCompleted.done, goalsCompleted.total),
      color: goalsCompleted.done === goalsCompleted.total ? "var(--accent-success)" : "var(--accent-focus)",
    });
  }

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        gap: "20px",
        padding: "8px 20px",
        background: "var(--stats-bar-bg)",
        borderBottom: "1px solid var(--border-primary)",
        flexWrap: "wrap",
      }}
    >
      {stats.map((stat, i) => (
        <div
          key={i}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            fontSize: "var(--font-size-sm)",
          }}
        >
          <span style={{ color: "var(--text-muted)" }}>{stat.label}</span>
          <span style={{ color: stat.color, fontWeight: 600 }}>{stat.value}</span>
        </div>
      ))}
    </div>
  );
}
