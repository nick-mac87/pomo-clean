import { useTheme } from "../context/ThemeContext.jsx";

const VIEWS = ["PLAY", "INBOX", "STATS", "PROJECTS"];

export default function Header({ activeView, setActiveView, sessionsCompleted, onSound }) {
  const { s } = useTheme();

  return (
    <header
      style={{
        background: "var(--header-bg)",
        borderBottom: "1px solid var(--border-primary)",
        padding: "12px 20px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: "12px",
      }}
    >
      <h1
        style={{
          fontSize: "clamp(16px, 2.5vw, 22px)",
          margin: 0,
          fontWeight: 600,
          color: "var(--text-primary)",
        }}
      >
        {s.appTitle}
      </h1>

      <nav style={{ display: "flex", gap: "8px" }}>
        {VIEWS.map((view) => {
          const isActive = activeView === view;
          const label =
            view === "PLAY" ? s.navPlay : view === "INBOX" ? "📥 Inbox" : view === "STATS" ? s.navStats : s.navProjects;
          return (
            <button
              key={view}
              onClick={() => {
                if (onSound) onSound();
                setActiveView(view);
              }}
              className="clean-btn"
              style={{
                padding: "8px 16px",
                background: isActive ? "var(--btn-primary-bg)" : "var(--btn-secondary-bg)",
                color: isActive ? "var(--btn-primary-text)" : "var(--btn-secondary-text)",
                border: isActive ? "none" : "1px solid var(--border-primary)",
              }}
            >
              {label}
            </button>
          );
        })}
      </nav>

      <div
        style={{
          fontSize: "var(--font-size-sm)",
          color: "var(--text-muted)",
        }}
      >
        {sessionsCompleted} {s.done}
      </div>
    </header>
  );
}
