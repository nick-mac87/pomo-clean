import { useState, useMemo } from "react";
import { useTheme } from "../context/ThemeContext.jsx";

const TABS = ["today", "week", "all"];

export default function ReportsView({
  sessionHistory,
  projects,
  getProject,
  getSessionsByProject,
  getWeekSessions,
  getLast7Days,
  getToday,
  todayCount,
  todayMinutes,
  totalSessions,
  totalMinutes,
  streak,
  onExportCsv,
  weeklyGoalsSection,
}) {
  const { s } = useTheme();
  const [activeTab, setActiveTab] = useState("today");

  const todayStr = getToday();

  const filteredSessions = useMemo(() => {
    if (activeTab === "today") return sessionHistory.filter((sess) => sess.date === todayStr);
    if (activeTab === "week") return getWeekSessions();
    return sessionHistory;
  }, [activeTab, sessionHistory, todayStr, getWeekSessions]);

  const projectBreakdown = useMemo(
    () => getSessionsByProject(filteredSessions),
    [filteredSessions, getSessionsByProject]
  );

  const totalFiltered = filteredSessions.reduce((sum, sess) => sum + sess.duration, 0);
  const maxProjectMin = Math.max(
    ...Object.values(projectBreakdown).map((v) => v.minutes),
    1
  );

  // Summary cards
  const summaryCards =
    activeTab === "today"
      ? [
          { label: s.todaySessions, value: todayCount, color: "var(--accent-work)" },
          { label: s.focusTime, value: `${todayMinutes}m`, color: "var(--accent-longbreak)" },
          {
            label: s.currentStreak,
            value: `${streak} day${streak !== 1 ? "s" : ""}`,
            color: "var(--accent-focus)",
          },
        ]
      : activeTab === "week"
      ? [
          {
            label: s.todaySessions.replace("Today's", "Week"),
            value: filteredSessions.length,
            color: "var(--accent-work)",
          },
          { label: s.focusTime, value: `${totalFiltered}m`, color: "var(--accent-longbreak)" },
          {
            label: s.currentStreak,
            value: `${streak} day${streak !== 1 ? "s" : ""}`,
            color: "var(--accent-focus)",
          },
        ]
      : [
          { label: s.allTimeSessions, value: totalSessions, color: "var(--accent-work)" },
          { label: s.totalFocusTime, value: `${totalMinutes}m`, color: "var(--accent-longbreak)" },
          {
            label: s.currentStreak,
            value: `${streak} day${streak !== 1 ? "s" : ""}`,
            color: "var(--accent-focus)",
          },
        ];

  const days = getLast7Days();
  const maxDayCount = Math.max(...days.map((d) => d.count), 1);
  const chartHeight = 120;

  return (
    <div style={{ animation: "slideIn 0.3s ease" }}>
      {/* Tab bar + Export */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <div
          style={{
            display: "flex",
            gap: "4px",
            background: "var(--bg-card)",
            border: "1px solid var(--border-primary)",
            borderRadius: "var(--border-radius-lg)",
            padding: "4px",
          }}
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab;
            const label =
              tab === "today" ? s.reportToday : tab === "week" ? s.reportWeek : s.reportAllTime;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className="clean-btn"
                style={{
                  padding: "8px 16px",
                  background: isActive ? "var(--btn-primary-bg)" : "transparent",
                  color: isActive ? "var(--btn-primary-text)" : "var(--text-muted)",
                  fontSize: "var(--font-size-sm)",
                  border: "none",
                  fontWeight: isActive ? 600 : 400,
                }}
              >
                {label}
              </button>
            );
          })}
        </div>

        {onExportCsv && (
          <button
            className="clean-btn"
            onClick={() => onExportCsv(filteredSessions)}
            style={{
              background: "var(--accent-longbreak)",
              color: "#fff",
              fontSize: "var(--font-size-sm)",
              padding: "8px 16px",
            }}
          >
            {s.exportCsv}
          </button>
        )}
      </div>

      {/* Weekly Goals (injected by parent for "week" tab) */}
      {activeTab === "week" && weeklyGoalsSection}

      {/* Summary cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
          gap: "12px",
          marginBottom: "20px",
        }}
      >
        {summaryCards.map((stat, i) => (
          <div
            key={i}
            style={{
              background: "var(--bg-card)",
              border: "1px solid var(--border-primary)",
              borderRadius: "var(--border-radius-lg)",
              padding: "14px",
              textAlign: "center",
              boxShadow: "var(--card-shadow)",
            }}
          >
            <div
              style={{
                fontSize: "var(--font-size-xl)",
                color: stat.color,
                marginBottom: "6px",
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

      {/* Project breakdown */}
      <div
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border-primary)",
          borderRadius: "var(--border-radius-lg)",
          padding: "16px",
          marginBottom: "20px",
          boxShadow: "var(--card-shadow)",
        }}
      >
        <div
          style={{
            fontSize: "var(--font-size-base)",
            color: "var(--accent-success)",
            marginBottom: "14px",
            fontWeight: 600,
          }}
        >
          {s.projectBreakdown}
        </div>
        {Object.keys(projectBreakdown).length === 0 ? (
          <div
            style={{
              fontSize: "var(--font-size-sm)",
              color: "var(--text-dim)",
              textAlign: "center",
              padding: "16px",
            }}
          >
            {s.noProjectData}
          </div>
        ) : (
          Object.entries(projectBreakdown)
            .sort((a, b) => b[1].minutes - a[1].minutes)
            .map(([pid, data]) => {
              const proj = getProject(pid);
              const pct = (data.minutes / maxProjectMin) * 100;
              return (
                <div key={pid} style={{ marginBottom: "10px" }}>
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
                          background: proj.color,
                          flexShrink: 0,
                        }}
                      />
                      <span style={{ fontSize: "var(--font-size-sm)", color: "var(--text-primary)" }}>
                        {proj.name}
                      </span>
                    </div>
                    <span style={{ fontSize: "var(--font-size-sm)", color: "var(--text-muted)" }}>
                      {data.minutes}m ({data.count} sessions)
                    </span>
                  </div>
                  <div
                    style={{
                      width: "100%",
                      height: "6px",
                      background: "var(--bg-secondary)",
                      borderRadius: "3px",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        height: "100%",
                        width: `${pct}%`,
                        background: proj.color,
                        borderRadius: "3px",
                        transition: "width 0.3s ease",
                      }}
                    />
                  </div>
                </div>
              );
            })
        )}
        {Object.keys(projectBreakdown).length > 0 && (
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              fontSize: "var(--font-size-sm)",
              color: "var(--text-muted)",
              marginTop: "8px",
              paddingTop: "8px",
              borderTop: "1px solid var(--border-subtle)",
            }}
          >
            {s.totalLabel}: {totalFiltered}m
          </div>
        )}
      </div>

      {/* 7-Day Chart (all tabs) */}
      <div
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border-primary)",
          borderRadius: "var(--border-radius-lg)",
          padding: "20px",
          marginBottom: "20px",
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
              day.count > 0 ? Math.max((day.count / maxDayCount) * chartHeight, 12) : 4;
            const isToday = day.date === todayStr;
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
        {filteredSessions.length === 0 ? (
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
          <div style={{ maxHeight: "300px", overflowY: "auto" }}>
            {[...filteredSessions].reverse().map((session, i) => {
              const proj = getProject(session.projectId);
              return (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    padding: "8px 4px",
                    borderBottom: "1px solid var(--border-subtle)",
                    fontSize: "var(--font-size-sm)",
                  }}
                >
                  <span
                    style={{
                      width: "8px",
                      height: "8px",
                      borderRadius: "50%",
                      background: proj.color,
                      flexShrink: 0,
                    }}
                  />
                  <span
                    style={{
                      color: "var(--text-primary)",
                      flex: 1,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                      minWidth: 0,
                    }}
                  >
                    {session.taskText || proj.name}
                  </span>
                  <span style={{ color: "var(--accent-work)", flexShrink: 0 }}>
                    {session.duration}m
                  </span>
                  <span style={{ color: "var(--text-muted)", flexShrink: 0 }}>
                    {new Date(session.timestamp).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                  {session.notes && (
                    <span
                      title={session.notes}
                      style={{
                        color: "var(--text-dim)",
                        fontSize: "var(--font-size-xs)",
                        flexShrink: 0,
                        cursor: "help",
                      }}
                    >
                      📝
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
