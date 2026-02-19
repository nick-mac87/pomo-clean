import { useTheme } from "../context/ThemeContext.jsx";
import ProjectPicker from "./ProjectPicker.jsx";

export default function QuestLog({
  focusedTask,
  focusedTaskId,
  isRunning,
  questLogTasks,
  doneTasks,
  newTaskText,
  setNewTaskText,
  showFullBoard,
  projects,
  selectedProjectId,
  onSelectProject,
  getProject,
  onAddTask,
  onFocusTask,
  onQuickComplete,
  onToggleBoard,
}) {
  const { s } = useTheme();
  const maxDoneShown = 3;

  return (
    <div
      style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border-primary)",
        borderRadius: "var(--border-radius-lg)",
        padding: "16px",
        display: "flex",
        flexDirection: "column",
        minHeight: "400px",
        boxShadow: "var(--card-shadow)",
      }}
    >
      {/* Header */}
      <div
        style={{
          fontSize: "var(--font-size-md)",
          color: "var(--accent-longbreak)",
          marginBottom: "12px",
          paddingBottom: "8px",
          borderBottom: "1px solid var(--border-primary)",
          letterSpacing: "0.5px",
          fontWeight: 600,
        }}
      >
        {s.questLog}
      </div>

      {/* Current task banner */}
      {focusedTask ? (
        <div
          style={{
            border: "1px solid var(--accent-focus)",
            background: "var(--bg-secondary)",
            borderRadius: "var(--border-radius)",
            padding: "10px 12px",
            marginBottom: "12px",
          }}
        >
          <div
            style={{
              fontSize: "var(--font-size-xs)",
              color: "var(--accent-focus)",
              marginBottom: "4px",
              letterSpacing: "0.5px",
              fontWeight: 500,
            }}
          >
            {s.currentQuest}
          </div>
          <div
            style={{
              fontSize: "var(--font-size-sm)",
              color: "var(--text-primary)",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {focusedTask.text}
          </div>
        </div>
      ) : (
        <div
          style={{
            border: "1px dashed var(--border-primary)",
            borderRadius: "var(--border-radius)",
            padding: "12px",
            marginBottom: "12px",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: "var(--font-size-sm)", color: "var(--text-muted)", lineHeight: "2" }}>
            {s.clickToFocus}
          </div>
          <div style={{ fontSize: "var(--font-size-xs)", color: "var(--text-dim)" }}>
            {s.focusSubtext}
          </div>
        </div>
      )}

      {/* Add task input */}
      <div style={{ display: "flex", gap: "6px", marginBottom: "8px" }}>
        <input
          className="clean-input"
          value={newTaskText}
          onChange={(e) => setNewTaskText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onAddTask()}
          placeholder={s.newTaskPlaceholder}
          style={{ flex: 1, minWidth: 0, fontSize: "var(--font-size-sm)", padding: "8px 10px" }}
        />
        <button
          className="clean-btn"
          onClick={onAddTask}
          style={{
            background: "var(--accent-success)",
            color: "#fff",
            fontSize: "var(--font-size-lg)",
            padding: "8px 12px",
            lineHeight: 1,
          }}
        >
          +
        </button>
      </div>
      {projects && projects.length > 1 && (
        <div style={{ marginBottom: "12px" }}>
          <ProjectPicker
            projects={projects}
            selected={selectedProjectId}
            onChange={onSelectProject}
          />
        </div>
      )}

      {/* Task list */}
      <div style={{ flex: 1, overflowY: "auto", marginBottom: "12px" }}>
        {questLogTasks.length === 0 && doneTasks.length === 0 && (
          <div
            style={{
              fontSize: "var(--font-size-sm)",
              color: "var(--text-dim)",
              textAlign: "center",
              padding: "24px 8px",
              lineHeight: "2",
            }}
          >
            {s.noTasks}
            <br />
            {s.noTasksSub}
          </div>
        )}
        {questLogTasks.map((task) => {
          const isFocused = focusedTaskId === task.id;
          const isInProg = task.col === "inProgress";
          const proj = getProject ? getProject(task.projectId) : null;
          return (
            <div
              key={task.id}
              onClick={() => onFocusTask(task.id)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "8px 10px",
                marginBottom: "4px",
                background: isFocused ? "var(--bg-secondary)" : "transparent",
                border: isFocused
                  ? "1px solid var(--accent-focus)"
                  : "1px solid transparent",
                borderRadius: "var(--border-radius)",
                cursor: "pointer",
                transition: "all 0.15s",
              }}
            >
              <span
                style={{
                  fontSize: "var(--font-size-sm)",
                  color: isFocused
                    ? "var(--accent-focus)"
                    : isInProg
                    ? "var(--accent-work)"
                    : "var(--text-muted)",
                  flexShrink: 0,
                }}
              >
                {isFocused ? "\u25CF" : isInProg ? "\u25B6" : "\u25CB"}
              </span>
              {proj && (
                <span
                  style={{
                    width: "8px",
                    height: "8px",
                    borderRadius: "50%",
                    background: proj.color,
                    flexShrink: 0,
                  }}
                />
              )}
              <span
                style={{
                  fontSize: "var(--font-size-sm)",
                  color: isFocused ? "var(--accent-focus)" : "var(--text-secondary)",
                  flex: 1,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {task.text}
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onQuickComplete(task.id);
                }}
                style={{
                  background: "none",
                  border: "1px solid var(--accent-success)",
                  color: "var(--accent-success)",
                  fontFamily: "var(--font-primary)",
                  fontSize: "var(--font-size-sm)",
                  padding: "2px 6px",
                  cursor: "pointer",
                  flexShrink: 0,
                  transition: "all 0.1s",
                  borderRadius: "4px",
                }}
              >
                {"\u2713"}
              </button>
            </div>
          );
        })}

        {/* Done tasks */}
        {doneTasks.length > 0 && (
          <div style={{ marginTop: "8px" }}>
            <div
              style={{
                fontSize: "var(--font-size-xs)",
                color: "var(--text-dim)",
                marginBottom: "4px",
                paddingTop: "4px",
                borderTop: "1px solid var(--border-subtle)",
                letterSpacing: "0.3px",
              }}
            >
              {"\u2713"} {s.completed} ({doneTasks.length})
            </div>
            {doneTasks.slice(0, maxDoneShown).map((task) => (
              <div
                key={task.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "4px 10px",
                  marginBottom: "2px",
                  opacity: 0.4,
                }}
              >
                <span style={{ fontSize: "var(--font-size-sm)", color: "var(--accent-success)" }}>
                  {"\u2713"}
                </span>
                <span
                  style={{
                    fontSize: "var(--font-size-sm)",
                    color: "var(--text-muted)",
                    textDecoration: "line-through",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {task.text}
                </span>
              </div>
            ))}
            {doneTasks.length > maxDoneShown && (
              <div
                style={{
                  fontSize: "var(--font-size-xs)",
                  color: "var(--text-dim)",
                  padding: "4px 10px",
                }}
              >
                +{doneTasks.length - maxDoneShown} more
              </div>
            )}
          </div>
        )}
      </div>

      {/* Toggle board */}
      <button
        className="clean-btn"
        onClick={onToggleBoard}
        style={{
          background: showFullBoard ? "var(--accent-work)" : "var(--btn-secondary-bg)",
          color: showFullBoard ? "#fff" : "var(--btn-secondary-text)",
          fontSize: "var(--font-size-sm)",
          padding: "8px 12px",
          width: "100%",
          textAlign: "center",
          border: !showFullBoard ? "1px solid var(--border-primary)" : "none",
        }}
      >
        {showFullBoard ? s.closeBoard : s.openBoard}
      </button>
    </div>
  );
}
