import { useTheme } from "../context/ThemeContext.jsx";

export default function StatsView({
  todayCount,
  todayMinutes,
  streak,
  totalSessions,
  totalMinutes,
  sessionHistory,
  getLast7Days,
  getToday,
}) {
  const { s } = useTheme();

  const statCards = [
    { label: s.todaySessions, value: todayCount, color: "var(--accent-work)" },
    { label: s.focusTime, value: `${todayMinutes}m`, color: "var(--accent-longbreak)" },
    {
      label: s.currentStreak,
      value: `${streak} day${streak !== 1 ? "s" : ""}`,
      color: "var(--accent-focus)",
    },
    { label: s.allTimeSessions, value: totalSessions, color: "var(--accent-success)" },
  ];

  const days = getLast7Days();
  const maxCount = Math.max(...days.map((d) => d.count), 1);
  const chartHeight = 120;

  return (
    <div style={{ animation: "slideIn 0.3s ease" }}>
      {/* Stat cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "16px",
          marginBottom: "24px",
        }}
      >
        {statCards.map((stat, i) => (
          <div
            key={i}
            style={{
              background: "var(--bg-card)",
              border: "1px solid var(--border-primary)",
              borderRadius: "var(--border-radius-lg)",
              padding: "16px",
              textAlign: "center",
              boxShadow: "var(--card-shadow)",
            }}
          >
            <div
              style={{
                fontSize: "var(--font-size-xl)",
                color: stat.color,
                marginBottom: "8px",
                fontWeight: 600,
              }}
            >
              {stat.value}
            </div>
            <div
              style={{
                fontSize: "var(--font-size-xs)",
                color: "var(--text-muted)",
                lineHeight: "1.6",
              }}
            >
              {stat.label}
            </div>
          </div>
        ))}
      </div>

      {/* Total focus time */}
      <div
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border-primary)",
          borderRadius: "var(--border-radius-lg)",
          padding: "16px",
          marginBottom: "24px",
          textAlign: "center",
          boxShadow: "var(--card-shadow)",
        }}
      >
        <div style={{ fontSize: "var(--font-size-sm)", color: "var(--text-muted)", marginBottom: "8px" }}>
          {s.totalFocusTime}
        </div>
        <div
          style={{
            fontSize: "clamp(16px, 4vw, 28px)",
            color: "var(--accent-longbreak)",
            fontWeight: 600,
          }}
        >
          {Math.floor(totalMinutes / 60)}h {totalMinutes % 60}m
        </div>
        <div style={{ fontSize: "var(--font-size-sm)", color: "var(--text-dim)", marginTop: "4px" }}>
          ({totalMinutes} {s.minutes})
        </div>
      </div>

      {/* 7-Day Chart */}
      <div
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border-primary)",
          borderRadius: "var(--border-radius-lg)",
          padding: "20px",
          marginBottom: "24px",
          boxShadow: "var(--card-shadow)",
        }}
      >
        <div
          style={{
            fontSize: "var(--font-size-base)",
            color: "var(--accent-success)",
            marginBottom: "20px",
            textAlign: "center",
            fontWeight: 600,
          }}
        >
          {s.last7Days}
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-around",
            height: `${chartHeight + 30}px`,
            gap: "8px",
            padding: "0 8px",
          }}
        >
          {days.map((day, i) => {
            const barHeight =
              day.count > 0 ? Math.max((day.count / maxCount) * chartHeight, 12) : 4;
            const isToday = day.date === getToday();
            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  flex: 1,
                }}
              >
                <div
                  style={{
                    fontSize: "var(--font-size-sm)",
                    color: day.count > 0 ? "var(--accent-success)" : "var(--text-dim)",
                    marginBottom: "4px",
                  }}
                >
                  {day.count}
                </div>
                <div
                  style={{
                    width: "100%",
                    maxWidth: "40px",
                    height: `${barHeight}px`,
                    background:
                      day.count > 0
                        ? isToday
                          ? "var(--accent-work)"
                          : "var(--accent-success)"
                        : "var(--border-subtle)",
                    border:
                      day.count > 0
                        ? `1px solid ${isToday ? "var(--accent-work)" : "var(--accent-success)"}`
                        : "1px solid var(--border-primary)",
                    borderRadius: "4px 4px 0 0",
                    transition: "height 0.5s ease",
                    animation: day.count > 0 ? "barGrow 0.5s ease" : "none",
                    transformOrigin: "bottom",
                  }}
                />
                <div
                  style={{
                    fontSize: "var(--font-size-xs)",
                    color: isToday ? "var(--accent-work)" : "var(--text-muted)",
                    marginTop: "6px",
                    fontWeight: isToday ? 600 : "normal",
                  }}
                >
                  {day.label}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Session Log */}
      <div
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border-primary)",
          borderRadius: "var(--border-radius-lg)",
          padding: "16px",
          boxShadow: "var(--card-shadow)",
        }}
      >
        <div
          style={{
            fontSize: "var(--font-size-base)",
            color: "var(--accent-longbreak)",
            marginBottom: "12px",
            fontWeight: 600,
          }}
        >
          {s.sessionLog}
        </div>
        {sessionHistory.length === 0 ? (
          <div
            style={{
              fontSize: "var(--font-size-sm)",
              color: "var(--text-dim)",
              textAlign: "center",
              padding: "24px",
              lineHeight: "2",
            }}
          >
            {s.noSessions}
            <br />
            {s.noSessionsSub}
          </div>
        ) : (
          <div style={{ maxHeight: "200px", overflowY: "auto" }}>
            {[...sessionHistory].reverse().map((session, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "8px",
                  borderBottom: "1px solid var(--border-subtle)",
                  fontSize: "var(--font-size-sm)",
                }}
              >
                <span style={{ color: "var(--accent-success)" }}>
                  {s.sessionEntry(sessionHistory.length - i)}
                </span>
                <span style={{ color: "var(--text-muted)" }}>
                  {new Date(session.timestamp).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
                <span style={{ color: "var(--accent-work)" }}>{session.duration}min</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
